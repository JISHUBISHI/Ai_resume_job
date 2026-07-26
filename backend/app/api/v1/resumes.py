from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status

from app.api.v1.deps import DbSession, require_permission
from app.models.models import Application, Candidate, Resume, User
from app.repositories.candidates import CandidateRepository
from app.repositories.jobs import JobRepository
from app.schemas.candidates import ApplicationRead, ResumeAnalysis, ResumeProfileUpdate
from app.services.ai_screening import AIScreeningService
from app.services.resume_parser import ResumeParser
from app.services.storage import StorageService

router = APIRouter()


@router.post("/upload", response_model=ResumeAnalysis, status_code=status.HTTP_201_CREATED)
async def upload_resume(
    db: DbSession,
    file: UploadFile = File(...),
    candidate_id: str | None = Form(default=None),
    job_id: str | None = Form(default=None),
    _: User = Depends(require_permission("candidates:write")),
) -> ResumeAnalysis:
    extension = Path(file.filename or "").suffix.lower()
    if extension not in {".pdf", ".docx"}:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Only PDF and DOCX are supported")

    content = await file.read()
    parser = ResumeParser()
    try:
        parsed_text, profile, content_hash = parser.parse(content, file.filename or "resume")
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    candidate_repo = CandidateRepository(db)
    if candidate_repo.get_resume_by_hash(content_hash):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Duplicate resume detected")

    candidate = candidate_repo.get(candidate_id) if candidate_id else None
    if not candidate:
        class PayloadObj:
            def __init__(self, **kwargs):
                for k, v in kwargs.items():
                    setattr(self, k, v)
        
        # Build payload for candidate creation
        payload = PayloadObj(
            full_name=profile.get("name") or "Unknown Candidate",
            email=profile.get("email") or f"unknown-{content_hash[:8]}@candidate.local",
            phone=profile.get("phone"),
            location=None,
            headline=None,
            years_experience=profile.get("experience_years") or 0,
            education=[{"summary": item} for item in profile.get("education", [])],
            certifications=profile.get("certifications", []),
            projects=[{"summary": item} for item in profile.get("projects", [])],
            languages=profile.get("languages", []),
            skills=profile.get("skills", []),
        )
        candidate = candidate_repo.create(payload)

    job = JobRepository(db).get(job_id) if job_id else None
    result = AIScreeningService().analyze_resume(parsed_text, profile, job)
    storage_key = await StorageService().save_upload(file, content)
    resume = Resume(
        candidate_id=candidate.id,
        file_name=file.filename or "resume",
        file_type=extension.replace(".", ""),
        storage_key=storage_key,
        content_hash=content_hash,
        parsed_text=parsed_text,
        extracted_profile=profile,
        ai_analysis=result.payload,
        ats_score=result.ats_score,
        quality_score=result.quality_score,
    )
    candidate_repo.add_resume(resume)
    if job:
        candidate_repo.create_application(
            Application(
                candidate_id=candidate.id,
                job_id=job.id,
                resume_id=resume.id,
                status="screened",
                match_score=result.match_score,
                recommendation=result.recommendation,
                screening=result.payload,
            )
        )
    return ResumeAnalysis(**result.payload)


@router.patch("/{resume_id}/profile", response_model=ResumeAnalysis)
def update_resume_profile(
    resume_id: str,
    payload: ResumeProfileUpdate,
    db: DbSession,
    _: User = Depends(require_permission("candidates:write")),
) -> ResumeAnalysis:
    resume_data = db.resumes.find_one({"id": resume_id})
    if not resume_data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found")
    resume = Resume(**resume_data)

    profile = dict(resume.extracted_profile or {})
    updates = payload.model_dump(exclude_unset=True)
    
    candidate_repo = CandidateRepository(db)
    candidate = candidate_repo.get(resume.candidate_id)
    if not candidate:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Candidate not found")

    candidate_updates = {}
    if "name" in updates:
        profile["name"] = updates["name"]
        candidate_updates["full_name"] = updates["name"] or candidate.full_name
    if "email" in updates and updates["email"]:
        profile["email"] = str(updates["email"]).lower()
        candidate_updates["email"] = str(updates["email"]).lower()
    if "phone" in updates:
        profile["phone"] = updates["phone"]
        candidate_updates["phone"] = updates["phone"]
    if "experience_years" in updates:
        profile["experience_years"] = updates["experience_years"]
        candidate_updates["years_experience"] = updates["experience_years"] or 0
    
    for key in ("skills", "education", "projects", "certifications", "languages"):
        if key in updates and updates[key] is not None:
            profile[key] = updates[key]
            
    if "skills" in updates and updates["skills"] is not None:
        skill_ids = [candidate_repo.get_skill(s).id for s in updates["skills"]]
        candidate_updates["skill_ids"] = skill_ids
    if "education" in updates and updates["education"] is not None:
        candidate_updates["education"] = [{"summary": item} for item in updates["education"]]
    if "projects" in updates and updates["projects"] is not None:
        candidate_updates["projects"] = [{"summary": item} for item in updates["projects"]]
    if "certifications" in updates and updates["certifications"] is not None:
        candidate_updates["certifications"] = updates["certifications"]
    if "languages" in updates and updates["languages"] is not None:
        candidate_updates["languages"] = updates["languages"]

    if candidate_updates:
        db.candidates.update_one({"id": candidate.id}, {"$set": candidate_updates})

    app_data = db.applications.find_one({"resume_id": resume.id})
    application = Application(**app_data) if app_data else None
    
    job = JobRepository(db).get(application.job_id) if application else None
    result = AIScreeningService().analyze_resume(resume.parsed_text, profile, job)
    
    resume_updates = {
        "extracted_profile": profile,
        "ai_analysis": result.payload,
        "ats_score": result.ats_score,
        "quality_score": result.quality_score
    }
    db.resumes.update_one({"id": resume.id}, {"$set": resume_updates})
    
    if application:
        db.applications.update_one(
            {"id": application.id},
            {"$set": {
                "match_score": result.match_score,
                "recommendation": result.recommendation,
                "screening": result.payload
            }}
        )

    return ResumeAnalysis(**result.payload)


@router.post("/{resume_id}/rescreen", response_model=ResumeAnalysis)
def rescreen_resume(
    resume_id: str,
    db: DbSession,
    job_id: str | None = None,
    _: User = Depends(require_permission("candidates:write")),
) -> ResumeAnalysis:
    resume_data = db.resumes.find_one({"id": resume_id})
    if not resume_data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found")
    resume = Resume(**resume_data)
    
    app_data = db.applications.find_one({"resume_id": resume.id})
    application = Application(**app_data) if app_data else None
    
    target_job_id = job_id or (application.job_id if application else None)
    job = JobRepository(db).get(target_job_id) if target_job_id else None
    
    result = AIScreeningService().analyze_resume(resume.parsed_text, resume.extracted_profile or {}, job)
    
    db.resumes.update_one(
        {"id": resume.id},
        {"$set": {
            "ai_analysis": result.payload,
            "ats_score": result.ats_score,
            "quality_score": result.quality_score
        }}
    )
    
    if application:
        db.applications.update_one(
            {"id": application.id},
            {"$set": {
                "match_score": result.match_score,
                "recommendation": result.recommendation,
                "screening": result.payload
            }}
        )
    return ResumeAnalysis(**result.payload)


@router.post("/applications/{application_id}/screen", response_model=ApplicationRead)
def screen_application(application_id: str, db: DbSession, _: User = Depends(require_permission("candidates:write"))) -> ApplicationRead:
    app_data = db.applications.find_one({"id": application_id})
    if not app_data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")
    application = Application(**app_data)
    return ApplicationRead(
        id=application.id,
        candidate_id=application.candidate_id,
        job_id=application.job_id,
        status=application.status.value if hasattr(application.status, "value") else application.status,
        match_score=application.match_score,
        recommendation=application.recommendation,
        screening=application.screening,
    )
