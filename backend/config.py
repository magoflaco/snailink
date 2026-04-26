
from pydantic_settings import BaseSettings
from pathlib import Path


class Settings(BaseSettings):

    SECRET_KEY: str = "change-me"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 10080


    DATABASE_URL: str = "sqlite+aiosqlite:///./snailink.db"


    YOLO_MODEL_PATH: str = "reconocimiento/runs/classify/caracol_v1/weights/best.pt"
    YOLO_THRESHOLD: float = 0.75


    UPLOAD_DIR: str = "./uploads"


    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "meta-llama/llama-4-scout-17b-16e-instruct"


    ALERT_EMAIL_COOLDOWN_MIN: int = 5
    GROQ_VERIFY_COOLDOWN_MIN: int = 15


    RESEND_API_KEY: str = ""
    OTP_EXPIRY_MINUTES: int = 10
    FROM_EMAIL: str = "Snailink <noreply@wiccagirl.online>"


    FRONTEND_URL: str = "https://snailink.tech/"


    HOST: str = "0.0.0.0"
    PORT: int = 8000

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


settings = Settings()


Path(settings.UPLOAD_DIR).mkdir(parents=True, exist_ok=True)
