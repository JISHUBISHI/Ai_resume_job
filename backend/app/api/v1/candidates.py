from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.api.v1.deps import DbSession, require_permission
from app.models.models import User
from app.repositories.candidates import CandidateRepository
from app.schemas.candidates import CandidateCreate, CandidateList, CandidateRead

router = APIRouter()


def serialize_candidate(candidate) -> CandidateRead:
    return CandidateRead(
        id=candidate.id,
        full_name=candidate.full_name,
        email=candidate.email,
        phone=candidate.phone,
        location=candidate.location,
        headline=candidate.headline,
        years_experience=candidate.years_experience,
        skills=[skill.name for skill in candidate.skills],
        education=candidate.education,
        certifications=candidate.certifications,
        projects=candidate.projects,
        languages=candidate.languages,
        profile_completion=candidate.profile_completion,
    )


@router.get("", response_model=CandidateList)
def list_candidates(
    db: DbSession,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    query: str | None = None,
    _: User = Depends(require_permission("candidates:read")),
) -> CandidateList:
    items, total = CandidateRepository(db).list(page=page, page_size=page_size, query=query)
    return CandidateList(items=[serialize_candidate(candidate) for candidate in items], total=total, page=page, page_size=page_size)


@router.post("", response_model=CandidateRead, status_code=status.HTTP_201_CREATED)
def create_candidate(payload: CandidateCreate, db: DbSession, _: User = Depends(require_permission("candidates:write"))) -> CandidateRead:
    candidate = CandidateRepository(db).create(payload)
    return serialize_candidate(candidate)


@router.get("/{candidate_id}", response_model=CandidateRead)
def get_candidate(candidate_id: str, db: DbSession, _: User = Depends(require_permission("candidates:read"))) -> CandidateRead:
    candidate = CandidateRepository(db).get(candidate_id)
    if not candidate:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Candidate not found")
    return serialize_candidate(candidate)
