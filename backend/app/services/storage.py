from uuid import uuid4
import gridfs

from fastapi import UploadFile
from pymongo import MongoClient

from app.core.config import settings

from app.db.session import db

fs = gridfs.GridFS(db)

class StorageService:
    def __init__(self) -> None:
        pass

    async def save_upload(self, file: UploadFile, content: bytes) -> str:
        # Save to MongoDB GridFS instead of local disk for long term memory
        file_id = fs.put(content, filename=file.filename or "resume.pdf", content_type=file.content_type)
        return str(file_id)
