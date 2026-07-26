# Architecture

## Backend

The API is built around clean boundaries:

- `api/v1`: HTTP transport, pagination, filtering, RBAC checks, and response models.
- `services`: Auth, AI analysis, resume parsing, analytics, search, storage, and notifications.
- `repositories`: SQLAlchemy query objects for users, jobs, candidates, applications, and reporting.
- `models`: Normalized relational tables with JSON fields for flexible AI output and pgvector-ready embedding columns.
- `schemas`: Pydantic contracts used by API routes and tests.

## Data Flow

1. A recruiter creates a job with required skills and a scoring rubric.
2. A candidate uploads a PDF or DOCX resume.
3. The resume parser extracts structured profile data and computes a content hash for duplicate detection.
4. The AI screening service scores the resume against the selected job and stores a repeatable analysis payload.
5. Ranking endpoints order applicants by match score, status, and recency.
6. Analytics endpoints aggregate funnel conversion, time to hire, skill demand, and AI scoring metrics.

## Production Extension Points

- Swap `LocalStorageService` for S3-compatible storage by setting `STORAGE_BACKEND=s3`.
- Swap deterministic local AI scoring for Groq-backed analysis by setting `AI_PROVIDER=groq` and `GROQ_API_KEY`.
- Add Celery/RQ workers under `backend/app/workers` for heavy parsing and embedding generation.
- Add row-level organization scoping in repository filters for multi-tenant deployments.


