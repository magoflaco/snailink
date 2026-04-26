


const LandingPage = {
    render() {
        return `
            <section class="landing-hero">
                <img src="assets/img/logo.png" alt="Snailink Logo" class="landing-logo">
                <h1 class="landing-title">Snailink</h1>
                <p class="landing-subtitle">
                    Sistema IoT de detección del Caracol Gigante Africano
                    mediante visión artificial y nodos ESP32 en campo.
                </p>
                <div class="landing-cta">
                    <a href="#/register" class="btn btn-primary btn-lg">Comenzar →</a>
                    <a href="#/about" class="btn btn-outline btn-lg">Documentación</a>
                </div>
                <div class="landing-stats">
                    <div>
                        <strong>24/7</strong>
                        Monitoreo continuo
                    </div>
                    <div>
                        <strong>IA</strong>
                        Detección YOLOv8
                    </div>
                    <div>
                        <strong>IoT</strong>
                        Nodos ESP32-CAM
                    </div>
                </div>
            </section>

            <section class="features-section">
                <div class="container">
                    <h2 class="section-title reveal">Cómo funciona</h2>
                    <div class="how-steps">
                        <div class="how-step reveal reveal-delay-1">
                            <div class="how-step-number">01</div>
                            <div class="how-step-title">Instala el nodo</div>
                            <p class="how-step-desc">
                                Coloca el ESP32-CAM con panel solar en el área
                                de monitoreo. Configura WiFi y ubicación desde el portal AP.
                            </p>
                        </div>
                        <div class="how-step reveal reveal-delay-2">
                            <div class="how-step-number">02</div>
                            <div class="how-step-title">Vincula tu cuenta</div>
                            <p class="how-step-desc">
                                Crea tu cuenta, ingresa el código de vinculación
                                del nodo y comienza a monitorear desde el panel web.
                            </p>
                        </div>
                        <div class="how-step reveal reveal-delay-3">
                            <div class="how-step-number">03</div>
                            <div class="how-step-title">Detección automática</div>
                            <p class="how-step-desc">
                                El nodo envía fotos cada 5 segundos al servidor.
                                La IA YOLOv8 analiza cada imagen en busca del caracol.
                            </p>
                        </div>
                        <div class="how-step reveal reveal-delay-4">
                            <div class="how-step-number">04</div>
                            <div class="how-step-title">Recibe alertas</div>
                            <p class="how-step-desc">
                                Si se detecta un caracol gigante africano,
                                recibirás una alerta por email al instante.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <section class="features-section" style="background: var(--bg-secondary); border-top: 2px solid var(--border-color);">
                <div class="container">
                    <h2 class="section-title reveal">Características</h2>
                    <div class="grid-3">
                        <div class="feature-card reveal reveal-delay-1">
                            <div class="feature-icon">⌗</div>
                            <div class="feature-title">Captura + Streaming</div>
                            <p class="feature-desc">
                                Cambia entre modo captura automática y stream en vivo
                                desde el panel web.
                            </p>
                        </div>
                        <div class="feature-card reveal reveal-delay-2">
                            <div class="feature-icon">⚙</div>
                            <div class="feature-title">IA YOLOv8</div>
                            <p class="feature-desc">
                                Modelo entrenado específicamente para identificar
                                al caracol gigante africano con alta precisión.
                            </p>
                        </div>
                        <div class="feature-card reveal reveal-delay-3">
                            <div class="feature-icon">◎</div>
                            <div class="feature-title">Mapa en tiempo real</div>
                            <p class="feature-desc">
                                Visualiza la ubicación de todos tus nodos en un
                                mapa interactivo profesional.
                            </p>
                        </div>
                        <div class="feature-card reveal reveal-delay-1">
                            <div class="feature-icon">◈</div>
                            <div class="feature-title">LEDs configurables</div>
                            <p class="feature-desc">
                                Controla el módulo WS2812B: color, intensidad y
                                horario de encendido/apagado nocturno.
                            </p>
                        </div>
                        <div class="feature-card reveal reveal-delay-2">
                            <div class="feature-icon">△</div>
                            <div class="feature-title">Energía solar</div>
                            <p class="feature-desc">
                                Alimentado por batería 18650 con carga solar
                                automática. Funciona 24/7 sin cableado.
                            </p>
                        </div>
                        <div class="feature-card reveal reveal-delay-3">
                            <div class="feature-icon">✉</div>
                            <div class="feature-title">Alertas por email</div>
                            <p class="feature-desc">
                                Notificaciones instantáneas cuando se detecta
                                presencia del caracol en tus áreas monitoreadas.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <section class="features-section">
                <div class="container text-center">
                    <h2 class="section-title reveal">¿Listo para proteger tu zona?</h2>
                    <p class="reveal" style="max-width: 460px; margin: 0 auto var(--space-xl); color: var(--text-secondary);">
                        Crea tu cuenta, vincula tu nodo en campo y comienza
                        a monitorear la presencia del caracol gigante africano.
                    </p>
                    <a href="#/register" class="btn btn-primary btn-lg reveal">Crear cuenta gratuita →</a>
                </div>
            </section>

            <footer class="footer">
                <div class="footer-links">
                    <a href="#/about">Documentación</a>
                    <a href="#/terms">Términos</a>
                    <a href="#/privacy">Privacidad</a>
                    <a href="#/cookies">Cookies</a>
                </div>
                <p class="footer-copy">
                    © ${new Date().getFullYear()} Snailink — Sistema de Detección de Caracol Gigante Africano
                </p>
            </footer>
        `;
    },

    afterRender() {

        this._initScrollReveal();
    },

    _initScrollReveal() {
        const reveals = document.querySelectorAll('.reveal');
        if (!reveals.length) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

        reveals.forEach(el => observer.observe(el));
    },
};
