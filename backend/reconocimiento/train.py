from ultralytics import YOLO


MODEL      = "yolov8s-cls.pt"
DATA_DIR   = "dataset"
EPOCHS     = 80
IMG_SIZE   = 224
BATCH      = 32
WORKERS    = 8
NAME       = "caracol_v1"


model = YOLO(MODEL)

model.train(
    data=DATA_DIR,
    epochs=EPOCHS,
    imgsz=IMG_SIZE,
    batch=BATCH,
    workers=WORKERS,
    device="cpu",
    name=NAME,

    flipud=0.3,
    fliplr=0.5,
    hsv_h=0.015,
    hsv_s=0.4,
    hsv_v=0.3,
    degrees=15,
    translate=0.1,
    scale=0.3,

    patience=15,
)

print("\n✅ Entrenamiento completo.")
print("Modelo guardado en: runs/classify/caracol_v1/weights/best.pt")