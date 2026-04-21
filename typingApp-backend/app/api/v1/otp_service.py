import random
from app.models.otpmodel import OTP
from app.models.users import User
from datetime import datetime
from app.models.users import User
import httpx
from app.core.config import settings
from datetime import datetime, timedelta, timezone
from fastapi import HTTPException


# Needs integration with actual SMS provider MSG91
async def send_sms_via_msg91(mobile: str, otp: str):
    url = "https://control.msg91.com/api/v5/flow/"

    payload = {
        "flow_id": settings.MSG91_FLOW_ID,
        "sender": settings.SENDERID,  # your sender ID
        "mobiles": f"91{mobile}",
        "otp": otp
    }

    headers = {
        "authkey": settings.MSG91_AUTH_KEY,
        "Content-Type": "application/json"
    }

    async with httpx.AsyncClient() as client:
        response = await client.post(url, json=payload, headers=headers)

    if response.status_code != 200:
        print("MSG91 Error:", response.text)
        raise Exception("Failed to send OTP")


async def verify_otp_service(mobile: str, otp: str):
    # 1. Find user
    clean_mobile = mobile.strip()[-10:]
    target_mobile = f"91{clean_mobile}" # This matches the anchor above

    user = await User.find_one(User.mobile == target_mobile)

    if not user:
        return False, "User not found", None

    # if not user.is_mobile_verified:
    #     return False, "Mobile not verified", None

    # 2. Get latest OTP
    otp_entry = await OTP.find(
        OTP.user_id == str(user.id),
        OTP.is_verified == False
    ).sort("-created_at").first_or_none()

    if not otp_entry:
        return False, "No OTP found", None

    # 3. Check expiry
    if otp_entry.expires_at < datetime.utcnow():
        return False, "OTP expired", None

    # 4. Check attempts
    if otp_entry.attempts >= 3:
        return False, "Too many attempts. Request new OTP", None

    # 5. Validate OTP
    if otp_entry.otp != otp:
        otp_entry.attempts += 1
        await otp_entry.save()
        return False, "Invalid OTP", None

    # 6. Mark verified
    otp_entry.is_verified = True
    await otp_entry.save()

    # 7. Return user
    return True, "OTP verified", user

# 🔹 Generate OTP
def generate_otp() -> str:
    return str(random.randint(100000, 999999))  # 6-digit OTP


# 🔹 Create + store OTP
async def create_and_send_otp(mobile: str):
    # 1. Find user first
    user = await User.find_one(User.mobile == mobile)
    if not user:
        raise Exception("User not found")
    recent_otp = await OTP.find(
    OTP.user_id == str(user.id),
    OTP.created_at >= datetime.utcnow() - timedelta(seconds=30)
    ).first_or_none()

    if recent_otp:
        raise Exception("OTP already sent. Try again in 30 seconds")
    # 1. Find user
    user = await User.find_one(User.mobile == mobile)

    if not user:
        raise Exception("User not found")

    # if not user.is_mobile_verified:
    #     raise Exception("Mobile number not verified")

    # 2. Generate OTP
    otp_code = generate_otp()

    now = datetime.utcnow()
    expires_at = now + timedelta(minutes=2)

    # 3. Store OTP
    otp_entry = OTP(
        user_id=str(user.id),
        otp=otp_code,
        created_at=now,
        expires_at=expires_at,
    )

    await otp_entry.insert()

    # 4. (TEMP) Print instead of sending SMS
    print(f"[OTP DEBUG] Mobile: {mobile}, OTP: {otp_code}")

    return True

import httpx # Make sure to pip install httpx

async def create_and_send_otp_dir(mobile: str):

    # user = await User.find_one(User.mobile == mobile)
    # if not user:
    #     raise Exception("User not found")

    # 1. Generate & Store OTP
    otp_code = generate_otp()
    now = datetime.utcnow()
    expires_at = now + timedelta(minutes=2)

    otp_entry = OTP(
        user_id=str("user.id"),
        otp=otp_code,
        created_at=now,
        expires_at=expires_at,
    )
    await otp_entry.insert()

    # 2. SEND TO MSG91
    # Note: Use international format without '+' for MSG91 (e.g., 919876543210)
    msg91_url = "https://control.msg91.com/api/v5/otp"
    
    params = {
        "template_id": settings.DTL_TEMPLATE_ID,
        "mobile": mobile,
        "authkey": settings.MSG91_AUTH_KEY,
        "otp": otp_code,
        "extra_param": '{"COMPANY_NAME": "myTypingWala"}' # If your template uses variables
    }

    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(msg91_url, params=params)
            response_data = response.json()
            
            if response_data.get("type") != "success":
                print(f"[MSG91 ERROR]: {response_data}")
                # You might want to log this or raise a custom error
    except Exception as e:
        print(f"[SMS SYSTEM FAILURE]: {e}")
        # Don't let an SMS failure crash the whole flow, but log it properly

    return True

import httpx
import json

async def send_msg91_flow(target_mobile: str, user: User):
    otp_code = generate_otp()
    url = "https://control.msg91.com/api/v5/flow"
    
    # 1. Create the database record first
    # This ensures that if someone enters the OTP fast, the record is already there
    new_otp = OTP(
        user_id=str(user.id),
        otp=otp_code,
        # Use timezone-aware UTC to prevent "Expired" bugs
        expires_at=datetime.now(timezone.utc) + timedelta(minutes=5)
    )
    await new_otp.insert()

    # 2. Prepare MSG91 Payload
    payload = {
        "template_id": settings.DTL_TEMPLATE_ID,
        "short_url": "0",
        "recipients": [
            {
                "mobiles": target_mobile,
                "otp": otp_code, 
            }
        ]
    }

    headers = {
        "accept": "application/json",
        "authkey": settings.MSG91_AUTH_KEY,
        "content-type": "application/json"
    }

    # 3. Send the actual SMS
    async with httpx.AsyncClient() as client:
        try:
            response = await client.post(url, json=payload, headers=headers)
            response.raise_for_status() # Raise error if MSG91 is down
            result = response.json()
            print(f"[MSG91 SUCCESS]: {result}")
            return result
        except Exception as e:
            print(f"[MSG91 FAILURE]: {str(e)}")
            # Even if SMS fails, the OTP is in our DB for 5 mins
            return {"error": "SMS gateway failure"}