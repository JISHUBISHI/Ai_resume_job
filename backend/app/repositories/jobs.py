import re
from typing import Any, List

from pymongo.database import Database

from app.models.models import Application, Job, Skill


RUBRIC_FIELDS = ("must_have_skills", "nice_to_have_skills", "bonus_skills", "deal_breakers")


class JobRepository:
    def __init__(self, db: Database[dict[str, Any]]):
        self.db = db
        self.jobs = self.db.get_collection("jobs")
        self.skills = self.db.get_collection("skills")
        self.applications = self.db.get_collection("applications")
        self.candidates = self.db.get_collection("candidates")

    def get_skill(self, name: str) -> Skill:
        normalized = name.strip().lower()
        data = self.skills.find_one({"name": {"$regex": f"^{re.escape(normalized)}$", "$options": "i"}})
        if data:
            return Skill(**data)
        
        skill = Skill(name=name.strip())
        self.skills.insert_one(skill.model_dump())
        return skill

    def build_rubric(self, payload) -> dict:
        required_skills = self._clean_list(getattr(payload, "required_skills", []))
        must_have = self._clean_list(getattr(payload, "must_have_skills", [])) or required_skills
        return {
            "required_skills": required_skills,
            "must_have_skills": must_have,
            "nice_to_have_skills": self._clean_list(getattr(payload, "nice_to_have_skills", [])),
            "bonus_skills": self._clean_list(getattr(payload, "bonus_skills", [])),
            "deal_breakers": self._clean_list(getattr(payload, "deal_breakers", [])),
        }

    def create(self, company_id: str, created_by_id: str, payload) -> Job:
        rubric = self.build_rubric(payload)
        skills = [self.get_skill(name) for name in rubric["required_skills"]]
        job = Job(
            company_id=company_id,
            created_by_id=created_by_id,
            title=payload.title,
            department=payload.department,
            location=payload.location,
            employment_type=payload.employment_type,
            seniority=payload.seniority,
            description=payload.description,
            responsibilities=payload.responsibilities,
            requirements=payload.requirements,
            min_experience_years=payload.min_experience_years,
            status=payload.status,
            ai_rubric=rubric,
            skill_ids=[s.id for s in skills],
        )
        self.jobs.insert_one(job.model_dump())
        job.__dict__['skills'] = skills
        return job

    def list(self, *, page: int, page_size: int, query: str | None, status: str | None) -> tuple[List[Job], int]:
        filter_query = {}
        if status:
            filter_query["status"] = status
            
        if query:
            pattern = re.compile(re.escape(query), re.IGNORECASE)
            filter_query["$or"] = [
                {"title": pattern},
                {"department": pattern},
                {"location": pattern}
            ]
            
        total = self.jobs.count_documents(filter_query)
        cursor = self.jobs.find(filter_query).sort("created_at", -1).skip((page - 1) * page_size).limit(page_size)
        
        items = []
        for doc in cursor:
            j = Job(**doc)
            
            # Hydrate skills
            if j.skill_ids:
                skill_docs = self.skills.find({"id": {"$in": j.skill_ids}})
                j.__dict__['skills'] = [Skill(**s) for s in skill_docs]
            else:
                j.__dict__['skills'] = []
                
            # Hydrate applications count/basic info if needed by list view
            app_docs = list(self.applications.find({"job_id": j.id}))
            j.__dict__['applications'] = [Application(**a) for a in app_docs]
            
            items.append(j)
            
        return items, total

    def get(self, job_id: str) -> Job | None:
        data = self.jobs.find_one({"id": job_id})
        if not data:
            return None
            
        j = Job(**data)
        
        if j.skill_ids:
            skill_docs = self.skills.find({"id": {"$in": j.skill_ids}})
            j.__dict__['skills'] = [Skill(**s) for s in skill_docs]
        else:
            j.__dict__['skills'] = []
            
        app_docs = list(self.applications.find({"job_id": j.id}))
        apps = []
        for a_doc in app_docs:
            app = Application(**a_doc)
            c_data = self.candidates.find_one({"id": app.candidate_id})
            if c_data:
                app.__dict__['candidate'] = c_data # or Candidate(**c_data)
            apps.append(app)
            
        j.__dict__['applications'] = apps
        return j

    def delete(self, job: Job) -> None:
        self.jobs.delete_one({"id": job.id})

    def _clean_list(self, values: List[str] | None) -> List[str]:
        if not values:
            return []
        return [value.strip() for value in values if value.strip()]
