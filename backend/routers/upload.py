
import json
import uuid
from datetime import datetime, timezone, timedelta
from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, UploadFile, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from models import Device, Detection, User
from schemas import DetectionOut, DetectionSummary, MessageResponse
from services.detector import detectar
from services.email_service import send_alert_email
from services.groq_service import verify_snail_with_groq
from services.auth_service import get_current_user
from config import settings

router = APIRouter(tags=["upload"])


TZ_EC = timezone(timedelta(hours=-5))

def now_ec():
    return datetime.now(TZ_EC).replace(tzinfo=None)


_last_groq_call: dict[int, datetime] = {}
_last_alert_email: dict[int, datetime] = {}


@router.post("/upload", response_model=DetectionOut)
async def upload_photo(
    file: UploadFile = File(...),
    metadata: str = Form("{}"),
    device_id: int = Form(...),
    db: AsyncSession = Depends(get_db),
):


    result = await db.execute(select(Device).where(Device.id == device_id))
    device = result.scalar_one_or_none()
    if device is None:
        raise HTTPException(status_code=404, detail="Dispositivo no encontrado")


    now = now_ec()
    device.last_seen = now
    device.is_online = True


    ext = Path(file.filename or "photo.jpg").suffix or ".jpg"
    filename = f"{device_id}_{now.strftime('%Y%m%d_%H%M%S')}_{uuid.uuid4().hex[:8]}{ext}"
    filepath = Path(settings.UPLOAD_DIR) / filename
    filepath.parent.mkdir(parents=True, exist_ok=True)

    content = await file.read()
    with open(filepath, "wb") as f:
        f.write(content)


    try:
        det_result = detectar(str(filepath))
    except Exception as e:
        det_result = {"clase": "error", "confianza": 0.0, "alerta": False}
        print(f"[YOLO] Error en detección: {e}")

    yolo_says_alert = det_result["alerta"]


    final_result = det_result["clase"]
    final_is_alert = False

    if yolo_says_alert:

        prev_result = await db.execute(
            select(Detection)
            .where(Detection.device_id == device_id)
            .order_by(Detection.detected_at.desc())
            .limit(1)
        )
        prev = prev_result.scalar_one_or_none()


        prev_was_yolo_alert = prev is not None and prev.result in ["posible_caracol", "caracol"]
        is_transition = not prev_was_yolo_alert


        last_email_time = _last_alert_email.get(device_id)
        email_cooldown = timedelta(minutes=settings.ALERT_EMAIL_COOLDOWN_MIN)
        email_allowed = (last_email_time is None or (now - last_email_time) > email_cooldown)

        last_groq = _last_groq_call.get(device_id)
        groq_cooldown = timedelta(minutes=settings.GROQ_VERIFY_COOLDOWN_MIN)
        groq_allowed = (last_groq is None or (now - last_groq) > groq_cooldown)


        should_trigger = is_transition or groq_allowed

        if should_trigger:
            if groq_allowed and settings.GROQ_API_KEY:

                _last_groq_call[device_id] = now
                print(f"[GROQ] Verificando imagen {filename} con LLM...")
                groq_result = await verify_snail_with_groq(str(filepath))

                if groq_result["confirmed"]:

                    final_result = "caracol"
                    final_is_alert = True
                    print(f"[GROQ] ✅ Caracol CONFIRMADO (confianza: {groq_result['confidence']})")


                    if email_allowed and device.owner_id:
                        owner_res = await db.execute(select(User).where(User.id == device.owner_id))
                        owner = owner_res.scalar_one_or_none()
                        if owner:
                            send_alert_email(owner.email, device.name, det_result["confianza"])
                            _last_alert_email[device_id] = now
                            print(f"[ALERT] 📧 Email enviado a {owner.email}")
                else:

                    final_result = "no_caracol"
                    final_is_alert = False
                    print(f"[GROQ] ❌ Caracol NO confirmado")
            else:

                final_result = "posible_caracol"
                final_is_alert = False
                print(f"[YOLO] ⚠️ Posible caracol (Groq en cooldown/sin key)")
        else:

            final_result = "posible_caracol"
            final_is_alert = False
            print(f"[YOLO] ⚠️ Posible caracol continuo (Groq en cooldown de 15m)")
    else:
        final_result = det_result["clase"]
        final_is_alert = False


    detection = Detection(
        device_id=device_id,
        image_path=filename,
        result=final_result,
        confidence=det_result["confianza"],
        is_alert=final_is_alert,
        metadata_json=metadata,
        detected_at=now,
    )
    db.add(detection)
    await db.flush()
    await db.refresh(detection)

    return DetectionOut.model_validate(detection)


@router.get("/detections/{device_id}", response_model=list[DetectionOut])
async def get_detections(
    device_id: int,
    limit: int = 50,
    offset: int = 0,
    alerts_only: bool = False,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):


    dev_result = await db.execute(
        select(Device).where(Device.id == device_id, Device.owner_id == user.id)
    )
    if dev_result.scalar_one_or_none() is None:
        raise HTTPException(status_code=404, detail="Dispositivo no encontrado")

    query = select(Detection).where(Detection.device_id == device_id)
    if alerts_only:
        query = query.where(Detection.is_alert == True)
    query = query.order_by(Detection.detected_at.desc()).limit(limit).offset(offset)

    result = await db.execute(query)
    detections = result.scalars().all()
    return [DetectionOut.model_validate(d) for d in detections]


@router.get("/detections/{device_id}/summary", response_model=DetectionSummary)
async def get_detection_summary(
    device_id: int,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):

    dev_result = await db.execute(
        select(Device).where(Device.id == device_id, Device.owner_id == user.id)
    )
    if dev_result.scalar_one_or_none() is None:
        raise HTTPException(status_code=404, detail="Dispositivo no encontrado")

    total = await db.execute(
        select(func.count()).select_from(Detection).where(Detection.device_id == device_id)
    )
    alerts = await db.execute(
        select(func.count()).select_from(Detection).where(
            Detection.device_id == device_id, Detection.is_alert == True
        )
    )
    latest = await db.execute(
        select(Detection)
        .where(Detection.device_id == device_id)
        .order_by(Detection.detected_at.desc())
        .limit(1)
    )

    last_det = latest.scalar_one_or_none()
    return DetectionSummary(
        total_detections=total.scalar() or 0,
        total_alerts=alerts.scalar() or 0,
        last_detection=DetectionOut.model_validate(last_det) if last_det else None,
    )


@router.get("/photos/{filename}")
async def serve_photo(filename: str):

    filepath = Path(settings.UPLOAD_DIR) / filename
    if not filepath.exists():
        raise HTTPException(status_code=404, detail="Foto no encontrada")
    return FileResponse(filepath, media_type="image/jpeg")
