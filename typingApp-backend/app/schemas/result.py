from pydantic import BaseModel

class ResultCreate(BaseModel):
    wpm: int
    accuracy: float
    characters: int
    errors: int
    test_type: str