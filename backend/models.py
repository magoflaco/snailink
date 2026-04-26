
from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Float, Boolean, DateTime, Text, ForeignKey
)
from sqlalchemy.orm import relationship

from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, autoincrement=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    username = Column(String(50), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False, default="")
    display_name = Column(String(100), default="")
    avatar_url = Column(String(500), default="")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)


    devices = relationship("Device", back_populates="owner", lazy="selectin")


class Device(Base):
    __tablename__ = "devices"

    id = Column(Integer, primary_key=True, autoincrement=True)
    link_code = Column(String(20), unique=True, nullable=False, index=True)
    name = Column(String(100), default="Nodo Snailink")
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=True)


    wifi_ssid = Column(String(100), default="")
    mode = Column(String(20), default="capture")
    stream_ip = Column(String(45), default="")


    led_color = Column(String(7), default="#00FF00")
    led_brightness = Column(Integer, default=128)
    led_on_hour = Column(Integer, default=18)
    led_off_hour = Column(Integer, default=6)
    led_enabled = Column(Boolean, default=True)


    is_online = Column(Boolean, default=False)
    last_seen = Column(DateTime, nullable=True)
    firmware_version = Column(String(20), default="1.0.0")
    needs_reset = Column(Boolean, default=False)

    created_at = Column(DateTime, default=datetime.utcnow)


    owner = relationship("User", back_populates="devices")
    detections = relationship("Detection", back_populates="device", lazy="selectin")


class Detection(Base):
    __tablename__ = "detections"

    id = Column(Integer, primary_key=True, autoincrement=True)
    device_id = Column(Integer, ForeignKey("devices.id"), nullable=False, index=True)
    image_path = Column(String(500), nullable=False)
    result = Column(String(50), nullable=False)
    confidence = Column(Float, nullable=False)
    is_alert = Column(Boolean, default=False)
    metadata_json = Column(Text, default="{}")
    detected_at = Column(DateTime, default=datetime.utcnow)


    device = relationship("Device", back_populates="detections")


class OTPCode(Base):
    __tablename__ = "otp_codes"

    id = Column(Integer, primary_key=True, autoincrement=True)
    email = Column(String(255), nullable=False, index=True)
    code = Column(String(6), nullable=False)
    expires_at = Column(DateTime, nullable=False)
    used = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
