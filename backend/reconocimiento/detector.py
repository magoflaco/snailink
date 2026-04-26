from ultralytics import YOLO
import sys
from pathlib import Path


MODEL_PATH  = "runs/classify/caracol_v1/weights/best.pt"
THRESHOLD   = 0.75


model = YOLO(MODEL_PATH)

def detectar(imagen_path: str) -> dict:
    results = model(imagen_path, verbose=False)
    probs   = results[0].probs
    clase   = results[0].names[probs.top1]
    conf    = probs.top1conf.item()

    return {
        "clase":     clase,
        "confianza": conf,
        "alerta":    clase == "caracol" and conf >= THRESHOLD
    }

if __name__ == "__main__":
    path = sys.argv[1] if len(sys.argv) > 1 else input("Ruta de imagen: ")
    r = detectar(path)

    estado = "🐌 CARACOL DETECTADO" if r["alerta"] else "✅ Sin caracol"
    print(f"{estado}  |  Clase: {r['clase']}  |  Confianza: {r['confianza']:.1%}")