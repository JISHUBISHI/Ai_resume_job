from fastapi import APIRouter, Depends

from app.api.v1.deps import DbSession, require_permission
from app.models.models import User
from app.schemas.analytics import AnalyticsDashboard
from app.services.analytics import AnalyticsService

router = APIRouter()


@router.get("/dashboard", response_model=AnalyticsDashboard)
def dashboard(db: DbSession, _: User = Depends(require_permission("analytics:read"))) -> AnalyticsDashboard:
    return AnalyticsService(db).dashboard()
