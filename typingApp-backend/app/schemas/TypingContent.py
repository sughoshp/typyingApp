from pydantic import BaseModel, Field, ConfigDict
from typing import List
from beanie import PydanticObjectId
from datetime import datetime

# What the user sends when creating content
class TypingContentCreate(BaseModel):
    title: str
    content: str

# What the user receives (includes the ID and timestamp)
class TypingContentResponse(BaseModel):
    id: PydanticObjectId = Field(alias="_id")
    title: str
    content: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True, populate_by_name=True)