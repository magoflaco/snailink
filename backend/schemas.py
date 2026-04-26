
from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


class RegisterRequest(BaseModel):
    email: EmailStr
    username: str
    password: str


class LoginRequest(BaseModel):
    login: str
    password: str


class OTPRequest(BaseModel):
    email: EmailStr


class OTPVerify(BaseModel):
    email: EmailStr
    code: str


class ResetPasswordRequest(BaseModel):
    email: EmailStr
    code: str
    new_password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserOut"


class UserOut(BaseModel):
    id: int
    email: str
    username: str
    display_name: str
    avatar_url: str
    created_at: datetime

    model_config = {"from_attributes": True}


class UserUpdate(BaseModel):
    display_name: Optional[str] = None
    avatar_url: Optional[str] = None


class DeviceLink(BaseModel):
    link_code: str


class DeviceOut(BaseModel):
    id: int
    link_code: str
    name: str
    latitude: Optional[float]
    longitude: Optional[float]
    mode: str
    stream_ip: str
    led_color: str
    led_brightness: int
    led_on_hour: int
    led_off_hour: int
    led_enabled: bool
    is_online: bool
    last_seen: Optional[datetime]
    firmware_version: str
    created_at: datetime

    model_config = {"from_attributes": True}


class DeviceUpdate(BaseModel):
    name: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    mode: Optional[str] = None
    led_color: Optional[str] = None
    led_brightness: Optional[int] = None
    led_on_hour: Optional[int] = None
    led_off_hour: Optional[int] = None
    led_enabled: Optional[bool] = None
    wifi_ssid: Optional[str] = None


class DeviceConfig(BaseModel):

    mode: str
    led_color: str
    led_brightness: int
    led_on_hour: int
    led_off_hour: int
    led_enabled: bool
    capture_interval: int = 5
    needs_reset: bool = False


class DetectionOut(BaseModel):
    id: int
    device_id: int
    image_path: str
    result: str
    confidence: float
    is_alert: bool
    metadata_json: str
    detected_at: datetime

    model_config = {"from_attributes": True}


class DetectionSummary(BaseModel):
    total_detections: int
    total_alerts: int
    last_detection: Optional[DetectionOut]


class MessageResponse(BaseModel):
    message: str
    success: bool = True
