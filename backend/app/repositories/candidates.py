import re
from typing import Any, List

from pymongo.database import Database

from app.models.models import Application, Candidate, Resume, Skill

class CandidateRepository:
    def __init__(self, db: Database[dict[str, Any]]):
        self.db = db
        self.skills = self.db.get_collection("skills")
        self.candidates = self.db.get_collection("candidates")
        self.resumes = self.db.get_collection("resumes")
        self.applications = self.db.get_collection("applications")

    def get_skill(self, name: str) -> Skill:
        normalized = name.strip().lower()
        # Case insensitive exact match in PyMongo
        data = self.skills.find_one({"name": {"$regex": f"^{re.escape(normalized)}$", "$options": "i"}})
        if data:
            return Skill(**data)
        
        skill = Skill(name=name.strip())
        self.skills.insert_one(skill.model_dump())
        return skill

    def create(self, payload) -> Candidate:
        skills = [self.get_skill(name) for name in payload.skills]
        candidate = Candidate(
            full_name=payload.full_name,
            email=payload.email.lower(),
            phone=payload.phone,
            location=payload.location,
            headline=payload.headline,
            years_experience=payload.years_experience,
            education=payload.education,
            certifications=payload.certifications,
            projects=payload.projects,
            languages=payload.languages,
            skill_ids=[s.id for s in skills],
            profile_completion=min(100, 35 + len(skills) * 5 + int(payload.years_experience * 3)),
        )
        self.candidates.insert_one(candidate.model_dump())
        # Attach the skills objects dynamically for any code that expects candidate.skills
        candidate.__dict__['skills'] = skills
        return candidate

    def list(self, *, page: int, page_size: int, query: str | None) -> tuple[List[Candidate], int]:
        filter_query = {}
        if query:
            pattern = re.compile(re.escape(query), re.IGNORECASE)
            filter_query = {
                "$or": [
                    {"full_name": pattern},
                    {"email": pattern},
                    {"location": pattern}
                ]
            }
        
        total = self.candidates.count_documents(filter_query)
        cursor = self.candidates.find(filter_query).sort("created_at", -1).skip((page - 1) * page_size).limit(page_size)
        
        items = []
        for doc in cursor:
            c = Candidate(**doc)
            # Hydrate skills
            if c.skill_ids:
                skill_docs = self.skills.find({"id": {"$in": c.skill_ids}})
                c.__dict__['skills'] = [Skill(**s) for s in skill_docs]
            else:
                c.__dict__['skills'] = []
            items.append(c)
            
        return items, total

    def get(self, candidate_id: str) -> Candidate | None:
        data = self.candidates.find_one({"id": candidate_id})
        if not data:
            return None
        c = Candidate(**data)
        if c.skill_ids:
            skill_docs = self.skills.find({"id": {"$in": c.skill_ids}})
            c.__dict__['skills'] = [Skill(**s) for s in skill_docs]
        else:
            c.__dict__['skills'] = []
        return c

    def get_resume_by_hash(self, content_hash: str) -> Resume | None:
        data = self.resumes.find_one({"content_hash": content_hash})
        return Resume(**data) if data else None

    def add_resume(self, resume: Resume) -> Resume:
        self.resumes.insert_one(resume.model_dump())
        return resume

    def create_application(self, application: Application) -> Application:
        self.applications.insert_one(application.model_dump())
        return application
