# Snailink

Snailink es un prototipo IoT para la detección temprana del Caracol Gigante Africano mediante un nodo ESP32-CAM alimentado por energía solar, un backend FastAPI, una interfaz web en JavaScript vanilla y un clasificador YOLOv8s-cls.

El proyecto integra captura de imágenes en campo, transmisión HTTP, inferencia visual, persistencia de eventos, alertas por correo, mapa de nodos y configuración remota del dispositivo.

Puede revisar la página de nuestro proyecto para vincular sus nodos en [snailink.tech](https://snailink.tech)

![Arquitectura funcional de Snailink](docs/assets/readme/architecture.png)

## Autoría y licencia

Autor principal: Gabriel Chaviano Díaz, [@magoflaco](https://github.com/magoflaco)

Colaboradores del proyecto académico: Nohely Scarlett Valencia Panchana y Anthony Mero.

Licencia: MIT.

## Qué resuelve

El Caracol Gigante Africano, identificado en literatura como `Lissachatina fulica` y también referido como `Achatina fulica`, es una especie invasora con impacto ambiental, agrícola y sanitario. Snailink propone un sistema de vigilancia automatizada que registra evidencia visual, ubicación, confianza del modelo y estado de alerta para acelerar la revisión humana y la respuesta temprana.

## Características principales

- Nodo ESP32-CAM con cámara OV2640.
- Alimentación autónoma con panel solar, batería 18650, TP4056 y MT3608.
- Iluminación WS2812B controlada remotamente.
- Portal SoftAP para configurar Wi-Fi, servidor, código de vinculación y coordenadas.
- Backend FastAPI con autenticación, dispositivos, detecciones, streaming y subida de imágenes.
- Persistencia con SQLAlchemy asíncrono y SQLite.
- Clasificación `caracol` / `no_caracol` con YOLOv8s-cls.
- Verificación visual opcional con Groq cuando YOLO supera el umbral.
- Alertas por correo mediante Resend.
- Frontend web sin framework, con dashboard, mapa Leaflet, historial y configuración de nodos.

## Arquitectura

El sistema está dividido en cuatro capas:

1. **Nodo electrónico:** captura imágenes, controla LEDs, se conecta por Wi-Fi y envía evidencias.
2. **API y persistencia:** recibe imágenes, administra usuarios, dispositivos, detecciones, configuración y streaming.
3. **Reconocimiento:** ejecuta el clasificador YOLOv8s-cls y aplica umbral de alerta.
4. **Interfaz web:** muestra nodos, mapa, detecciones, alertas y permite modificar configuración remota.

## Hardware del nodo

Componentes principales:

| Componente | Función |
|---|---|
| ESP32-CAM | Captura JPEG y comunicación Wi-Fi |
| OV2640 | Sensor visual integrado en el módulo ESP32-CAM |
| Panel solar 6 V | Fuente de recarga |
| Batería 18650 | Almacenamiento energético |
| TP4056 | Carga de celda Li-Ion |
| MT3608 | Elevación de voltaje hacia 5 V |
| WS2812B | Iluminación RGB direccionable |
| Interruptor | Corte manual de energía |

![Circuito del nodo](docs/assets/readme/circuit.png)

![Prototipo físico](docs/assets/readme/prototype.jpg)

## Estructura del repositorio

```text
.
├── backend/
│   ├── main.py
│   ├── config.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   ├── routers/
│   ├── services/
│   ├── reconocimiento/
│   │   ├── detector.py
│   │   ├── train.py
│   │   └── runs/classify/caracol_v1/weights/best.pt
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── index.html
│   ├── css/
│   ├── js/
│   └── assets/
├── snailink_node/
│   ├── snailink_node.ino
│   ├── config.h
│   ├── camera.h
│   ├── storage.h
│   ├── wifi_manager.h
│   ├── ap_portal.h
│   ├── uploader.h
│   ├── streamer.h
│   └── leds.h
├── docs/assets/readme/
├── LICENSE
└── README.md
```

## Backend

### Requisitos

- Python 3.10 o superior.
- `pip`.
- Modelo entrenado en `backend/reconocimiento/runs/classify/caracol_v1/weights/best.pt`.
- Claves opcionales para Groq y Resend si se desea verificación secundaria y correo.

### Instalación

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

En Windows:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

Edita `.env` antes de ejecutar.

### Variables de entorno

| Variable | Uso |
|---|---|
| `SECRET_KEY` | Firma de tokens JWT |
| `JWT_ALGORITHM` | Algoritmo JWT |
| `JWT_EXPIRE_MINUTES` | Duración de sesión |
| `DATABASE_URL` | URL de base de datos |
| `YOLO_MODEL_PATH` | Ruta del modelo YOLO |
| `YOLO_THRESHOLD` | Umbral mínimo para alerta YOLO |
| `UPLOAD_DIR` | Carpeta local de evidencias |
| `GROQ_API_KEY` | Clave opcional de verificación visual |
| `GROQ_MODEL` | Modelo multimodal usado en Groq |
| `ALERT_EMAIL_COOLDOWN_MIN` | Enfriamiento entre correos de alerta |
| `GROQ_VERIFY_COOLDOWN_MIN` | Enfriamiento entre verificaciones Groq |
| `RESEND_API_KEY` | Clave de envío de correos |
| `OTP_EXPIRY_MINUTES` | Vigencia de códigos OTP |
| `FROM_EMAIL` | Remitente del correo |
| `FRONTEND_URL` | Origen permitido por CORS |
| `HOST` | Host de Uvicorn |
| `PORT` | Puerto de Uvicorn |

### Ejecución

```bash
cd backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

También puede ejecutarse con:

```bash
python main.py
```

Endpoints principales:

| Endpoint | Función |
|---|---|
| `POST /auth/register` | Registro de usuario |
| `POST /auth/verify-email` | Verificación OTP |
| `POST /auth/login` | Inicio de sesión |
| `GET /auth/me` | Usuario actual |
| `POST /devices/link` | Vinculación de nodo |
| `GET /devices` | Lista de nodos del usuario |
| `PUT /devices/{id}` | Actualización de nodo |
| `GET /devices/{id}/config` | Configuración consultada por firmware |
| `POST /upload` | Subida de imagen desde ESP32-CAM |
| `GET /detections/{device_id}` | Historial de detecciones |
| `POST /stream/frame` | Recepción de frame MJPEG |
| `GET /stream/{device_id}` | Streaming MJPEG para frontend |

## Frontend

El frontend es una aplicación web estática en JavaScript vanilla.

```bash
cd frontend
python -m http.server 5500
```

Abre:

```text
http://localhost:5500
```

El archivo `frontend/js/api.js` contiene la URL base de la API. Para desarrollo local debe apuntar a:

```js
BASE_URL: 'http://localhost:8000'
```

Para despliegue, reemplaza esa URL por el dominio público del backend.

![Dashboard web](docs/assets/readme/dashboard.png)

![Configuración remota del nodo](docs/assets/readme/node-configuration.png)

## Firmware ESP32-CAM

### Requisitos

- Arduino IDE o Arduino CLI.
- Soporte de placas ESP32.
- Librerías `ArduinoJson` y `FastLED`.
- Placa seleccionada: AI Thinker ESP32-CAM.
- Programador USB-serial compatible.

### Flujo de uso

1. Cargar `snailink_node/snailink_node.ino`.
2. Encender el nodo.
3. Si no hay configuración previa, el nodo crea una red `Snailink-XXXX`.
4. Conectarse a esa red desde un teléfono o computador.
5. Abrir el portal cautivo e ingresar Wi-Fi, contraseña, URL del backend, código de vinculación, latitud y longitud.
6. El nodo se reinicia, conecta a Wi-Fi y se registra en el backend.
7. El firmware captura imágenes periódicas, envía metadatos y consulta configuración remota.

### Configuración embebida relevante

| Constante | Archivo | Descripción |
|---|---|---|
| `DEFAULT_SERVER_URL` | `snailink_node/config.h` | URL inicial del backend |
| `CAPTURE_INTERVAL_MS` | `snailink_node/config.h` | Intervalo base de captura |
| `CONFIG_POLL_MS` | `snailink_node/config.h` | Consulta de configuración remota |
| `LED_PIN` | `snailink_node/config.h` | Pin de datos WS2812B |
| `NUM_LEDS` | `snailink_node/config.h` | Cantidad de LEDs |

## Modelo de visión artificial

El clasificador se entrenó como problema binario:

- `caracol`
- `no_caracol`

Resumen del conjunto:

| Partición | Clase | Imágenes |
|---|---:|---:|
| Entrenamiento | caracol | 574 |
| Entrenamiento | no_caracol | 560 |
| Validación | caracol | 144 |
| Validación | no_caracol | 140 |

Métricas reportadas:

- Modelo base: YOLOv8s-cls.
- Tamaño de entrada: 640 px.
- Épocas efectivas: 35.
- Mejor exactitud Top-1: 98.592%.
- Mínima pérdida de validación: 0.05909.

![Curvas de entrenamiento](docs/assets/readme/training-curves.png)

![Matriz de confusión](docs/assets/readme/confusion-matrix.png)

El modelo incluido para inferencia está en:

```text
backend/reconocimiento/runs/classify/caracol_v1/weights/best.pt
```

Para reentrenar, usa `backend/reconocimiento/train.py` con un dataset organizado en carpetas por clase. En producción conviene ampliar el dataset con imágenes capturadas por el propio nodo en campo, con diferentes distancias, fondos, horarios, humedad, sombras y negativos difíciles.

## Alertas

Cuando YOLO supera el umbral configurado, el backend puede ejecutar una verificación secundaria con Groq. Si la imagen se confirma como caracol y se cumple el enfriamiento de alertas, se envía correo al propietario del nodo.

![Correo de alerta](docs/assets/readme/email-alert.png)

Estados de resultado:

| Resultado | Significado |
|---|---|
| `no_caracol` | El clasificador no detectó presencia probable |
| `posible_caracol` | YOLO detectó indicio, pero no hay confirmación final |
| `caracol` | Evento confirmado y tratado como alerta |

## Seguridad y despliegue

Antes de publicar o desplegar:

- Cambiar `SECRET_KEY` por un valor largo y aleatorio.
- No subir `.env`, claves, bases locales, capturas de usuario ni `uploads`.
- Usar HTTPS en producción.
- Configurar CORS con el dominio real del frontend.
- Rotar claves si alguna fue expuesta durante pruebas.
- Migrar a PostgreSQL y almacenamiento de objetos si el sistema va a crecer.
- Fortalecer autenticación del nodo con tokens por dispositivo antes de uso productivo.
- Implementar retención y limpieza de imágenes de detección.

## Limitaciones conocidas

- Requiere Wi-Fi estable.
- El consumo energético debe medirse en campo antes de operación prolongada.
- La carcasa demostrativa debe reemplazarse por una versión resistente a intemperie.
- El modelo necesita más imágenes reales capturadas por el nodo final.
- Las alertas deben interpretarse como evidencia preliminar y no como diagnóstico biológico absoluto.

## Licencia

Este proyecto está publicado bajo licencia MIT. Consulta `LICENSE`.
