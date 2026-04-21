from datetime import datetime
from pydantic import Field
from typing import Optional
from beanie import Document, Link

class TypingContent(Document):
    title: str
    content: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    class Settings:
        name = "typing_content"