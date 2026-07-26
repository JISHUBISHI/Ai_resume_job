from datetime import datetime, timezone
from enum import StrEnum
from typing import Optional
from uuid import uuid4

from pydantic import BaseModel, Field

class Role(StrEnum):
    super_admin = "super_admin"
    recruiter = "recruiter"
    hiring_manager = "hiring_manager"
    candidate = "candidate"

class JobStatus(StrEnum):
    draft = "draft"
    open = "open"
    closed = "closed"

class ApplicationStatus(StrEnum):
    applied = "applied"
    screened = "screened"
    needs_review = "needs_review"
    shortlisted = "shortlisted"
    interview = "interview"
    offer = "offer"
    hired = "hired"
    rejected = "rejected"

class TimestampMixin(BaseModel):
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Company(TimestampMixin):
    id: str = Field(default_factory=lambda: str(uuid4()))
    name: str
    domain: Optional[str] = None
    settings: dict = Field(default_factory=dict)

class User(TimestampMixin):
    id: str = Field(default_factory=lambda: str(uuid4()))
    company_id: Optional[str] = None
    email: str
    full_name: str
    password_hash: str
    role: Role = Role.candidate
    is_active: bool = True
    is_verified: bool = False

class Skill(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid4()))
    name: str
    category: Optional[str] = None

class Job(TimestampMixin):
    id: str = Field(default_factory=lambda: str(uuid4()))
    company_id: str
    created_by_id: str
    title: str
    department: str
    location: str
    employment_type: str = "Full-time"
    seniority: str = "Mid"
    description: str
    responsibilities: list[str] = Field(default_factory=list)
    requirements: list[str] = Field(default_factory=list)
    min_experience_years: int = 0
    status: JobStatus = JobStatus.draft
    ai_rubric: dict = Field(default_factory=dict)
    skill_ids: list[str] = Field(default_factory=list)

class Candidate(TimestampMixin):
    id: str = Field(default_factory=lambda: str(uuid4()))
    user_id: Optional[str] = None
    full_name: str
    email: str
    phone: Optional[str] = None
    location: Optional[str] = None
    headline: Optional[str] = None
    years_experience: float = 0
    education: list[dict] = Field(default_factory=list)
    certifications: list[str] = Field(default_factory=list)
    projects: list[dict] = Field(default_factory=list)
    languages: list[str] = Field(default_factory=list)
    profile_completion: int = 20
    skill_ids: list[str] = Field(default_factory=list)

class Resume(TimestampMixin):
    id: str = Field(default_factory=lambda: str(uuid4()))
    candidate_id: str
    file_name: str
    file_type: str
    storage_key: str
    content_hash: str
    parsed_text: str = ""
    extracted_profile: dict = Field(default_factory=dict)
    ai_analysis: dict = Field(default_factory=dict)
    ats_score: int = 0
    quality_score: int = 0

class Application(TimestampMixin):
    id: str = Field(default_factory=lambda: str(uuid4()))
    candidate_id: str
    job_id: str
    resume_id: Optional[str] = None
    status: ApplicationStatus = ApplicationStatus.applied
    match_score: int = 0
    recommendation: str = "Needs Review"
    screening: dict = Field(default_factory=dict)
    source: str = "direct"

class Interview(TimestampMixin):
    id: str = Field(default_factory=lambda: str(uuid4()))
    application_id: str
    starts_at: datetime
    interview_type: str = "Technical"
    panel: list[str] = Field(default_factory=list)
    meeting_url: Optional[str] = None
    status: str = "scheduled"

class Notification(TimestampMixin):
    id: str = Field(default_factory=lambda: str(uuid4()))
    user_id: str
    title: str
    body: str
    channel: str = "in_app"
    read_at: Optional[datetime] = None

class AuditLog(TimestampMixin):
    id: str = Field(default_factory=lambda: str(uuid4()))
    actor_id: Optional[str] = None
    action: str
    entity_type: str
    entity_id: Optional[str] = None
    metadata_json: dict = Field(default_factory=dict)
