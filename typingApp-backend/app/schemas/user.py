from pydantic import BaseModel, EmailStr

class UserRegister(BaseModel):
    title:str
    name: str
    email: EmailStr
    password: str
    mobile: str