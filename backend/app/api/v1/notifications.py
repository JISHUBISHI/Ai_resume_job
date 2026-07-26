from fastapi import APIRouter, Depends

from app.api.v1.deps import CurrentUser, DbSession, require_permission
from app.models.models import User

router = APIRouter()


@router.get("")
def list_notifications(db: DbSession, user: CurrentUser, _: User = Depends(require_permission("notifications:read"))) -> list[dict]:
    cursor = db.notifications.find({"user_id": user.id}).sort("created_at", -1).limit(50)
    return [
        {
            "id": row["id"],
            "title": row["title"],
            "body": row["body"],
            "channel": row.get("channel", "in_app"),
            "read": row.get("read_at") is not None,
            "created_at": row["created_at"],
        }
        for row in cursor
    ]
