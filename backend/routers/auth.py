
import secrets
from datetime import datetime, timedelta

import bcrypt
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, or_
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from models import User, OTPCode
from schemas import (
    RegisterRequest, LoginRequest, OTPRequest, OTPVerify,
    ResetPasswordRequest, TokenResponse, UserOut, MessageResponse,
)
from services.auth_service import create_access_token, get_current_user
from services.email_service import send_otp_email
from config import settings

router = APIRouter(prefix="/auth", tags=["auth"])


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode("utf-8"), hashed.encode("utf-8"))


@router.post("/register", response_model=MessageResponse)
async def register(body: RegisterRequest, db: AsyncSession = Depends(get_db)):


    if len(body.username) < 3:
        raise HTTPException(status_code=400, detail="El nombre de usuario debe tener al menos 3 caracteres")
    if len(body.password) < 6:
        raise HTTPException(status_code=400, detail="La contraseña debe tener al menos 6 caracteres")


    existing = await db.execute(select(User).where(User.email == body.email))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Este email ya está registrado")


    existing_user = await db.execute(select(User).where(User.username == body.username))
    if existing_user.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Este nombre de usuario ya está en uso")


    user = User(
        email=body.email,
        username=body.username,
        password_hash=hash_password(body.password),
        display_name=body.username,
        is_active=False,
    )
    db.add(user)
    await db.flush()


    code = "".join([str(secrets.randbelow(10)) for _ in range(6)])
    expires_at = datetime.utcnow() + timedelta(minutes=settings.OTP_EXPIRY_MINUTES)
    otp = OTPCode(email=body.email, code=code, expires_at=expires_at)
    db.add(otp)
    await db.flush()

    sent = send_otp_email(body.email, code)
    if not sent:
        raise HTTPException(status_code=500, detail="Error enviando el email de verificación")

    return MessageResponse(message="Cuenta creada. Revisa tu email para verificar tu cuenta.")


@router.post("/verify-email", response_model=TokenResponse)
async def verify_email(body: OTPVerify, db: AsyncSession = Depends(get_db)):

    result = await db.execute(
        select(OTPCode)
        .where(
            OTPCode.email == body.email,
            OTPCode.code == body.code,
            OTPCode.used == False,
            OTPCode.expires_at > datetime.utcnow(),
        )
        .order_by(OTPCode.created_at.desc())
        .limit(1)
    )
    otp = result.scalar_one_or_none()

    if otp is None:
        raise HTTPException(status_code=400, detail="Código inválido o expirado")

    otp.used = True


    user_result = await db.execute(select(User).where(User.email == body.email))
    user = user_result.scalar_one_or_none()

    if user is None:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    user.is_active = True
    await db.flush()
    await db.refresh(user)

    token = create_access_token({"sub": str(user.id), "email": user.email})

    return TokenResponse(
        access_token=token,
        user=UserOut.model_validate(user),
    )


@router.post("/login", response_model=TokenResponse)
async def login(body: LoginRequest, db: AsyncSession = Depends(get_db)):

    result = await db.execute(
        select(User).where(
            or_(User.email == body.login, User.username == body.login)
        )
    )
    user = result.scalar_one_or_none()

    if user is None:
        raise HTTPException(status_code=401, detail="Credenciales inválidas")

    if not verify_password(body.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Credenciales inválidas")

    if not user.is_active:
        raise HTTPException(status_code=403, detail="Tu cuenta aún no está verificada. Revisa tu email.")

    token = create_access_token({"sub": str(user.id), "email": user.email})

    return TokenResponse(
        access_token=token,
        user=UserOut.model_validate(user),
    )


@router.post("/request-reset", response_model=MessageResponse)
async def request_reset(body: OTPRequest, db: AsyncSession = Depends(get_db)):

    user_result = await db.execute(select(User).where(User.email == body.email))
    user = user_result.scalar_one_or_none()

    if not user:

        return MessageResponse(message="Si el email existe, recibirás un código de recuperación.")

    code = "".join([str(secrets.randbelow(10)) for _ in range(6)])
    expires_at = datetime.utcnow() + timedelta(minutes=settings.OTP_EXPIRY_MINUTES)
    otp = OTPCode(email=body.email, code=code, expires_at=expires_at)
    db.add(otp)
    await db.flush()

    send_otp_email(body.email, code)

    return MessageResponse(message="Si el email existe, recibirás un código de recuperación.")


@router.post("/reset-password", response_model=MessageResponse)
async def reset_password(body: ResetPasswordRequest, db: AsyncSession = Depends(get_db)):

    if len(body.new_password) < 6:
        raise HTTPException(status_code=400, detail="La contraseña debe tener al menos 6 caracteres")

    result = await db.execute(
        select(OTPCode)
        .where(
            OTPCode.email == body.email,
            OTPCode.code == body.code,
            OTPCode.used == False,
            OTPCode.expires_at > datetime.utcnow(),
        )
        .order_by(OTPCode.created_at.desc())
        .limit(1)
    )
    otp = result.scalar_one_or_none()

    if otp is None:
        raise HTTPException(status_code=400, detail="Código inválido o expirado")

    otp.used = True

    user_result = await db.execute(select(User).where(User.email == body.email))
    user = user_result.scalar_one_or_none()

    if user is None:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    user.password_hash = hash_password(body.new_password)
    await db.flush()

    return MessageResponse(message="Contraseña actualizada correctamente")


@router.get("/me", response_model=UserOut)
async def get_me(user: User = Depends(get_current_user)):

    return UserOut.model_validate(user)
