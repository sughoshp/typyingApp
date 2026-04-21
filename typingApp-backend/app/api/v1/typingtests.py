from beanie import PydanticObjectId
from fastapi import APIRouter, Depends, HTTPException
from app.models.users import User
from app.models.test_results import TestResult, MistakeEntry
from app.models.typingContent import TypingContent
from app.api.v1.dependencies import get_current_user
from pydantic import BaseModel, Field
from typing import List, Optional
from app.core.limiter import limiter
from fastapi import Request


router = APIRouter()

# 1. This schema defines exactly what the JSON from React should look like
class TestSubmission(BaseModel):
    # Use Field aliases so it accepts either "content" or "content_id"
    content_id: str = Field(..., alias="content") 
    wpm_net: float
    wpm_gross: float
    accuracy: float
    mistakes: int
    backspaces: int
    duration_seconds: int
    typed_text: str
    mistake_log: List[MistakeEntry] = []

    class Config:
        populate_by_name = True # Allows using "content_id" in Python and "content" in JSON

@router.post("/submit")
@limiter.limit("2/minute")
async def submit_test(
    request: Request,
    data: TestSubmission, 
    current_user: User = Depends(get_current_user)
):
    # Convert string ID to MongoDB ObjectId safely
    try:
        obj_id = PydanticObjectId(data.content_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid Content ID format")

    target_content = await TypingContent.get(obj_id)
    if not target_content:
        raise HTTPException(status_code=404, detail="Typing passage not found")

    # 2. Create the Beanie Document
    result = TestResult(
        user=current_user,
        content=target_content, 
        typed_text=data.typed_text,
        wpm_net=data.wpm_net,
        wpm_gross=data.wpm_gross,
        accuracy=data.accuracy,
        mistakes=data.mistakes,
        backspaces=data.backspaces,
        duration_seconds=data.duration_seconds,
        mistake_log=data.mistake_log
    )
    try:
        await result.insert()
        return {
            "status": "SUCCESS",
            "message": "RECORD_PERMANENTLY_STORED", 
            "result_id": str(result.id)
        }
    except Exception as e:
        print(f"DATABASE_UPLINK_ERROR: {str(e)}")
        raise HTTPException(status_code=500, detail="COULD_NOT_WRITE_TO_DB")