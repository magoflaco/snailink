


const SnailinkMap = {
    _map: null,
    _markers: [],

    init(containerId, options = {}) {
        const container = document.getElementById(containerId);
        if (!container) return;


        const defaultLat = options.lat || -2.1894;
        const defaultLng = options.lng || -79.8891;
        const defaultZoom = options.zoom || 12;

        this._map = L.map(containerId, {
            zoomControl: true,
            attributionControl: true,
        }).setView([defaultLat, defaultLng], defaultZoom);


        L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
            subdomains: 'abcd',
            maxZoom: 19,
        }).addTo(this._map);

        return this._map;
    },

    addDeviceMarkers(devices) {
        if (!this._map) return;


        this._markers.forEach(m => m.remove());
        this._markers = [];

        const bounds = [];

        devices.forEach(device => {
            if (!device.latitude || !device.longitude) return;

            const icon = L.divIcon({
                className: 'snailink-marker',
                html: `<div class="marker-icon-inner">${device.is_online ? '🟢' : '⚪'} 🐌</div>`,
                iconSize: [40, 40],
                iconAnchor: [20, 20],
            });

            const marker = L.marker([device.latitude, device.longitude], { icon })
                .addTo(this._map);

            marker.bindPopup(`
                <div style="font-family: 'Space Mono', monospace; font-size: 12px; min-width: 160px;">
                    <strong style="font-family: 'Press Start 2P'; font-size: 8px;">${device.name}</strong>
                    <br><br>
                    <span style="font-size: 11px; color: #666;">
                        ${device.is_online ? '🟢 Online' : '⚪ Offline'}<br>
                        Modo: ${device.mode}<br>
                        Código: ${device.link_code}
                    </span>
                    <br><br>
                    <a href="#/device/${device.id}" style="font-family: 'Press Start 2P'; font-size: 7px; color: #2d5016;">
                        VER DETALLE →
                    </a>
                </div>
            `);

            this._markers.push(marker);
            bounds.push([device.latitude, device.longitude]);
        });


        if (bounds.length > 0) {
            if (bounds.length === 1) {
                this._map.setView(bounds[0], 14);
            } else {
                this._map.fitBounds(bounds, { padding: [40, 40] });
            }
        }
    },

    destroy() {
        if (this._map) {
            this._map.remove();
            this._map = null;
        }
        this._markers = [];
    },
};
