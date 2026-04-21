from datetime import datetime
from typing import Annotated
from beanie import Document, Indexed
from pydantic import EmailStr, Field, constr
from enum import Enum

class UserRole(str, Enum):
    USER = "user"
    ADMIN = "admin"

class TitleEnum(str, Enum):
    MR = "Mr"
    MS = "Ms"
    MISS = "Miss"
    Mrs = "Mrs"

class User(Document):
    title: TitleEnum
    name: str
    role: UserRole = UserRole.USER
    email: Annotated[EmailStr, Indexed(unique=True)]
    mobile: Annotated[str, Indexed(unique=True)]

    password: str  # required for all users

    is_mobile_verified: bool = False
    is_activated: bool = True

    created_at: datetime = Field(default_factory=datetime.utcnow)

    best_wpm: float = 0.0
    avg_accuracy: float = 0.0

    class Settings:
        name = "users"