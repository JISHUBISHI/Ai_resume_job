from typing import Literal

from pydantic import BaseModel, EmailStr, Field


class CandidateCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=160)
    email: EmailStr
    phone: str | None = None
    location: str | None = None
    headline: str | None = None
    years_experience: float = Field(default=0, ge=0, le=60)
    skills: list[str] = Field(default_factory=list)
    education: list[dict] = Field(default_factory=list)
    certifications: list[str] = Field(default_factory=list)
    projects: list[dict] = Field(default_factory=list)
    languages: list[str] = Field(default_factory=list)


class CandidateRead(BaseModel):
    id: str
    full_name: str
    email: EmailStr
    phone: str | None
    location: str | None
    headline: str | None
    years_experience: float
    skills: list[str]
    education: list[dict]
    certifications: list[str]
    projects: list[dict]
    languages: list[str]
    profile_completion: int


class CandidateList(BaseModel):
    items: list[CandidateRead]
    total: int
    page: int
    page_size: int


class ScreeningEvidence(BaseModel):
    requirement: str
    candidate_evidence: str
    status: Literal["match", "partial", "missing", "review"] = "review"
    confidence: Literal["high", "medium", "low"] = "medium"


class ResumeAnalysis(BaseModel):
    candidate_summary: str
    strengths: list[str]
    weaknesses: list[str]
    missing_skills: list[str]
    matching_skills: list[str]
    evidence: list[ScreeningEvidence] = Field(default_factory=list)
    confidence: Literal["high", "medium", "low"] = "medium"
    risk_flags: list[str] = Field(default_factory=list)
    next_action: str = "Manual review recommended."
    ats_score: int
    resume_quality_score: int
    job_match_percentage: int
    recommendation: str
    recommended_interview_questions: list[str]
    analysis_provider: str = "local"
    analysis_model: str | None = None
    analysis_note: str | None = None


class ApplicationRead(BaseModel):
    id: str
    candidate_id: str
    job_id: str
    status: str
    match_score: int
    recommendation: str
    screening: dict


class ApplicationStatusUpdate(BaseModel):
    status: Literal["applied", "screened", "needs_review", "shortlisted", "interview", "offer", "hired", "rejected"]


class ApplicationNoteCreate(BaseModel):
    note: str = Field(min_length=2, max_length=1200)

class ResumeProfileUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=160)
    email: EmailStr | None = None
    phone: str | None = None
    skills: list[str] | None = None
    experience_years: float | None = Field(default=None, ge=0, le=60)
    education: list[str] | None = None
    projects: list[str] | None = None
    certifications: list[str] | None = None
    languages: list[str] | None = None
