from datetime import UTC, datetime

from fastapi import APIRouter, Depends, HTTPException, status

from app.api.v1.deps import DbSession, require_permission
from app.models.models import Application, ApplicationStatus, User
from app.schemas.candidates import ApplicationNoteCreate, ApplicationRead, ApplicationStatusUpdate

router = APIRouter()


def serialize_application(application: Application) -> ApplicationRead:
    return ApplicationRead(
        id=application.id,
        candidate_id=application.candidate_id,
        job_id=application.job_id,
        status=application.status.value if hasattr(application.status, "value") else application.status,
        match_score=application.match_score,
        recommendation=application.recommendation,
        screening=application.screening or {},
    )


@router.patch("/{application_id}/status", response_model=ApplicationRead)
def update_application_status(
    application_id: str,
    payload: ApplicationStatusUpdate,
    db: DbSession,
    _: User = Depends(require_permission("candidates:write")),
) -> ApplicationRead:
    data = db.applications.find_one({"id": application_id})
    if not data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")
    
    application = Application(**data)
    application.status = ApplicationStatus(payload.status)
    screening = dict(application.screening or {})
    screening.setdefault("workflow_events", []).append(
        {
            "type": "status_changed",
            "status": payload.status,
            "created_at": datetime.now(UTC).isoformat(),
        }
    )
    application.screening = screening
    
    db.applications.update_one(
        {"id": application.id},
        {"$set": {
            "status": application.status.value if hasattr(application.status, "value") else application.status,
            "screening": screening
        }}
    )
    return serialize_application(application)


@router.post("/{application_id}/notes", response_model=ApplicationRead, status_code=status.HTTP_201_CREATED)
def add_application_note(
    application_id: str,
    payload: ApplicationNoteCreate,
    db: DbSession,
    user: User = Depends(require_permission("candidates:write")),
) -> ApplicationRead:
    data = db.applications.find_one({"id": application_id})
    if not data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")
    
    application = Application(**data)
    screening = dict(application.screening or {})
    screening.setdefault("recruiter_notes", []).append(
        {
            "author_id": user.id,
            "author_name": user.full_name,
            "note": payload.note,
            "created_at": datetime.now(UTC).isoformat(),
        }
    )
    application.screening = screening
    
    db.applications.update_one(
        {"id": application.id},
        {"$set": {"screening": screening}}
    )
    return serialize_application(application)
