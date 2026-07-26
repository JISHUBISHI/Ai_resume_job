from fastapi import APIRouter, Depends

from app.api.v1.deps import require_permission
from app.core.config import settings
from app.models.models import User
from app.schemas.ai import AIConnectionTest, AIStatus
from app.services.ai_screening import AIScreeningService

router = APIRouter()


@router.get("/status", response_model=AIStatus)
def ai_status(_: User = Depends(require_permission("analytics:read"))) -> AIStatus:
    provider = settings.ai_provider.lower()
    api_key_configured = bool(settings.groq_api_key) if provider == "groq" else bool(settings.openai_api_key)
    model = settings.groq_model if provider == "groq" else None
    status = "configured" if provider == "local" or api_key_configured else "missing_api_key"
    return AIStatus(
        provider=provider,
        model=model,
        api_key_configured=api_key_configured,
        status=status,
        base_url=settings.groq_base_url if provider == "groq" else None,
    )


@router.post("/test", response_model=AIConnectionTest)
def test_ai_connection(_: User = Depends(require_permission("analytics:read"))) -> AIConnectionTest:
    provider = settings.ai_provider.lower()
    if provider != "groq":
        return AIConnectionTest(
            ok=True,
            provider=provider,
            model=None,
            message="Local deterministic analysis is active; no external AI connection is required.",
        )
    return AIConnectionTest(**AIScreeningService().test_groq_connection())
