
from datetime import datetime, timezone, timedelta

TZ_EC = timezone(timedelta(hours=-5))
def now_ec():
    return datetime.now(TZ_EC).replace(tzinfo=None)

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from models import User, Device
from schemas import DeviceLink, DeviceOut, DeviceUpdate, DeviceConfig, MessageResponse
from services.auth_service import get_current_user

router = APIRouter(prefix="/devices", tags=["devices"])


@router.post("/register", response_model=DeviceOut)
async def register_device(
    link_code: str,
    latitude: float = 0.0,
    longitude: float = 0.0,
    name: str = "Nodo Snailink",
    db: AsyncSession = Depends(get_db),
):


    result = await db.execute(select(Device).where(Device.link_code == link_code))
    existing = result.scalar_one_or_none()
    if existing:

        existing.last_seen = datetime.utcnow()
        existing.is_online = True
        existing.latitude = latitude
        existing.longitude = longitude
        existing.needs_reset = False
        return DeviceOut.model_validate(existing)

    device = Device(
        link_code=link_code,
        name=name,
        latitude=latitude,
        longitude=longitude,
    )
    db.add(device)
    await db.flush()
    await db.refresh(device)
    return DeviceOut.model_validate(device)


@router.post("/link", response_model=DeviceOut)
async def link_device(
    body: DeviceLink,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):

    result = await db.execute(
        select(Device).where(Device.link_code == body.link_code)
    )
    device = result.scalar_one_or_none()

    if device is None:
        raise HTTPException(status_code=404, detail="Dispositivo no encontrado con ese código")

    if device.owner_id is not None and device.owner_id != user.id:
        raise HTTPException(status_code=400, detail="Este dispositivo ya está vinculado a otro usuario")

    device.owner_id = user.id
    return DeviceOut.model_validate(device)


@router.get("", response_model=list[DeviceOut])
async def list_devices(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):

    result = await db.execute(
        select(Device).where(Device.owner_id == user.id)
    )
    devices = result.scalars().all()
    return [DeviceOut.model_validate(d) for d in devices]


@router.get("/{device_id}", response_model=DeviceOut)
async def get_device(
    device_id: int,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):

    result = await db.execute(
        select(Device).where(Device.id == device_id, Device.owner_id == user.id)
    )
    device = result.scalar_one_or_none()
    if device is None:
        raise HTTPException(status_code=404, detail="Dispositivo no encontrado")
    return DeviceOut.model_validate(device)


@router.put("/{device_id}", response_model=DeviceOut)
async def update_device(
    device_id: int,
    body: DeviceUpdate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):

    result = await db.execute(
        select(Device).where(Device.id == device_id, Device.owner_id == user.id)
    )
    device = result.scalar_one_or_none()
    if device is None:
        raise HTTPException(status_code=404, detail="Dispositivo no encontrado")

    update_data = body.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(device, key, value)

    return DeviceOut.model_validate(device)


@router.delete("/{device_id}/unlink", response_model=MessageResponse)
async def unlink_device(
    device_id: int,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):

    result = await db.execute(
        select(Device).where(Device.id == device_id, Device.owner_id == user.id)
    )
    device = result.scalar_one_or_none()
    if device is None:
        raise HTTPException(status_code=404, detail="Dispositivo no encontrado")

    device.owner_id = None
    return MessageResponse(message="Dispositivo desvinculado")


@router.post("/{device_id}/reset", response_model=MessageResponse)
async def reset_device(
    device_id: int,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):

    result = await db.execute(
        select(Device).where(Device.id == device_id, Device.owner_id == user.id)
    )
    device = result.scalar_one_or_none()
    if device is None:
        raise HTTPException(status_code=404, detail="Dispositivo no encontrado")

    device.owner_id = None
    device.needs_reset = True
    return MessageResponse(message="Señal de reinicio enviada al nodo")


@router.get("/{device_id}/config", response_model=DeviceConfig)
async def get_device_config(
    device_id: int,
    db: AsyncSession = Depends(get_db),
):

    result = await db.execute(select(Device).where(Device.id == device_id))
    device = result.scalar_one_or_none()
    if device is None:
        raise HTTPException(status_code=404, detail="Dispositivo no encontrado")

    device.last_seen = now_ec()
    device.is_online = True

    capture_interval = 60 if device.mode == "stream" else 5

    return DeviceConfig(
        mode=device.mode,
        led_color=device.led_color,
        led_brightness=device.led_brightness,
        led_on_hour=device.led_on_hour,
        led_off_hour=device.led_off_hour,
        led_enabled=device.led_enabled,
        capture_interval=capture_interval,
        needs_reset=device.needs_reset,
    )
