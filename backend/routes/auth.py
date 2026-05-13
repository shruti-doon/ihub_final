from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import uuid
import datetime

router = APIRouter()

class SendOTPRequest(BaseModel):
    phone: str
    countryCode: str = "IN"

class VerifyOTPRequest(BaseModel):
    phone: str
    otp: str

@router.post("/send-otp")
async def send_otp(req: SendOTPRequest):
    # In production, integrate Twilio/MSG91 here
    # For now, simulate sending OTP
    if len(req.phone) < 10:
        raise HTTPException(status_code=400, detail="Invalid phone number")
    return {"success": True, "message": "OTP sent successfully"}

@router.post("/verify-otp")
async def verify_otp(req: VerifyOTPRequest):
    # In production, verify OTP against stored hash
    # For now, any 6-digit OTP works
    if len(req.otp) != 6 or not req.otp.isdigit():
        raise HTTPException(status_code=400, detail="Invalid OTP format")
    
    # Mock user creation/retrieval
    user_id = str(uuid.uuid4())
    token = f"mock_jwt_token_{user_id}"
    
    return {
        "token": token,
        "user": {
            "userId": user_id,
            "phone": req.phone,
            "name": "Sarah Connor", # Mock name
            "createdAt": datetime.datetime.now().isoformat()
        }
    }
