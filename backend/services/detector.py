
from pathlib import Path
from config import settings


_model = None


def _get_model():

    global _model
    if _model is None:
        from ultralytics import YOLO
        model_path = Path(settings.YOLO_MODEL_PATH)
        if not model_path.exists():
            raise FileNotFoundError(f"Modelo YOLO no encontrado: {model_path}")
        _model = YOLO(str(model_path))
        print(f"[YOLO] Modelo cargado: {model_path}")
    return _model


def detectar(imagen_path: str) -> dict:

    model = _get_model()
    results = model(imagen_path, verbose=False)
    probs = results[0].probs
    clase = results[0].names[probs.top1]
    conf = probs.top1conf.item()

    return {
        "clase": clase,
        "confianza": round(conf, 4),
        "alerta": clase == "caracol" and conf >= settings.YOLO_THRESHOLD,
    }
