


const AboutPage = {
    render() {
        return `
            <div class="about-hero">
                <img src="assets/img/logo.png" alt="Snailink Logo" class="landing-logo">
                <h1 class="landing-title" style="font-size: 22px;">Documentación</h1>
                <p class="landing-subtitle" style="font-size: 12px;">
                    Snailink — Sistema IoT de Detección
                </p>
            </div>

            <div class="about-page animate-in">

                <h2>¿Qué es Snailink?</h2>
                <p>
                    Snailink es un sistema de monitoreo ambiental basado en IoT que utiliza
                    nodos ESP32-CAM en campo y un modelo de inteligencia artificial YOLOv8
                    entrenado para detectar la presencia del <strong>Caracol Gigante Africano</strong>
                    (<em>Lissachatina fulica</em>), una de las especies invasoras más dañinas del planeta.
                </p>

                <h2>Arquitectura del sistema</h2>
                <div class="spec-grid">
                    <div class="spec-card">
                        <div class="spec-card-title">Nodo de campo</div>
                        <div class="spec-card-value">
                            ESP32-CAM AI-Thinker con panel solar, batería 18650
                            y módulo WS2812B-8 para iluminación nocturna.
                        </div>
                    </div>
                    <div class="spec-card">
                        <div class="spec-card-title">Backend</div>
                        <div class="spec-card-value">
                            FastAPI con SQLite, procesamiento YOLO en tiempo real,
                            autenticación JWT y alertas por email vía Resend.
                        </div>
                    </div>
                    <div class="spec-card">
                        <div class="spec-card-title">Frontend</div>
                        <div class="spec-card-value">
                            Panel web estático (HTML/CSS/JS) con dashboard,
                            mapas Leaflet y streaming MJPEG en vivo.
                        </div>
                    </div>
                    <div class="spec-card">
                        <div class="spec-card-title">IA</div>
                        <div class="spec-card-value">
                            Modelo YOLOv8s-cls entrenado con dataset propio.
                            Clasificación binaria: caracol / no caracol.
                        </div>
                    </div>
                </div>

                <h2>Flujo de detección</h2>
                <ol style="padding-left: var(--space-xl); color: var(--text-secondary); margin-bottom: var(--space-lg);">
                    <li style="margin-bottom: var(--space-sm);">El nodo ESP32 captura una imagen JPEG cada 5 segundos</li>
                    <li style="margin-bottom: var(--space-sm);">La imagen se envía al backend junto con metadatos (coordenadas, RSSI, uptime)</li>
                    <li style="margin-bottom: var(--space-sm);">El backend ejecuta inferencia con el modelo YOLOv8</li>
                    <li style="margin-bottom: var(--space-sm);">Si la confianza supera el 75%, se registra como alerta</li>
                    <li style="margin-bottom: var(--space-sm);">Se envía una notificación por email al propietario del nodo</li>
                    <li style="margin-bottom: var(--space-sm);">Los resultados se muestran en el dashboard en tiempo real</li>
                </ol>

                <h2>Configuración del nodo</h2>
                <p>
                    Al encender el ESP32 por primera vez, crea un Access Point con el nombre
                    <strong>Snailink-XXXX</strong>. Conéctate desde tu teléfono, abre
                    <strong>192.168.4.1</strong> y configura:
                </p>
                <ul>
                    <li>Red WiFi (SSID y contraseña)</li>
                    <li>Coordenadas (latitud y longitud del punto de monitoreo)</li>
                    <li>Código de vinculación (para asociar el nodo a tu cuenta)</li>
                    <li>URL del servidor (por defecto: tu VPS)</li>
                </ul>

                <h2>Modos de operación</h2>
                <ul>
                    <li><strong>Modo Captura:</strong> El nodo toma fotos cada 5 segundos y las envía para análisis IA. LEDs se activan según horario configurado.</li>
                    <li><strong>Modo Streaming:</strong> El nodo transmite video MJPEG en vivo. Las detecciones IA continúan cada 60 segundos en paralelo.</li>
                </ul>

                <h2>Tecnologías</h2>
                <div class="spec-grid">
                    <div class="spec-card">
                        <div class="spec-card-title">Hardware</div>
                        <div class="spec-card-value">ESP32-CAM, WS2812B, 18650 Li-Ion, Panel Solar 5V</div>
                    </div>
                    <div class="spec-card">
                        <div class="spec-card-title">Software</div>
                        <div class="spec-card-value">Python, FastAPI, SQLAlchemy, Ultralytics YOLO</div>
                    </div>
                    <div class="spec-card">
                        <div class="spec-card-title">Frontend</div>
                        <div class="spec-card-value">HTML5, CSS3, JavaScript, Leaflet.js</div>
                    </div>
                    <div class="spec-card">
                        <div class="spec-card-title">Servicios</div>
                        <div class="spec-card-value">DigitalOcean, Cloudflare Pages, Resend Email</div>
                    </div>
                </div>

                <div class="mt-xl">
                    <a href="#/" class="btn btn-outline">← Volver al inicio</a>
                </div>
            </div>

            <footer class="footer">
                <div class="footer-links">
                    <a href="#/about">Documentación</a>
                    <a href="#/terms">Términos</a>
                    <a href="#/privacy">Privacidad</a>
                    <a href="#/cookies">Cookies</a>
                </div>
                <p class="footer-copy">© ${new Date().getFullYear()} Snailink</p>
            </footer>
        `;
    },
};
