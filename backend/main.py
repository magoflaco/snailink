

from contextlib import asynccontextmanager
import asyncio
from datetime import datetime, timezone, timedelta
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path

from config import settings
from database import init_db
from routers import auth, devices, upload, stream, users


@asynccontextmanager
async def lifespan(app: FastAPI):


    print("🐌 Snailink API — Iniciando...")
    await init_db()
    print("✅ Base de datos inicializada")


    try:
        from services.detector import _get_model
        _get_model()
    except Exception as e:
        print(f"⚠️  YOLO no cargado (se cargará al primer uso): {e}")

    print(f"🌐 CORS permitido: {settings.FRONTEND_URL}")
    print(f"🚀 Servidor listo en http://{settings.HOST}:{settings.PORT}")


    task = asyncio.create_task(check_offline_devices())

    yield


    task.cancel()
    print("🐌 Snailink API — Apagando...")


TZ_EC = timezone(timedelta(hours=-5))

async def check_offline_devices():

    from database import async_session
    from models import Device
    from sqlalchemy import select

    while True:
        await asyncio.sleep(60)
        try:
            async with async_session() as db:
                result = await db.execute(
                    select(Device).where(Device.is_online == True)
                )
                devices = result.scalars().all()
                now = datetime.now(TZ_EC).replace(tzinfo=None)
                for device in devices:
                    if device.last_seen and (now - device.last_seen).total_seconds() > 300:
                        device.is_online = False
                        print(f"[OFFLINE] Nodo {device.id} ({device.name}) marcado offline")
                await db.commit()
        except asyncio.CancelledError:
            break
        except Exception as e:
            print(f"[OFFLINE] Error en verificación: {e}")


app = FastAPI(
    title="Snailink API",
    description="API para el sistema de detección de Caracol Gigante Africano",
    version="1.0.0",
    lifespan=lifespan,
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL,
        "http://localhost:3000",
        "http://localhost:5500",
        "http://127.0.0.1:5500",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


uploads_path = Path(settings.UPLOAD_DIR)
uploads_path.mkdir(parents=True, exist_ok=True)
app.mount("/photos", StaticFiles(directory=str(uploads_path)), name="photos")


app.include_router(auth.router)
app.include_router(devices.router)
app.include_router(upload.router)
app.include_router(stream.router)
app.include_router(users.router)


@app.get("/")
async def root():
    return {
        "name": "Snailink API",
        "version": "1.0.0",
        "status": "online",
        "docs": "/docs",
    }


@app.get("/health")
async def health():
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=True,
    )
