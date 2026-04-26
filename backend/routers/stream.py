
import asyncio
from datetime import datetime, timezone, timedelta

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from models import Device, User
from schemas import MessageResponse
from services.auth_service import get_current_user, decode_token

router = APIRouter(prefix="/stream", tags=["stream"])

TZ_EC = timezone(timedelta(hours=-5))


_latest_frames: dict[int, bytes] = {}


@router.post("/frame")
async def receive_frame(
    device_id: int,
    request: Request,
    db: AsyncSession = Depends(get_db),
):

    body = await request.body()
    if not body:
        raise HTTPException(status_code=400, detail="Frame vacío")


    result = await db.execute(select(Device).where(Device.id == device_id))
    device = result.scalar_one_or_none()
    if device is None:
        raise HTTPException(status_code=404, detail="Dispositivo no encontrado")

    device.last_seen = datetime.now(TZ_EC).replace(tzinfo=None)
    device.is_online = True


    _latest_frames[device_id] = body

    return {"ok": True}


@router.get("/{device_id}")
async def stream_device(
    device_id: int,
    token: str = None,
    db: AsyncSession = Depends(get_db),
):

    if not token:
        raise HTTPException(status_code=401, detail="Token requerido")

    payload = decode_token(token)
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="Token inválido")

    result = await db.execute(
        select(Device).where(Device.id == device_id, Device.owner_id == int(user_id))
    )
    device = result.scalar_one_or_none()
    if device is None:
        raise HTTPException(status_code=404, detail="Dispositivo no encontrado")

    async def generate():
        boundary = b"--frame\r\n"
        last_frame = None
        while True:
            frame = _latest_frames.get(device_id)
            if frame and frame is not last_frame:
                last_frame = frame
                yield (
                    boundary
                    + b"Content-Type: image/jpeg\r\n"
                    + f"Content-Length: {len(frame)}\r\n\r\n".encode()
                    + frame
                    + b"\r\n"
                )
            await asyncio.sleep(0.066)

    return StreamingResponse(
        generate(),
        media_type="multipart/x-mixed-replace; boundary=frame",
    )


@router.post("/{device_id}/mode")
async def set_device_mode(
    device_id: int,
    mode: str,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):

    if mode not in ("capture", "stream"):
        raise HTTPException(status_code=400, detail="Modo debe ser 'capture' o 'stream'")

    result = await db.execute(
        select(Device).where(Device.id == device_id, Device.owner_id == user.id)
    )
    device = result.scalar_one_or_none()
    if device is None:
        raise HTTPException(status_code=404, detail="Dispositivo no encontrado")

    device.mode = mode
    return MessageResponse(message=f"Modo cambiado a: {mode}")
