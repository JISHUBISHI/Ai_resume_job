import json
from types import SimpleNamespace

from app.models.models import Job, Skill
from app.services.ai_screening import AIScreeningService


def _job() -> Job:
    job = Job(
        company_id="company-1",
        created_by_id="user-1",
        title="ML Engineer",
        department="AI",
        location="Remote",
        description="Build NLP systems",
        min_experience_years=4,
        status="open",
    )
    job.skills = [Skill(name="Python"), Skill(name="NLP"), Skill(name="Docker")]
    return job


def _profile() -> dict:
    return {
        "name": "Maya",
        "skills": ["python", "nlp"],
        "experience_years": 5,
        "email": "maya@example.com",
        "phone": "+1 555 1212",
        "education": ["MS"],
        "projects": ["RAG"],
        "certifications": [],
        "languages": ["English"],
    }


def test_ai_screening_scores_match_against_job():
    result = AIScreeningService().analyze_resume("Python NLP Docker resume text " * 40, _profile(), _job())
    assert result.match_score >= 70
    assert result.payload["recommendation"] in {"Strong Fit", "Moderate Fit"}
    assert "docker" in result.payload["missing_skills"]


def test_groq_provider_uses_structured_ai_payload(monkeypatch):
    class FakeResponse:
        def raise_for_status(self):
            return None

        def json(self):
            return {
                "choices": [
                    {
                        "message": {
                            "content": json.dumps(
                                {
                                    "candidate_summary": "Maya is a practical ML engineer with NLP delivery experience.",
                                    "strengths": ["Strong Python and NLP evidence"],
                                    "weaknesses": ["Docker is not explicit"],
                                    "missing_skills": ["docker"],
                                    "matching_skills": ["python", "nlp"],
                                    "ats_score": 88,
                                    "resume_quality_score": 82,
                                    "job_match_percentage": 86,
                                    "recommendation": "Strong Fit",
                                    "recommended_interview_questions": ["Tell me about the NLP system you shipped."],
                                }
                            )
                        }
                    }
                ]
            }

    def fake_post(*args, **kwargs):
        assert args[0] == "https://api.groq.com/openai/v1/chat/completions"
        assert kwargs["headers"]["Authorization"] == "Bearer test-key"
        assert kwargs["json"]["model"] == "test-model"
        return FakeResponse()

    monkeypatch.setattr("app.services.ai_screening.httpx.post", fake_post)
    config = SimpleNamespace(
        ai_provider="groq",
        groq_api_key="test-key",
        groq_base_url="https://api.groq.com/openai/v1",
        groq_model="test-model",
        groq_timeout_seconds=30,
    )

    result = AIScreeningService(config=config).analyze_resume("Python NLP Docker resume text " * 40, _profile(), _job())

    assert result.payload["analysis_provider"] == "groq"
    assert result.payload["analysis_model"] == "test-model"
    assert result.ats_score == 88
    assert result.match_score == 86
