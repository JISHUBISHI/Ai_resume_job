import json
from dataclasses import dataclass
from typing import Any

import httpx

from app.core.config import settings
from app.models.models import Job


@dataclass(frozen=True)
class ScreeningResult:
    payload: dict
    ats_score: int
    quality_score: int
    match_score: int
    recommendation: str


class AIScreeningService:
    def __init__(self, config=settings) -> None:
        self.settings = config

    def analyze_resume(self, parsed_text: str, extracted_profile: dict, job: Job | None = None) -> ScreeningResult:
        local_result = self._analyze_locally(parsed_text, extracted_profile, job)
        if self.settings.ai_provider.lower() == "groq" and self.settings.groq_api_key:
            try:
                return self._analyze_with_groq(parsed_text, extracted_profile, job, local_result)
            except (httpx.HTTPError, KeyError, TypeError, ValueError, json.JSONDecodeError) as exc:
                local_result.payload["analysis_provider"] = "local"
                local_result.payload["analysis_note"] = f"Groq analysis failed; used local fallback: {exc.__class__.__name__}"
        elif self.settings.ai_provider.lower() == "groq":
            local_result.payload["analysis_provider"] = "local"
            local_result.payload["analysis_note"] = "GROQ_API_KEY is not configured; used local fallback."
        return local_result

    def test_groq_connection(self) -> dict[str, Any]:
        if not self.settings.groq_api_key:
            return {
                "ok": False,
                "provider": "groq",
                "model": self.settings.groq_model,
                "message": "GROQ_API_KEY is not configured.",
            }
        try:
            response = httpx.post(
                f"{self.settings.groq_base_url.rstrip('/')}/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.settings.groq_api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": self.settings.groq_model,
                    "temperature": 0,
                    "max_tokens": 12,
                    "messages": [
                        {"role": "system", "content": "Reply with only: ok"},
                        {"role": "user", "content": "connection test"},
                    ],
                },
                timeout=min(self.settings.groq_timeout_seconds, 10),
            )
            response.raise_for_status()
        except httpx.HTTPError as exc:
            return {
                "ok": False,
                "provider": "groq",
                "model": self.settings.groq_model,
                "message": f"Groq request failed: {exc.__class__.__name__}",
            }
        return {
            "ok": True,
            "provider": "groq",
            "model": self.settings.groq_model,
            "message": "Groq connection is working.",
        }

    def _analyze_locally(self, parsed_text: str, extracted_profile: dict, job: Job | None = None) -> ScreeningResult:
        skills = {str(skill).lower() for skill in extracted_profile.get("skills", [])}
        rubric = self._job_rubric(job)
        required_skills = set(rubric["must_have_skills"] or rubric["required_skills"])
        nice_to_have = set(rubric["nice_to_have_skills"])
        bonus_skills = set(rubric["bonus_skills"])
        all_tracked_skills = required_skills | nice_to_have | bonus_skills
        matching = sorted(skills & all_tracked_skills)
        missing = sorted(required_skills - skills)
        experience = float(extracted_profile.get("experience_years") or 0)
        required_experience = job.min_experience_years if job else 0

        match_score = self._score_match(skills, rubric, experience, required_experience)
        quality_score = self._score_quality(parsed_text, extracted_profile)
        ats_score = round((match_score * 0.55) + (quality_score * 0.45))
        recommendation = self._recommendation(match_score, missing)
        evidence = self._evidence_rows(skills, rubric, experience, required_experience)
        risk_flags = self._risk_flags(missing, experience, required_experience, rubric, skills)
        payload = {
            "candidate_summary": self._summary(extracted_profile, experience, matching),
            "strengths": self._strengths(matching, experience),
            "weaknesses": self._weaknesses(missing, experience, required_experience),
            "missing_skills": missing,
            "matching_skills": matching,
            "experience_gap": max(0, required_experience - experience),
            "education_match": "Review required" if not extracted_profile.get("education") else "Evidence found",
            "evidence": evidence,
            "confidence": self._confidence(parsed_text, extracted_profile, evidence),
            "risk_flags": risk_flags,
            "next_action": self._next_action(recommendation, risk_flags),
            "ats_score": ats_score,
            "resume_quality_score": quality_score,
            "job_match_percentage": match_score,
            "recommendation": recommendation,
            "recommended_interview_questions": self._questions(matching, missing, job),
            "analysis_provider": "local",
        }
        return ScreeningResult(payload, ats_score, quality_score, match_score, recommendation)

    def _analyze_with_groq(
        self,
        parsed_text: str,
        extracted_profile: dict,
        job: Job | None,
        fallback: ScreeningResult,
    ) -> ScreeningResult:
        response = httpx.post(
            f"{self.settings.groq_base_url.rstrip('/')}/chat/completions",
            headers={
                "Authorization": f"Bearer {self.settings.groq_api_key}",
                "Content-Type": "application/json",
            },
            json={
                "model": self.settings.groq_model,
                "temperature": 0.2,
                "response_format": {"type": "json_object"},
                "messages": [
                    {
                        "role": "system",
                        "content": (
                            "You are a senior technical recruiter and ATS reviewer. "
                            "Evaluate only the evidence provided. Do not invent skills, employers, "
                            "degrees, or experience. Return valid JSON only."
                        ),
                    },
                    {
                        "role": "user",
                        "content": json.dumps(
                            {
                                "task": "Create a practical real-world resume screening analysis.",
                                "required_json_schema": {
                                    "candidate_summary": "string",
                                    "strengths": ["string"],
                                    "weaknesses": ["string"],
                                    "missing_skills": ["string"],
                                    "matching_skills": ["string"],
                                    "evidence": [
                                        {
                                            "requirement": "string",
                                            "candidate_evidence": "string",
                                            "status": "match | partial | missing | review",
                                            "confidence": "high | medium | low",
                                        }
                                    ],
                                    "confidence": "high | medium | low",
                                    "risk_flags": ["string"],
                                    "next_action": "string",
                                    "ats_score": "integer 0-100",
                                    "resume_quality_score": "integer 0-100",
                                    "job_match_percentage": "integer 0-100",
                                    "recommendation": "Strong Fit | Moderate Fit | Weak Fit",
                                    "recommended_interview_questions": ["string"],
                                },
                                "scoring_guidance": {
                                    "ats_score": "Overall screening score balancing resume quality and job fit.",
                                    "resume_quality_score": "Clarity, completeness, measurable impact, contact details, and structure.",
                                    "job_match_percentage": "Evidence-backed match against required skills, weighted rubric, and experience.",
                                },
                                "job": self._job_context(job),
                                "extracted_profile": extracted_profile,
                                "baseline_local_analysis": fallback.payload,
                                "resume_text": self._truncate(parsed_text),
                            },
                            default=str,
                        ),
                    },
                ],
            },
            timeout=self.settings.groq_timeout_seconds,
        )
        response.raise_for_status()
        content = response.json()["choices"][0]["message"]["content"]
        ai_payload = json.loads(content)
        payload = self._normalize_ai_payload(ai_payload, fallback.payload)
        payload["analysis_provider"] = "groq"
        payload["analysis_model"] = self.settings.groq_model
        return ScreeningResult(
            payload=payload,
            ats_score=payload["ats_score"],
            quality_score=payload["resume_quality_score"],
            match_score=payload["job_match_percentage"],
            recommendation=payload["recommendation"],
        )

    def _job_context(self, job: Job | None) -> dict[str, Any] | None:
        if not job:
            return None
        return {
            "title": job.title,
            "department": job.department,
            "location": job.location,
            "description": job.description,
            "responsibilities": job.responsibilities,
            "requirements": job.requirements,
            "min_experience_years": job.min_experience_years,
            "required_skills": [skill.name for skill in job.skills],
            "ai_rubric": self._job_rubric(job),
        }

    def _job_rubric(self, job: Job | None) -> dict[str, list[str]]:
        if not job:
            return {
                "required_skills": [],
                "must_have_skills": [],
                "nice_to_have_skills": [],
                "bonus_skills": [],
                "deal_breakers": [],
            }
        rubric = job.ai_rubric or {}
        required = self._lower_list(rubric.get("required_skills") or [skill.name for skill in job.skills])
        must_have = self._lower_list(rubric.get("must_have_skills") or required)
        return {
            "required_skills": required,
            "must_have_skills": must_have,
            "nice_to_have_skills": self._lower_list(rubric.get("nice_to_have_skills") or []),
            "bonus_skills": self._lower_list(rubric.get("bonus_skills") or []),
            "deal_breakers": self._lower_list(rubric.get("deal_breakers") or []),
        }

    def _normalize_ai_payload(self, ai_payload: dict[str, Any], fallback: dict[str, Any]) -> dict[str, Any]:
        payload = dict(fallback)
        for key in (
            "candidate_summary",
            "strengths",
            "weaknesses",
            "missing_skills",
            "matching_skills",
            "recommended_interview_questions",
            "risk_flags",
        ):
            if key in ai_payload:
                payload[key] = self._string_list(ai_payload[key]) if isinstance(fallback[key], list) else str(ai_payload[key])

        if "evidence" in ai_payload:
            payload["evidence"] = self._evidence_list(ai_payload["evidence"], fallback["evidence"])
        if "confidence" in ai_payload:
            payload["confidence"] = self._choice(ai_payload["confidence"], fallback["confidence"], {"high", "medium", "low"})
        if "next_action" in ai_payload:
            payload["next_action"] = str(ai_payload["next_action"]).strip() or fallback["next_action"]

        for key in ("ats_score", "resume_quality_score", "job_match_percentage"):
            if key in ai_payload:
                payload[key] = self._score(ai_payload[key], fallback[key])

        recommendation = str(ai_payload.get("recommendation") or fallback["recommendation"]).strip()
        payload["recommendation"] = self._choice(recommendation, fallback["recommendation"], {"Strong Fit", "Moderate Fit", "Weak Fit"})
        return payload

    def _string_list(self, value: Any) -> list[str]:
        if isinstance(value, list):
            return [str(item).strip() for item in value if str(item).strip()][:8]
        if isinstance(value, str) and value.strip():
            return [value.strip()]
        return []

    def _evidence_list(self, value: Any, fallback: list[dict[str, str]]) -> list[dict[str, str]]:
        if not isinstance(value, list):
            return fallback
        rows = []
        for item in value[:12]:
            if not isinstance(item, dict):
                continue
            rows.append(
                {
                    "requirement": str(item.get("requirement") or "Requirement").strip(),
                    "candidate_evidence": str(item.get("candidate_evidence") or "Needs manual review").strip(),
                    "status": self._choice(item.get("status"), "review", {"match", "partial", "missing", "review"}),
                    "confidence": self._choice(item.get("confidence"), "medium", {"high", "medium", "low"}),
                }
            )
        return rows or fallback

    def _choice(self, value: Any, fallback: str, allowed: set[str]) -> str:
        normalized = str(value or "").strip()
        return normalized if normalized in allowed else fallback

    def _score(self, value: Any, fallback: int) -> int:
        try:
            return max(0, min(100, round(float(value))))
        except (TypeError, ValueError):
            return fallback

    def _truncate(self, text: str, max_chars: int = 12000) -> str:
        return text[:max_chars]

    def _lower_list(self, value: Any) -> list[str]:
        if not isinstance(value, list):
            return []
        return sorted({str(item).strip().lower() for item in value if str(item).strip()})

    def _score_match(self, skills: set[str], rubric: dict[str, list[str]], experience: float, required_years: int) -> int:
        must_have = set(rubric["must_have_skills"])
        nice_to_have = set(rubric["nice_to_have_skills"])
        bonus = set(rubric["bonus_skills"])
        must_score = 45 if not must_have else round((len(skills & must_have) / len(must_have)) * 45)
        nice_score = 15 if not nice_to_have else round((len(skills & nice_to_have) / len(nice_to_have)) * 15)
        bonus_score = 10 if not bonus else round((len(skills & bonus) / len(bonus)) * 10)
        experience_score = 30 if required_years == 0 else min(30, round((experience / required_years) * 30))
        penalty = 15 if set(rubric["deal_breakers"]) & skills else 0
        return max(0, min(100, must_score + nice_score + bonus_score + experience_score - penalty))

    def _score_quality(self, text: str, profile: dict) -> int:
        sections = ["education", "projects", "certifications", "languages"]
        completeness = sum(1 for section in sections if profile.get(section)) * 8
        length_score = min(36, max(10, len(text.split()) // 18))
        contact_score = 20 if profile.get("email") and profile.get("phone") else 8
        skill_score = min(12, len(profile.get("skills", [])) * 2)
        return max(0, min(100, completeness + length_score + contact_score + skill_score))

    def _recommendation(self, score: int, missing_must_have: list[str] | None = None) -> str:
        if missing_must_have and score < 90:
            return "Moderate Fit" if score >= 58 else "Weak Fit"
        if score >= 82:
            return "Strong Fit"
        if score >= 58:
            return "Moderate Fit"
        return "Weak Fit"

    def _summary(self, profile: dict, experience: float, matching: list[str]) -> str:
        name = profile.get("name") or "Candidate"
        skill_text = ", ".join(matching[:4]) if matching else "transferable skills"
        return f"{name} has {experience:g} years of experience with evidence around {skill_text}."

    def _strengths(self, matching: list[str], experience: float) -> list[str]:
        strengths = [f"Direct evidence for {skill}" for skill in matching[:5]]
        if experience >= 5:
            strengths.append("Experienced profile with senior delivery signals")
        return strengths or ["Clear resume structure and relevant professional background"]

    def _weaknesses(self, missing: list[str], experience: float, required: int) -> list[str]:
        weaknesses = [f"No explicit evidence for required skill: {skill}" for skill in missing[:5]]
        if experience < required:
            weaknesses.append(f"Experience appears {required - experience:g} years below target")
        return weaknesses or ["No major gaps detected by automated screening"]

    def _evidence_rows(
        self, skills: set[str], rubric: dict[str, list[str]], experience: float, required_experience: int
    ) -> list[dict[str, str]]:
        rows: list[dict[str, str]] = []
        for label, items in (
            ("Must-have skill", rubric["must_have_skills"]),
            ("Nice-to-have skill", rubric["nice_to_have_skills"]),
            ("Bonus skill", rubric["bonus_skills"]),
        ):
            for skill in items:
                matched = skill in skills
                rows.append(
                    {
                        "requirement": f"{label}: {skill}",
                        "candidate_evidence": "Skill appears in extracted resume profile" if matched else "No explicit evidence found",
                        "status": "match" if matched else "missing",
                        "confidence": "medium" if matched else "high",
                    }
                )
        if required_experience:
            rows.append(
                {
                    "requirement": f"Minimum experience: {required_experience} years",
                    "candidate_evidence": f"Parser estimated {experience:g} years",
                    "status": "match" if experience >= required_experience else "partial",
                    "confidence": "medium",
                }
            )
        return rows[:12]

    def _confidence(self, text: str, profile: dict, evidence: list[dict[str, str]]) -> str:
        if len(text.split()) > 250 and profile.get("email") and profile.get("skills") and evidence:
            return "high"
        if len(text.split()) > 80 and profile.get("skills"):
            return "medium"
        return "low"

    def _risk_flags(
        self,
        missing: list[str],
        experience: float,
        required: int,
        rubric: dict[str, list[str]],
        skills: set[str],
    ) -> list[str]:
        flags = [f"Missing must-have skill: {skill}" for skill in missing[:4]]
        deal_breaker_hits = sorted(set(rubric["deal_breakers"]) & skills)
        flags.extend(f"Deal-breaker detected: {skill}" for skill in deal_breaker_hits)
        if experience < required:
            flags.append(f"Experience is {required - experience:g} years below target")
        return flags[:8]

    def _next_action(self, recommendation: str, risk_flags: list[str]) -> str:
        if recommendation == "Strong Fit" and not risk_flags:
            return "Shortlist for a structured technical interview."
        if recommendation == "Moderate Fit":
            return "Send to recruiter review and verify gaps before interview scheduling."
        if risk_flags:
            return "Manual review recommended before advancing."
        return "Do not advance unless the hiring team confirms a non-standard fit."

    def _questions(self, matching: list[str], missing: list[str], job: Job | None) -> list[str]:
        focus = matching[:2] + missing[:2]
        questions = [f"Describe a recent project where you used {skill}." for skill in focus]
        if missing:
            questions.append(f"How would you close the gap around {missing[0]} if hired?")
        if job:
            questions.append(f"How would you approach the first 90 days as a {job.title}?")
        questions.append("What trade-offs did you make in your most relevant recent work?")
        return questions[:6]
