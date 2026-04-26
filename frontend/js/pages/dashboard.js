


const DashboardPage = {
    _devices: [],
    _stats: null,

    render() {
        return `
            <div class="dashboard-page animate-in">
                <div class="dashboard-header">
                    <h1>🐌 Dashboard</h1>
                    <button class="btn btn-primary" id="link-device-btn">
                        + Vincular nodo
                    </button>
                </div>

                <div class="dashboard-stats" id="dashboard-stats">
                    <div class="stat-box">
                        <span class="stat-value" id="stat-devices">-</span>
                        <span class="stat-label">Nodos</span>
                    </div>
                    <div class="stat-box">
                        <span class="stat-value" id="stat-online">-</span>
                        <span class="stat-label">En línea</span>
                    </div>
                    <div class="stat-box">
                        <span class="stat-value" id="stat-detections">-</span>
                        <span class="stat-label">Detecciones</span>
                    </div>
                    <div class="stat-box">
                        <span class="stat-value" id="stat-alerts">-</span>
                        <span class="stat-label">Alertas</span>
                    </div>
                </div>

                <div class="dashboard-map-container">
                    <div id="dashboard-map" class="dashboard-map"></div>
                </div>

                <h2 class="mb-lg">Mis nodos</h2>
                <div class="devices-grid" id="devices-grid">
                    <div class="loading-spinner">Cargando dispositivos...</div>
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

    async afterRender() {

        document.getElementById('link-device-btn')?.addEventListener('click', () => {
            this._showLinkModal();
        });


        await Promise.all([this._loadStats(), this._loadDevices()]);
    },

    async _loadStats() {
        try {
            const stats = await API.getStats();
            this._stats = stats;
            document.getElementById('stat-devices').textContent = stats.total_devices;
            document.getElementById('stat-online').textContent = stats.online_devices;
            document.getElementById('stat-detections').textContent = stats.total_detections;
            document.getElementById('stat-alerts').textContent = stats.total_alerts;
        } catch (err) {
            console.error('Error loading stats:', err);
        }
    },

    async _loadDevices() {
        const grid = document.getElementById('devices-grid');
        try {
            this._devices = await API.getDevices();

            if (this._devices.length === 0) {
                grid.innerHTML = `
                    <div class="empty-state" style="grid-column: 1/-1;">
                        <div class="empty-state-icon">📡</div>
                        <div class="empty-state-text">No tienes nodos vinculados</div>
                        <button class="btn btn-primary" onclick="DashboardPage._showLinkModal()">
                            Vincular mi primer nodo
                        </button>
                    </div>
                `;
            } else {
                grid.innerHTML = this._devices.map(d => DeviceCard.render(d)).join('');
            }


            this._initMap();
        } catch (err) {
            grid.innerHTML = `<p class="text-alert">Error cargando dispositivos: ${err.message}</p>`;
        }
    },

    _initMap() {
        SnailinkMap.destroy();
        const devicesWithLocation = this._devices.filter(d => d.latitude && d.longitude);
        if (devicesWithLocation.length > 0) {
            SnailinkMap.init('dashboard-map');
            SnailinkMap.addDeviceMarkers(devicesWithLocation);
        } else {

            SnailinkMap.init('dashboard-map', { lat: -2.1894, lng: -79.8891, zoom: 11 });
        }
    },

    _showLinkModal() {
        Modal.show({
            title: '🔗 Vincular nodo',
            content: `
                <p class="text-small mb-md">
                    Ingresa el código de vinculación que configuraste en el nodo ESP32
                    durante la configuración inicial.
                </p>
                <div class="input-group">
                    <label for="link-code-input">Código de vinculación</label>
                    <input type="text" id="link-code-input" class="input-field"
                           placeholder="ej: SNLK-A1B2C3" autocomplete="off">
                </div>
            `,
            actions: [
                { label: 'Cancelar', class: 'btn-outline', onClick: () => {} },
                {
                    label: 'Vincular',
                    class: 'btn-primary',
                    closeOnClick: false,
                    onClick: async () => {
                        const input = document.getElementById('link-code-input');
                        const code = input?.value.trim();
                        if (!code) {
                            Toast.error('Ingresa un código');
                            return;
                        }
                        try {
                            await API.linkDevice(code);
                            Toast.success('¡Nodo vinculado correctamente!');
                            Modal.close();
                            await this._loadDevices();
                            await this._loadStats();
                        } catch (err) {
                            Toast.error(err.message);
                        }
                    },
                },
            ],
        });

        setTimeout(() => document.getElementById('link-code-input')?.focus(), 100);
    },
};
