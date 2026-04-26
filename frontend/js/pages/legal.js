


const LegalPage = {
    renderTerms() {
        return `
            <div class="legal-page animate-in">
                <h1>Términos y Condiciones</h1>
                <p class="text-muted text-small">Última actualización: ${new Date().toLocaleDateString('es')}</p>

                <h2>1. Aceptación de los Términos</h2>
                <p>Al acceder y utilizar Snailink ("el Servicio"), usted acepta estos Términos y Condiciones. Si no está de acuerdo, no utilice el Servicio.</p>

                <h2>2. Descripción del Servicio</h2>
                <p>Snailink es un sistema IoT de monitoreo ambiental que utiliza dispositivos ESP32-CAM y visión artificial (YOLOv8) para detectar la presencia del Caracol Gigante Africano (<em>Lissachatina fulica</em>). El Servicio incluye:</p>
                <ul>
                    <li>Nodos de campo con captura de imágenes automática</li>
                    <li>Procesamiento de imágenes mediante inteligencia artificial</li>
                    <li>Panel web para gestión de dispositivos y alertas</li>
                    <li>Notificaciones por correo electrónico</li>
                </ul>

                <h2>3. Registro y Cuenta</h2>
                <p>Para acceder al Servicio necesita registrarse con un correo electrónico válido. Usted es responsable de mantener la confidencialidad de su cuenta y códigos de vinculación de dispositivos.</p>

                <h2>4. Uso Aceptable</h2>
                <p>El Servicio está diseñado exclusivamente para el monitoreo de la especie invasora Caracol Gigante Africano. No está permitido:</p>
                <ul>
                    <li>Utilizar el Servicio para vigilancia de personas</li>
                    <li>Intentar acceder a dispositivos de otros usuarios</li>
                    <li>Sobrecargar intencionalmente los servidores</li>
                    <li>Redistribuir el modelo de IA sin autorización</li>
                </ul>

                <h2>5. Datos e Imágenes</h2>
                <p>Las imágenes capturadas por los nodos se procesan automáticamente y se almacenan en nuestros servidores. Usted retiene los derechos sobre las imágenes capturadas por sus dispositivos. Snailink puede utilizar datos anonimizados para mejorar el modelo de detección.</p>

                <h2>6. Limitación de Responsabilidad</h2>
                <p>Snailink se proporciona "tal como está". No garantizamos la precisión del 100% en las detecciones. No somos responsables de daños derivados del uso o la imposibilidad de uso del Servicio, incluyendo falsos positivos o falsos negativos en la detección.</p>

                <h2>7. Dispositivos de Campo</h2>
                <p>El usuario es responsable de la instalación, mantenimiento y seguridad física de los nodos ESP32. Snailink no se responsabiliza por daños, robo o mal funcionamiento del hardware.</p>

                <h2>8. Modificaciones</h2>
                <p>Nos reservamos el derecho de modificar estos términos. Los cambios serán notificados por email a los usuarios registrados.</p>

                <h2>9. Contacto</h2>
                <p>Para consultas sobre estos términos, contacte a: soporte@snailink.tech</p>

                <div class="mt-xl">
                    <a href="#/" class="btn btn-outline">← Volver al inicio</a>
                </div>
            </div>

            <footer class="footer">
                <div class="footer-links">
                    <a href="#/terms">Términos</a>
                    <a href="#/privacy">Privacidad</a>
                    <a href="#/cookies">Cookies</a>
                </div>
                <p class="footer-copy">© ${new Date().getFullYear()} Snailink</p>
            </footer>
        `;
    },

    renderPrivacy() {
        return `
            <div class="legal-page animate-in">
                <h1>Política de Privacidad</h1>
                <p class="text-muted text-small">Última actualización: ${new Date().toLocaleDateString('es')}</p>

                <h2>1. Información que Recopilamos</h2>
                <p>Recopilamos la siguiente información:</p>
                <ul>
                    <li><strong>Email:</strong> Para autenticación y notificaciones</li>
                    <li><strong>Nombre de usuario:</strong> Proporcionado voluntariamente para personalización</li>
                    <li><strong>Ubicación de dispositivos:</strong> Coordenadas GPS ingresadas manualmente por el usuario</li>
                    <li><strong>Imágenes:</strong> Capturas automáticas de los nodos de campo</li>
                    <li><strong>Datos de uso:</strong> Logs de acceso y actividad en la plataforma</li>
                </ul>

                <h2>2. Uso de la Información</h2>
                <p>Utilizamos la información recopilada para:</p>
                <ul>
                    <li>Proveer y mantener el Servicio de detección</li>
                    <li>Enviar alertas cuando se detecta el caracol gigante africano</li>
                    <li>Mejorar el modelo de inteligencia artificial</li>
                    <li>Comunicar actualizaciones del Servicio</li>
                </ul>

                <h2>3. Almacenamiento y Seguridad</h2>
                <p>Los datos se almacenan en servidores seguros (DigitalOcean). Las imágenes procesadas se conservan por un máximo de 90 días. Utilizamos JWT y comunicaciones cifradas para proteger su información.</p>

                <h2>4. Compartir Información</h2>
                <p>No vendemos, intercambiamos ni transferimos su información personal a terceros. Podemos compartir datos anonimizados y agregados con fines de investigación sobre especies invasoras.</p>

                <h2>5. Sus Derechos</h2>
                <p>Usted tiene derecho a:</p>
                <ul>
                    <li>Acceder a sus datos personales</li>
                    <li>Solicitar la rectificación de datos incorrectos</li>
                    <li>Solicitar la eliminación de su cuenta y datos asociados</li>
                    <li>Revocar el consentimiento para el envío de comunicaciones</li>
                </ul>

                <h2>6. Contacto</h2>
                <p>Para solicitudes de privacidad: privacidad@snailink.tech</p>

                <div class="mt-xl">
                    <a href="#/" class="btn btn-outline">← Volver al inicio</a>
                </div>
            </div>

            <footer class="footer">
                <div class="footer-links">
                    <a href="#/terms">Términos</a>
                    <a href="#/privacy">Privacidad</a>
                    <a href="#/cookies">Cookies</a>
                </div>
                <p class="footer-copy">© ${new Date().getFullYear()} Snailink</p>
            </footer>
        `;
    },

    renderCookies() {
        return `
            <div class="legal-page animate-in">
                <h1>Política de Cookies</h1>
                <p class="text-muted text-small">Última actualización: ${new Date().toLocaleDateString('es')}</p>

                <h2>1. ¿Qué son las Cookies?</h2>
                <p>Las cookies son pequeños archivos de datos que se almacenan en su dispositivo cuando visita un sitio web. Snailink utiliza almacenamiento local (localStorage) en lugar de cookies tradicionales.</p>

                <h2>2. Datos que Almacenamos Localmente</h2>
                <ul>
                    <li><strong>Token de sesión (JWT):</strong> Para mantener su sesión activa sin necesidad de iniciar sesión repetidamente. Se elimina al cerrar sesión.</li>
                    <li><strong>Datos de usuario:</strong> Nombre y email en caché para mejorar el rendimiento. Se actualiza automáticamente.</li>
                </ul>

                <h2>3. Cookies de Terceros</h2>
                <p>Utilizamos los siguientes servicios de terceros que pueden establecer cookies:</p>
                <ul>
                    <li><strong>Leaflet / OpenStreetMap:</strong> Para la visualización de mapas</li>
                    <li><strong>Google Fonts:</strong> Para la carga de tipografías</li>
                </ul>

                <h2>4. Control de Cookies</h2>
                <p>Puede eliminar los datos almacenados localmente cerrando sesión o limpiando los datos del sitio desde la configuración de su navegador. Tenga en cuenta que eliminar estos datos requerirá que inicie sesión nuevamente.</p>

                <h2>5. Contacto</h2>
                <p>Para consultas: soporte@snailink.tech</p>

                <div class="mt-xl">
                    <a href="#/" class="btn btn-outline">← Volver al inicio</a>
                </div>
            </div>

            <footer class="footer">
                <div class="footer-links">
                    <a href="#/terms">Términos</a>
                    <a href="#/privacy">Privacidad</a>
                    <a href="#/cookies">Cookies</a>
                </div>
                <p class="footer-copy">© ${new Date().getFullYear()} Snailink</p>
            </footer>
        `;
    },
};
