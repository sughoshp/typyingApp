from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field
from beanie import Document, Link, Indexed
from typing import Annotated

# Important: Import your other models
from .users import User
from .typingContent import TypingContent # Ensure this path is correct

class MistakeEntry(BaseModel):
    index: int
    expected: str
    actual: str

class TestResult(Document):
    user: Annotated[Link[User], Indexed()]
    # Change these to Optional so old records don't crash the API
    content: Optional[Link[TypingContent]] = None 
    typed_text: Optional[str] = None
    
    wpm_net: float
    wpm_gross: float
    accuracy: float
    mistakes: int
    backspaces: int
    duration_seconds: int
    mistake_log: List[MistakeEntry] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "test_results"