from enum import StrEnum


class Role(StrEnum):
    super_admin = "super_admin"
    recruiter = "recruiter"
    hiring_manager = "hiring_manager"
    candidate = "candidate"


ROLE_PERMISSIONS: dict[Role, set[str]] = {
    Role.super_admin: {"*"},
    Role.recruiter: {
        "jobs:write",
        "jobs:read",
        "candidates:write",
        "candidates:read",
        "analytics:read",
        "notifications:read",
    },
    Role.hiring_manager: {
        "jobs:read",
        "candidates:read",
        "analytics:read",
        "notifications:read",
    },
    Role.candidate: {
        "profile:write",
        "jobs:read",
        "applications:write",
        "notifications:read",
    },
}


def has_permission(role: Role, permission: str) -> bool:
    permissions = ROLE_PERMISSIONS[role]
    return "*" in permissions or permission in permissions

