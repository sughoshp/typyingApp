from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, HTTPException, Depends, Request, Response, status
from jose import JWTError, jwt
from app.models.test_results import TestResult
from app.models.users import User
from app.core.config import settings
from pydantic import BaseModel, EmailStr
from passlib.context import CryptContext
from app.schemas.user import UserRegister
from app.api.v1.dependencies import get_current_user
from app.schemas.otpSchemas import SendOtpRequest, VerifyOtpRequest
from app.api.v1.otp_service import verify_otp_service, send_msg91_flow
from fastapi import Request
from app.core.limiter import limiter


router = APIRouter()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

class UserLogin(BaseModel):
    email: EmailStr
    password: str

# Helper to create the JWT
def create_access_token(data: dict):
    to_encode = data.copy()
    # USE THIS for both to avoid the 5.5 hour IST offset bug
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)

def create_refresh_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.REFRESH_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


from fastapi.security import OAuth2PasswordRequestForm

@router.get("/history")
async def get_test_history(current_user: User = Depends(get_current_user)):
    # Fetch results, sort by 'created_at' descending, and limit to 10
    history = await TestResult.find(
        TestResult.user.id == current_user.id
    ).sort("-created_at").limit(10).to_list()
    
    return history

from fastapi import Response

@router.post("/login")
async def login(response: Response, form_data: OAuth2PasswordRequestForm = Depends()):
    user = await User.find_one(User.email == form_data.username)
    
    if not user or not pwd_context.verify(form_data.password, user.password):
        raise HTTPException(status_code=400, detail="Invalid Email or Password")

    # Generate both tokens
    user_id_str = str(user.id)
    access_token = create_access_token(data={"sub": user_id_str})
    refresh_token = create_refresh_token(data={"sub": user_id_str})

    print(f"--- LOGIN ATTEMPT ---")
    print(f"Generated Refresh Token: {refresh_token[:15]}...")

    response.set_cookie(
    key="refresh_token",
    value=refresh_token,
    httponly=True,
    path="/",
    samesite="lax",
    secure=False,
    max_age=604800)

    return {
        "access_token": access_token,
        "refresh_token": refresh_token, # Send it in JSON instead of a cookie
        "token_type": "bearer",
    "user": {"name": user.name}
    }


@router.post("/register")
async def register(user_in: UserRegister):
    # 1. Normalize the mobile number (The "MSG91 Standard")
    # This ensures "08087...", "8087...", and "+918087..." all become "918087..."
    clean_mobile = user_in.mobile.strip()[-10:]
    standardized_mobile = f"91{clean_mobile}"

    # 2. Check if user already exists (Check BOTH Email and Standardized Mobile)
    existing_email = await User.find_one(User.email == user_in.email)
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email already exists."
        )
    
    existing_mobile = await User.find_one(User.mobile == standardized_mobile)
    if existing_mobile:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this mobile number already exists."
        )

    # 3. Hash the password
    hashed_password = pwd_context.hash(user_in.password)

    # 4. Create and Save to MongoDB
    new_user = User(
        title=user_in.title,
        name=user_in.name,
        email=user_in.email,
        mobile=standardized_mobile, # Save the 12-digit version!
        password=hashed_password
    )
    await new_user.insert()

    return {
        "message": "User created successfully", 
        "user": {
            "name": new_user.name, 
            "email": new_user.email,
            "mobile": new_user.mobile
        }
    }

@router.post("/refresh")
async def refresh_token(request: Request):

    print("--- REFRESH ATTEMPT ---")
    print(f"All Cookies received: {request.cookies}") 
    
    token = request.cookies.get("refresh_token")
    print(f"Target Cookie 'refresh_token': {token}")
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=401, detail="Refresh token missing")

    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid refresh token")
            
        # Create a fresh access token
        new_access_token = create_access_token(data={"sub": user_id})
        return {"access_token": new_access_token}
        
    except JWTError:
        raise HTTPException(status_code=401, detail="Refresh token expired or invalid")

@router.post("/logout")
async def logout(response: Response):
    response.set_cookie(
        key="refresh_token",
        value="",
        httponly=True,
        path="/",
        samesite="lax",
        secure=False,
        max_age=0,  # Forces immediate expiration
        expires=0
    )
    return {"message": "Logged out successfully"}


# OTP endpoints below
@router.post("/login/otp/send")
@limiter.limit("3/minute")
async def send_otp(request: Request,data: SendOtpRequest):
    # 1. Normalize the mobile number
    clean_mobile = data.mobile.strip()[-10:]
    target_mobile = f"91{clean_mobile}"

    # 2. Get the User from DB first
    user = await User.find_one(User.mobile == target_mobile)
    
    if not user:
        # If user doesn't exist, we can't link an OTP to them
        raise HTTPException(status_code=404, detail="User not found")

    # 3. Pass BOTH target_mobile and the user object
    await send_msg91_flow(target_mobile, user) 
    
    return {"message": "OTP sent"}


@router.post("/login/otp/verify")
async def verify_otp(data: VerifyOtpRequest, response: Response):
    success, message, user = await verify_otp_service(data.mobile, data.otp)

    if not success:
        raise HTTPException(status_code=400, detail=message)

    user_id_str = str(user.id)

    access_token = create_access_token({"sub": user_id_str})
    refresh_token = create_refresh_token({"sub": user_id_str})

    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        path="/",
        samesite="lax",
        secure=False,
        max_age=604800
    )

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": {"name": user.name}
    }