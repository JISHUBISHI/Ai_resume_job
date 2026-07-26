from pydantic import BaseModel, Field


class JobRubric(BaseModel):
    must_have_skills: list[str] = Field(default_factory=list)
    nice_to_have_skills: list[str] = Field(default_factory=list)
    bonus_skills: list[str] = Field(default_factory=list)
    deal_breakers: list[str] = Field(default_factory=list)


class JobCreate(BaseModel):
    title: str = Field(min_length=3, max_length=180)
    department: str = Field(min_length=2, max_length=120)
    location: str = Field(min_length=2, max_length=160)
    employment_type: str = "Full-time"
    seniority: str = "Mid"
    description: str = Field(min_length=40)
    responsibilities: list[str] = Field(default_factory=list)
    requirements: list[str] = Field(default_factory=list)
    required_skills: list[str] = Field(default_factory=list)
    must_have_skills: list[str] = Field(default_factory=list)
    nice_to_have_skills: list[str] = Field(default_factory=list)
    bonus_skills: list[str] = Field(default_factory=list)
    deal_breakers: list[str] = Field(default_factory=list)
    min_experience_years: int = Field(default=0, ge=0, le=40)
    status: str = "open"


class JobUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=3, max_length=180)
    department: str | None = None
    location: str | None = None
    employment_type: str | None = None
    seniority: str | None = None
    description: str | None = None
    responsibilities: list[str] | None = None
    requirements: list[str] | None = None
    required_skills: list[str] | None = None
    must_have_skills: list[str] | None = None
    nice_to_have_skills: list[str] | None = None
    bonus_skills: list[str] | None = None
    deal_breakers: list[str] | None = None
    min_experience_years: int | None = Field(default=None, ge=0, le=40)
    status: str | None = None


class JobRead(BaseModel):
    id: str
    title: str
    department: str
    location: str
    employment_type: str
    seniority: str
    description: str
    responsibilities: list[str]
    requirements: list[str]
    min_experience_years: int
    status: str
    required_skills: list[str]
    ai_rubric: JobRubric
    applicants: int = 0


class JobList(BaseModel):
    items: list[JobRead]
    total: int
    page: int
    page_size: int


class RankedCandidate(BaseModel):
    application_id: str
    candidate_id: str
    candidate_name: str
    headline: str | None = None
    email: str
    status: str
    match_score: int
    recommendation: str
    missing_skills: list[str] = Field(default_factory=list)
    matching_skills: list[str] = Field(default_factory=list)
    risk_flags: list[str] = Field(default_factory=list)
    next_action: str | None = None


class JobCandidateRanking(BaseModel):
    job_id: str
    items: list[RankedCandidate]
    total: int
