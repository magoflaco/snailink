
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from models import User, Device, Detection
from schemas import UserOut, UserUpdate
from services.auth_service import get_current_user

router = APIRouter(prefix="/users", tags=["users"])


@router.put("/me", response_model=UserOut)
async def update_profile(
    body: UserUpdate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):

    update_data = body.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(user, key, value)
    return UserOut.model_validate(user)


@router.get("/me/stats")
async def get_stats(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):

    device_count = await db.execute(
        select(func.count()).select_from(Device).where(Device.owner_id == user.id)
    )
    online_count = await db.execute(
        select(func.count()).select_from(Device).where(
            Device.owner_id == user.id, Device.is_online == True
        )
    )


    device_ids_result = await db.execute(
        select(Device.id).where(Device.owner_id == user.id)
    )
    device_ids = [row[0] for row in device_ids_result.fetchall()]

    total_detections = 0
    total_alerts = 0
    if device_ids:
        det_count = await db.execute(
            select(func.count()).select_from(Detection).where(
                Detection.device_id.in_(device_ids)
            )
        )
        alert_count = await db.execute(
            select(func.count()).select_from(Detection).where(
                Detection.device_id.in_(device_ids),
                Detection.is_alert == True
            )
        )
        total_detections = det_count.scalar() or 0
        total_alerts = alert_count.scalar() or 0

    return {
        "total_devices": device_count.scalar() or 0,
        "online_devices": online_count.scalar() or 0,
        "total_detections": total_detections,
        "total_alerts": total_alerts,
    }
