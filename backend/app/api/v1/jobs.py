from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.api.v1.deps import DbSession, require_permission
from app.models.models import User
from app.repositories.jobs import RUBRIC_FIELDS, JobRepository
from app.schemas.jobs import JobCandidateRanking, JobCreate, JobList, JobRead, JobRubric, JobUpdate, RankedCandidate

router = APIRouter()


def _rubric(job) -> JobRubric:
    data = job.ai_rubric or {}
    required = [skill.name for skill in job.skills]
    return JobRubric(
        must_have_skills=data.get("must_have_skills") or data.get("required_skills") or required,
        nice_to_have_skills=data.get("nice_to_have_skills") or [],
        bonus_skills=data.get("bonus_skills") or [],
        deal_breakers=data.get("deal_breakers") or [],
    )


def serialize_job(job) -> JobRead:
    return JobRead(
        id=job.id,
        title=job.title,
        department=job.department,
        location=job.location,
        employment_type=job.employment_type,
        seniority=job.seniority,
        description=job.description,
        responsibilities=job.responsibilities,
        requirements=job.requirements,
        min_experience_years=job.min_experience_years,
        status=job.status.value if hasattr(job.status, "value") else job.status,
        required_skills=[skill.name for skill in job.skills],
        ai_rubric=_rubric(job),
        applicants=len(job.applications) if hasattr(job, "applications") and job.applications else 0,
    )


@router.get("", response_model=JobList)
def list_jobs(
    db: DbSession,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    query: str | None = None,
    status_filter: str | None = Query(default=None, alias="status"),
) -> JobList:
    items, total = JobRepository(db).list(page=page, page_size=page_size, query=query, status=status_filter)
    return JobList(items=[serialize_job(job) for job in items], total=total, page=page, page_size=page_size)


@router.post("", response_model=JobRead, status_code=status.HTTP_201_CREATED)
def create_job(payload: JobCreate, db: DbSession, user: User = Depends(require_permission("jobs:write"))) -> JobRead:
    job = JobRepository(db).create(user.company_id, user.id, payload)
    return serialize_job(job)


@router.get("/{job_id}", response_model=JobRead)
def get_job(job_id: str, db: DbSession) -> JobRead:
    job = JobRepository(db).get(job_id)
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
    return serialize_job(job)


@router.get("/{job_id}/candidates/ranking", response_model=JobCandidateRanking)
def rank_job_candidates(job_id: str, db: DbSession, _: User = Depends(require_permission("candidates:read"))) -> JobCandidateRanking:
    job = JobRepository(db).get(job_id)
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
    
    apps = getattr(job, "applications", [])
    ranked = sorted(apps, key=lambda application: application.match_score, reverse=True)
    items = []
    for application in ranked:
        screening = application.screening or {}
        candidate = getattr(application, "candidate", None)
        if not candidate:
            continue
            
        items.append(
            RankedCandidate(
                application_id=application.id,
                candidate_id=candidate.id,
                candidate_name=candidate.full_name,
                headline=candidate.headline,
                email=candidate.email,
                status=application.status.value if hasattr(application.status, "value") else application.status,
                match_score=application.match_score,
                recommendation=application.recommendation,
                missing_skills=screening.get("missing_skills") or [],
                matching_skills=screening.get("matching_skills") or [],
                risk_flags=screening.get("risk_flags") or [],
                next_action=screening.get("next_action"),
            )
        )
    return JobCandidateRanking(job_id=job.id, items=items, total=len(items))


@router.patch("/{job_id}", response_model=JobRead)
def update_job(job_id: str, payload: JobUpdate, db: DbSession, _: User = Depends(require_permission("jobs:write"))) -> JobRead:
    repo = JobRepository(db)
    job = repo.get(job_id)
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
        
    data = payload.model_dump(exclude_unset=True)
    rubric_updates = {key: data.pop(key) for key in list(data.keys()) if key in RUBRIC_FIELDS}
    required_skills = data.pop("required_skills", None)
    
    db_updates = {}
    for key, value in data.items():
        setattr(job, key, value)
        db_updates[key] = value
        
    if required_skills is not None:
        skills = [repo.get_skill(name) for name in required_skills]
        job.skills = skills
        db_updates["skill_ids"] = [s.id for s in skills]
        
    if required_skills is not None or rubric_updates:
        current = job.ai_rubric or {}
        if required_skills is not None:
            current["required_skills"] = required_skills
            current.setdefault("must_have_skills", required_skills)
        current.update(rubric_updates)
        job.ai_rubric = current
        db_updates["ai_rubric"] = current
        
    if db_updates:
        db.jobs.update_one({"id": job.id}, {"$set": db_updates})
        
    return serialize_job(job)


@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_job(job_id: str, db: DbSession, _: User = Depends(require_permission("jobs:write"))) -> None:
    repo = JobRepository(db)
    job = repo.get(job_id)
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
    repo.delete(job)
