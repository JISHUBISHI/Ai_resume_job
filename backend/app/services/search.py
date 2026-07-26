from sqlalchemy.orm import Session

from app.repositories.candidates import CandidateRepository


class SearchService:
    def __init__(self, db: Session):
        self.db = db

    def search_candidates(self, query: str, page: int, page_size: int):
        return CandidateRepository(self.db).list(page=page, page_size=page_size, query=query)
