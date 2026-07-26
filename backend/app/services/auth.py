from typing import Any
from datetime import timedelta

from fastapi import HTTPException, status
from pymongo.database import Database

from app.core.config import settings
from app.core.security import create_token, hash_password, verify_password
from app.repositories.users import UserRepository
from app.schemas.auth import AuthResponse, LoginRequest, RegisterRequest, TokenPair


class AuthService:
    def __init__(self, db: Database[dict[str, Any]]):
        self.db = db
        self.users = UserRepository(db)

    def register(self, payload: RegisterRequest) -> AuthResponse:
        if self.users.get_by_email(payload.email):
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email is already registered")
        user = self.users.create(
            email=payload.email,
            full_name=payload.full_name,
            password_hash=hash_password(payload.password),
            role=payload.role.value,
            company_name=payload.company_name,
        )
        # self.db.commit() is not needed for MongoDB
        return AuthResponse(user=user, tokens=self._tokens(user.id, user.role.value))

    def login(self, payload: LoginRequest) -> AuthResponse:
        user = self.users.get_by_email(payload.email)
        if not user or not verify_password(payload.password, user.password_hash):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
        if not user.is_active:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="User is disabled")
        return AuthResponse(user=user, tokens=self._tokens(user.id, user.role.value))

    def _tokens(self, user_id: str, role: str) -> TokenPair:
        return TokenPair(
            access_token=create_token(
                user_id,
                role,
                timedelta(minutes=settings.access_token_expire_minutes),
                "access",
            ),
            refresh_token=create_token(
                user_id,
                role,
                timedelta(days=settings.refresh_token_expire_days),
                "refresh",
            ),
        )

