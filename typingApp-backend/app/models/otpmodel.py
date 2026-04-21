from datetime import datetime
from beanie import Document
from pydantic import Field

class OTP(Document):
    user_id: str
    otp: str

    created_at: datetime = Field(default_factory=datetime.utcnow)
    expires_at: datetime

    is_verified: bool = False
    attempts: int = 0

    class Settings:
        name = "otp_requests"