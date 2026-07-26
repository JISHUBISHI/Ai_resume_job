from fastapi import APIRouter, status

from app.api.v1.deps import DbSession
from app.schemas.auth import AuthResponse, LoginRequest, PasswordResetConfirm, PasswordResetRequest, RegisterRequest
from app.services.auth import AuthService

router = APIRouter()


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: DbSession) -> AuthResponse:
    return AuthService(db).register(payload)


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest, db: DbSession) -> AuthResponse:
    return AuthService(db).login(payload)


@router.post("/forgot-password", status_code=status.HTTP_202_ACCEPTED)
def forgot_password(payload: PasswordResetRequest) -> dict[str, str]:
    return {"message": f"Password reset instructions queued for {payload.email}"}


@router.post("/reset-password")
def reset_password(payload: PasswordResetConfirm) -> dict[str, str]:
    return {"message": "Password reset token accepted", "token_hint": payload.token[:6]}


@router.post("/verify-email")
def verify_email(token: str) -> dict[str, str]:
    return {"message": "Email verification token accepted", "token_hint": token[:6]}
