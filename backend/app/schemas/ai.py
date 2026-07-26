from pydantic import BaseModel


class AIStatus(BaseModel):
    provider: str
    model: str | None
    api_key_configured: bool
    status: str
    base_url: str | None = None


class AIConnectionTest(BaseModel):
    ok: bool
    provider: str
    model: str | None
    message: str
