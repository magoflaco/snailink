


const DeviceCard = {
    render(device) {
        const statusBadge = device.is_online
            ? '<span class="badge badge-online">● Online</span>'
            : '<span class="badge badge-offline">● Offline</span>';

        const lastSeen = device.last_seen
            ? this._timeAgo(new Date(device.last_seen))
            : 'Nunca';

        const modeBadge = device.mode === 'stream'
            ? '<span class="badge badge-alert">📡 Stream</span>'
            : '<span class="badge badge-online">📷 Captura</span>';

        return `
            <div class="device-card" onclick="App.navigate('/device/${device.id}')">
                <div class="device-card-header">
                    <div>
                        <div class="device-card-name">🐌 ${device.name}</div>
                    </div>
                    ${statusBadge}
                </div>
                <div class="device-card-info">
                    📍 ${device.latitude ? `${device.latitude.toFixed(4)}, ${device.longitude.toFixed(4)}` : 'Sin ubicación'}
                </div>
                <div class="device-card-info">
                    🔗 Código: <strong>${device.link_code}</strong>
                </div>
                <div class="device-card-footer">
                    <span>🕐 ${lastSeen}</span>
                    ${modeBadge}
                </div>
            </div>
        `;
    },

    _timeAgo(date) {
        const seconds = Math.floor((new Date() - date) / 1000);
        if (seconds < 60) return 'Hace un momento';
        if (seconds < 3600) return `Hace ${Math.floor(seconds / 60)} min`;
        if (seconds < 86400) return `Hace ${Math.floor(seconds / 3600)} h`;
        return `Hace ${Math.floor(seconds / 86400)} días`;
    },
};
