from fastapi import APIRouter, Depends

from app.api.v1.deps import DbSession, require_permission
from app.models.models import User

router = APIRouter()


@router.get("/overview")
def overview(db: DbSession, _: User = Depends(require_permission("*"))) -> dict:
    return {
        "users": db.users.count_documents({}),
        "companies": db.companies.count_documents({}),
        "jobs": db.jobs.count_documents({}),
        "candidates": db.candidates.count_documents({}),
        "resumes_analyzed": db.resumes.count_documents({}),
        "audit_events": db.audit_logs.count_documents({}),
        "ai_usage": {"provider": "local-or-configured", "monthly_tokens": 0, "queued_jobs": 0},
    }
