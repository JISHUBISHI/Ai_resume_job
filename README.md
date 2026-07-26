# AI Resume Screening Platform

Production-oriented full-stack recruiting platform scaffold with a Next.js 15 frontend and FastAPI backend. It covers recruiter, hiring manager, candidate, and admin workflows with RBAC, JWT auth, resume upload, AI screening, semantic-search-ready data modeling, analytics, Docker, and CI.

## Apps

- `frontend`: Next.js App Router, React 19, TypeScript, Tailwind CSS, shadcn-style primitives, Framer Motion, Recharts.
- `backend`: FastAPI, SQLAlchemy 2, Alembic, PostgreSQL, pgvector-ready schema, JWT auth, service/repository architecture.
- `infra`: Docker Compose for Postgres, Redis, API, and web.

## Quick Start

```bash
cp .env.example .env
docker compose up --build
```

Frontend: `http://localhost:3000`  
Backend API docs: `http://localhost:8000/docs`

## Local Development

Backend:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -e ".[dev]"
alembic upgrade head
uvicorn app.main:app --reload
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

## Architecture

The backend follows clean layering:

- API routes validate requests and enforce permissions.
- Services own business workflows such as resume scoring and candidate ranking.
- Repositories isolate persistence queries.
- Models define normalized PostgreSQL tables for users, companies, jobs, candidates, resumes, applications, skills, interviews, notifications, and audit logs.

The frontend uses route-level pages with reusable dashboard, form, and layout components. Mock operational data lives in `frontend/lib/data.ts` so pages are realistic before wiring live API calls.

## AI Mode

Set `AI_PROVIDER=groq` and `GROQ_API_KEY` to enable Groq-backed, recruiter-style analysis. Configure `GROQ_MODEL` if you want a different Groq model. Without keys, or if Groq is unavailable, the backend uses deterministic local scoring so development, tests, and demos still work.


