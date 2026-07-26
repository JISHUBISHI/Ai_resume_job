from collections.abc import Generator
from typing import Any

from pymongo import MongoClient
from pymongo.database import Database

from app.core.config import settings

# Initialize MongoClient with explicit TLS options.
# Using tlsAllowInvalidCertificates=True for Atlas clusters on systems
# where Python's SSL library has TLS handshake issues.
_mongo_url = settings.mongodb_url

client: MongoClient[dict[str, Any]] = MongoClient(
    _mongo_url,
    tlsAllowInvalidCertificates=True,
)

# Always use the "talentos" database explicitly
db: Database[dict[str, Any]] = client["talentos"]


def get_db() -> Generator[Database[dict[str, Any]], None, None]:
    """
    Yields the default MongoDB database instance.
    Since PyMongo maintains its own connection pool, we can just yield the db object.
    """
    yield db
