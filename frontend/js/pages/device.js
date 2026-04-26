


const DevicePage = {
    _device: null,
    _detections: [],
    _alerts: [],
    _activeTab: 'overview',

    _getDetectionDisplay(det) {
        if (det.is_alert) {
            return { text: '🚨 Caracol detectado', cls: 'alert' };
        } else if (det.result === 'posible_caracol') {
            return { text: '⚠️ Posible caracol', cls: 'warning' };
        }
        return { text: '✅ Sin caracol', cls: 'safe' };
    },

    _openLightbox(src) {
        const overlay = document.createElement('div');
        overlay.className = 'lightbox-overlay';
        overlay.innerHTML = `
            <span class="lightbox-close">×</span>
            <img src="${src}" alt="Detección">
        `;
        overlay.addEventListener('click', () => overlay.remove());
        document.addEventListener('keydown', function handler(e) {
            if (e.key === 'Escape') { overlay.remove(); document.removeEventListener('keydown', handler); }
        });
        document.body.appendChild(overlay);
    },

    render(deviceId) {
        this._deviceId = deviceId;
        return `
            <div class="device-page animate-in">
                <div id="device-content">
                    <div class="loading-spinner">Cargando dispositivo...</div>
                </div>
            </div>
        `;
    },

    async afterRender(deviceId) {
        this._deviceId = deviceId;
        try {
            this._device = await API.getDevice(deviceId);
            this._detections = await API.getDetections(deviceId, { limit: 20 });
            this._alerts = await API.getDetections(deviceId, { limit: 100, alertsOnly: true });
            this._renderContent();
        } catch (err) {
            document.getElementById('device-content').innerHTML = `
                <p class="text-alert">Error: ${err.message}</p>
                <a href="#/dashboard" class="btn btn-outline mt-md">← Volver</a>
            `;
        }
    },

    _renderContent() {
        const d = this._device;
        const container = document.getElementById('device-content');

        container.innerHTML = `
            <div class="device-page-header">
                <div>
                    <a href="#/dashboard" class="text-small text-muted" style="text-decoration: none;">← Dashboard</a>
                    <h1 class="mt-sm">🐌 ${d.name}</h1>
                    <p class="text-muted text-small mt-sm">
                        Código: ${d.link_code} · ${d.is_online ? '🟢 Online' : '⚪ Offline'}
                    </p>
                </div>
                <div class="flex gap-sm">
                    <button class="btn btn-sm ${d.mode === 'stream' ? 'btn-danger' : 'btn-outline'}"
                            id="toggle-mode-btn">
                        ${d.mode === 'stream' ? '📡 Streaming' : '📷 Captura'}
                    </button>
                    <button class="btn btn-sm btn-danger" id="reset-btn" title="Borrar y Reiniciar Nodo">Reiniciar Nodo</button>
                    <button class="btn btn-sm btn-outline" id="unlink-btn">Desvincular</button>
                </div>
            </div>

            <div class="tabs">
                <button class="tab active" data-tab="overview">Vista general</button>
                <button class="tab" data-tab="stream">Stream en vivo</button>
                <button class="tab" data-tab="alerts">Alertas</button>
                <button class="tab" data-tab="detections">Detecciones</button>
                <button class="tab" data-tab="config">Configuración</button>
            </div>

            <div id="tab-content">
                ${this._renderOverviewTab()}
            </div>
        `;

        this._bindEvents();
    },

    _renderOverviewTab() {
        const d = this._device;
        const lastDet = this._detections[0];
        const alertCount = this._detections.filter(x => x.is_alert).length;

        return `
            <div class="grid-2 mb-lg">
                <div class="stat-box">
                    <span class="stat-value">${this._detections.length}</span>
                    <span class="stat-label">Detecciones recientes</span>
                </div>
                <div class="stat-box">
                    <span class="stat-value" style="color: ${alertCount > 0 ? 'var(--accent-red)' : 'var(--accent-green)'}">
                        ${alertCount}
                    </span>
                    <span class="stat-label">Alertas</span>
                </div>
            </div>

            ${lastDet ? `
                <div class="card-light mb-lg">
                    <div class="card-header">Última detección</div>
                    <div class="flex gap-md items-center">
                        <img src="${API.getPhotoUrl(lastDet.image_path)}" class="detection-thumb"
                             style="width: 120px; height: 90px;" alt="Última captura"
                             data-fullsrc="${API.getPhotoUrl(lastDet.image_path)}"
                             onerror="this.style.display='none'">
                        <div>
                            <div class="detection-result ${this._getDetectionDisplay(lastDet).cls}">
                                ${this._getDetectionDisplay(lastDet).text}
                            </div>
                            <p class="text-muted text-small mt-sm">
                                Confianza: ${(lastDet.confidence * 100).toFixed(1)}% ·
                                ${new Date(lastDet.detected_at).toLocaleString('es')}
                            </p>
                        </div>
                    </div>
                </div>
            ` : `
                <div class="empty-state">
                    <div class="empty-state-icon">📷</div>
                    <div class="empty-state-text">Aún no hay detecciones</div>
                </div>
            `}

            <div class="card-light">
                <div class="card-header">Ubicación del nodo</div>
                <div id="device-map" style="height: 250px; border: 2px solid var(--border-color);"></div>
            </div>
        `;
    },

    _renderStreamTab() {
        if (this._device.mode !== 'stream') {
            return `
                <div class="empty-state">
                    <div class="empty-state-icon">📡</div>
                    <div class="empty-state-text">Activa el modo streaming para ver video en vivo.</div>
                    <button class="btn btn-primary mt-md" id="stream-activate-btn">Activar Streaming</button>
                </div>
            `;
        }
        return `
            <div class="stream-container">
                <img id="stream-img"
                     src="${API.getStreamUrl(this._deviceId)}"
                     alt="Stream en vivo"
                     onerror="this.parentElement.innerHTML='<div class=\\'empty-state\\'><div class=\\'empty-state-icon\\'>📡</div><div class=\\'empty-state-text\\'>Stream no disponible. El nodo puede estar desconectado.</div></div>'">
                <div class="stream-overlay">
                    <div class="stream-live-badge">● LIVE</div>
                </div>
            </div>
            <p class="text-muted text-small text-center mt-md">
                Durante el streaming, las detecciones se realizan cada 60 segundos automáticamente.
            </p>
        `;
    },

    _renderAlertsTab() {
        if (this._alerts.length === 0) {
            return `
                <div class="empty-state">
                    <div class="empty-state-icon">🚨</div>
                    <div class="empty-state-text">No hay alertas confirmadas registradas</div>
                </div>
            `;
        }

        return `
            <div class="card-light" style="border-left: 4px solid var(--accent-red);">
                <div class="card-header" style="color: var(--accent-red);">Historial de Alertas (Caracoles Confirmados)</div>
                <div class="detection-log">
                    ${this._alerts.map(det => {
                        const display = this._getDetectionDisplay(det);
                        const lat = this._device.latitude ? this._device.latitude.toFixed(6) : 'N/A';
                        const lng = this._device.longitude ? this._device.longitude.toFixed(6) : 'N/A';

                        return `
                        <div class="detection-item" style="background: rgba(231, 76, 60, 0.05); border: 1px solid rgba(231, 76, 60, 0.2);">
                            <img src="${API.getPhotoUrl(det.image_path)}" class="detection-thumb"
                                 alt="Alerta" data-fullsrc="${API.getPhotoUrl(det.image_path)}"
                                 onerror="this.style.display='none'">
                            <div style="flex: 1;">
                                <div class="detection-result ${display.cls}">
                                    ${display.text}
                                </div>
                                <p class="text-muted text-small mt-sm">
                                    📍 <strong>Ubicación:</strong> ${lat}, ${lng}
                                </p>
                                <p class="text-muted text-small">
                                    🕒 <strong>Hora:</strong> ${new Date(det.detected_at).toLocaleString('es')}
                                </p>
                                <p class="text-muted text-small">
                                    🎯 <strong>Confianza:</strong> ${(det.confidence * 100).toFixed(1)}%
                                </p>
                            </div>
                        </div>
                    `}).join('')}
                </div>
            </div>
        `;
    },

    _renderDetectionsTab() {
        if (this._detections.length === 0) {
            return `
                <div class="empty-state">
                    <div class="empty-state-icon">📋</div>
                    <div class="empty-state-text">No hay detecciones registradas</div>
                </div>
            `;
        }

        return `
            <div class="card-light">
                <div class="detection-log">
                    ${this._detections.map(det => {
                        const display = this._getDetectionDisplay(det);
                        return `
                        <div class="detection-item">
                            <img src="${API.getPhotoUrl(det.image_path)}" class="detection-thumb"
                                 alt="Detección" data-fullsrc="${API.getPhotoUrl(det.image_path)}"
                                 onerror="this.style.display='none'">
                            <div style="flex: 1;">
                                <div class="detection-result ${display.cls}">
                                    ${display.text}
                                </div>
                                <p class="text-muted text-small">
                                    ${(det.confidence * 100).toFixed(1)}% confianza ·
                                    ${new Date(det.detected_at).toLocaleString('es')}
                                </p>
                            </div>
                        </div>
                    `}).join('')}
                </div>
            </div>
        `;
    },

    _renderConfigTab() {
        const d = this._device;
        return `
            <div class="config-grid">
                <div class="config-section">
                    <div class="config-section-title">🏷️ Información del nodo</div>
                    <div class="input-group">
                        <label>Nombre</label>
                        <input type="text" class="input-field" id="cfg-name" value="${d.name}">
                    </div>
                    <div class="input-group">
                        <label>Latitud</label>
                        <input type="number" class="input-field" id="cfg-lat" value="${d.latitude || ''}" step="0.0001">
                    </div>
                    <div class="input-group">
                        <label>Longitud</label>
                        <input type="number" class="input-field" id="cfg-lng" value="${d.longitude || ''}" step="0.0001">
                    </div>
                </div>

                <div class="config-section">
                    <div class="config-section-title">💡 LEDs WS2812B</div>
                    <div class="input-group">
                        <label>Habilitados</label>
                        <label class="toggle-switch">
                            <input type="checkbox" id="cfg-led-enabled" ${d.led_enabled ? 'checked' : ''}>
                            <span class="toggle-slider"></span>
                        </label>
                    </div>
                    <div class="input-group">
                        <label>Color</label>
                        <input type="color" class="input-field" id="cfg-led-color" value="${d.led_color}">
                    </div>
                    <div class="led-preview" id="led-preview" style="background-color: ${d.led_color}; opacity: ${d.led_brightness / 255};"></div>
                    <div class="input-group">
                        <label>Brillo (${d.led_brightness}/255)</label>
                        <input type="range" class="input-field" id="cfg-led-brightness"
                               min="0" max="255" value="${d.led_brightness}">
                    </div>
                    <div class="input-group">
                        <label>Encender a las (hora)</label>
                        <input type="number" class="input-field" id="cfg-led-on" value="${d.led_on_hour}" min="0" max="23">
                    </div>
                    <div class="input-group">
                        <label>Apagar a las (hora)</label>
                        <input type="number" class="input-field" id="cfg-led-off" value="${d.led_off_hour}" min="0" max="23">
                    </div>
                </div>
            </div>

            <div class="mt-lg text-center">
                <button class="btn btn-primary" id="save-config-btn">Guardar configuración</button>
            </div>
        `;
    },

    _bindEvents() {

        document.querySelectorAll('.tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
                e.target.classList.add('active');
                const tabName = e.target.dataset.tab;
                this._activeTab = tabName;
                const tabContent = document.getElementById('tab-content');

                switch (tabName) {
                    case 'overview':
                        tabContent.innerHTML = this._renderOverviewTab();
                        this._initDeviceMap();
                        this._bindLightbox();
                        break;
                    case 'stream':
                        tabContent.innerHTML = this._renderStreamTab();
                        this._bindStreamActivate();
                        break;
                    case 'alerts':
                        tabContent.innerHTML = this._renderAlertsTab();
                        this._bindLightbox();
                        break;
                    case 'detections':
                        tabContent.innerHTML = this._renderDetectionsTab();
                        this._bindLightbox();
                        break;
                    case 'config':
                        tabContent.innerHTML = this._renderConfigTab();
                        this._bindConfigEvents();
                        break;
                }
            });
        });


        document.getElementById('toggle-mode-btn')?.addEventListener('click', async () => {
            const newMode = this._device.mode === 'stream' ? 'capture' : 'stream';
            try {
                await API.setDeviceMode(this._deviceId, newMode);
                this._device.mode = newMode;
                Toast.success(`Modo cambiado a: ${newMode}`);
                this._renderContent();
            } catch (err) {
                Toast.error(err.message);
            }
        });


        document.getElementById('reset-btn')?.addEventListener('click', async () => {
            const confirmed = await Modal.confirm(
                'Reiniciar Nodo (Factory Reset)',
                '⚠️ ADVERTENCIA: Esto borrará la configuración WiFi del nodo y lo regresará a su modo de instalación inicial (Portal Cautivo). También se desvinculará de tu cuenta. ¿Estás seguro?'
            );
            if (confirmed) {
                try {
                    await API.resetDevice(this._deviceId);
                    Toast.success('Señal de reinicio de fábrica enviada al nodo');
                    App.navigate('/dashboard');
                } catch (err) {
                    Toast.error(err.message);
                }
            }
        });


        document.getElementById('unlink-btn')?.addEventListener('click', async () => {
            const confirmed = await Modal.confirm(
                'Desvincular nodo',
                '¿Estás seguro? Ya no podrás ver datos de este nodo.'
            );
            if (confirmed) {
                try {
                    await API.unlinkDevice(this._deviceId);
                    Toast.success('Nodo desvinculado');
                    App.navigate('/dashboard');
                } catch (err) {
                    Toast.error(err.message);
                }
            }
        });


        this._initDeviceMap();

        this._bindLightbox();
    },

    _bindLightbox() {
        document.querySelectorAll('.detection-thumb[data-fullsrc]').forEach(img => {
            img.addEventListener('click', () => {
                this._openLightbox(img.dataset.fullsrc);
            });
        });
    },

    _bindStreamActivate() {
        document.getElementById('stream-activate-btn')?.addEventListener('click', async () => {
            try {
                await API.setDeviceMode(this._deviceId, 'stream');
                this._device.mode = 'stream';
                Toast.success('Modo streaming activado');
                this._renderContent();
            } catch (err) {
                Toast.error(err.message);
            }
        });
    },

    _initDeviceMap() {
        const mapEl = document.getElementById('device-map');
        if (!mapEl || !this._device.latitude) return;

        setTimeout(() => {
            SnailinkMap.destroy();
            SnailinkMap.init('device-map', {
                lat: this._device.latitude,
                lng: this._device.longitude,
                zoom: 15,
            });
            SnailinkMap.addDeviceMarkers([this._device]);
        }, 100);
    },

    _bindConfigEvents() {

        const colorInput = document.getElementById('cfg-led-color');
        const brightnessInput = document.getElementById('cfg-led-brightness');
        const preview = document.getElementById('led-preview');

        const updatePreview = () => {
            if (preview && colorInput && brightnessInput) {
                preview.style.backgroundColor = colorInput.value;
                preview.style.opacity = brightnessInput.value / 255;
            }
            const label = brightnessInput?.parentElement?.querySelector('label');
            if (label) label.textContent = `Brillo (${brightnessInput.value}/255)`;
        };

        colorInput?.addEventListener('input', updatePreview);
        brightnessInput?.addEventListener('input', updatePreview);


        document.getElementById('save-config-btn')?.addEventListener('click', async () => {
            const data = {
                name: document.getElementById('cfg-name')?.value,
                latitude: parseFloat(document.getElementById('cfg-lat')?.value) || null,
                longitude: parseFloat(document.getElementById('cfg-lng')?.value) || null,
                led_enabled: document.getElementById('cfg-led-enabled')?.checked,
                led_color: document.getElementById('cfg-led-color')?.value,
                led_brightness: parseInt(document.getElementById('cfg-led-brightness')?.value),
                led_on_hour: parseInt(document.getElementById('cfg-led-on')?.value),
                led_off_hour: parseInt(document.getElementById('cfg-led-off')?.value),
            };

            try {
                this._device = await API.updateDevice(this._deviceId, data);
                Toast.success('Configuración guardada');
            } catch (err) {
                Toast.error(err.message);
            }
        });
    },
};
