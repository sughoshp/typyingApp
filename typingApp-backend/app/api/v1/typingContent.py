from fastapi import APIRouter, Depends, HTTPException
from typing import List
from beanie import PydanticObjectId
from app.api.v1.dependencies import RoleChecker
from app.schemas.TypingContent import TypingContentCreate, TypingContentResponse
from app.models.typingContent import TypingContent  # Assuming your original model is in models.py
from app.models.users import UserRole

router = APIRouter(tags=["Typing Content"])

@router.post("/", response_model=TypingContentResponse, dependencies=[Depends(RoleChecker([UserRole.ADMIN]))])
async def create_content(data: TypingContentCreate):
    # Map the Pydantic schema to the Beanie Document
    new_content = TypingContent(
        title=data.title,
        content=data.content
    )
    # Beanie handles the async save to MongoDB
    await new_content.insert()
    return new_content

@router.get("/", response_model=List[TypingContentResponse])
async def get_all_content():
    # Fetch all documents from the collection
    contents = await TypingContent.find_all().to_list()
    return contents

@router.get("/{content_id}", response_model=TypingContentResponse)
async def get_content_by_id(content_id: PydanticObjectId):
    content = await TypingContent.get(content_id)
    if not content:
        raise HTTPException(status_code=404, detail="Content not found")
    return content

@router.delete("/{content_id}", status_code=200,dependencies=[Depends(RoleChecker([UserRole.ADMIN]))])
async def delete_content(content_id: PydanticObjectId):
    content = await TypingContent.get(content_id)
    
    if not content:
        raise HTTPException(status_code=404, detail="Content not found")
    
    await content.delete()
    
    return {"message": "Content deleted successfully"}