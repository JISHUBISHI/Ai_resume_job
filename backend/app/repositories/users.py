from typing import Any

from pymongo.database import Database

from app.models.models import Company, User

class UserRepository:
    def __init__(self, db: Database[dict[str, Any]]):
        self.db = db
        self.users = self.db.get_collection("users")
        self.companies = self.db.get_collection("companies")

    def get_by_email(self, email: str) -> User | None:
        data = self.users.find_one({"email": email.lower()})
        return User(**data) if data else None

    def get(self, user_id: str) -> User | None:
        data = self.users.find_one({"id": user_id})
        return User(**data) if data else None

    def get_or_create_company(self, name: str | None) -> Company:
        company_name = name or "Personal Workspace"
        data = self.companies.find_one({"name": company_name})
        if data:
            return Company(**data)
        
        company = Company(name=company_name)
        self.companies.insert_one(company.model_dump())
        return company

    def create(self, *, email: str, full_name: str, password_hash: str, role: str, company_name: str | None) -> User:
        company = self.get_or_create_company(company_name)
        user = User(
            email=email.lower(),
            full_name=full_name,
            password_hash=password_hash,
            role=role,  # type: ignore
            company_id=company.id,
        )
        self.users.insert_one(user.model_dump())
        return user
