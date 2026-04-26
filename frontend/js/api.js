


const API = {
    BASE_URL: 'http://localhost:8000',

    async request(endpoint, options = {}) {
        const url = `${this.BASE_URL}${endpoint}`;
        const token = AppState.getToken();

        const headers = { ...options.headers };
        if (token) headers['Authorization'] = `Bearer ${token}`;
        if (options.body && !(options.body instanceof FormData)) {
            headers['Content-Type'] = 'application/json';
        }

        try {
            const response = await fetch(url, { ...options, headers });

            if (response.status === 401) {
                AppState.logout();
                window.location.hash = '#/login';
                throw new Error('Sesión expirada');
            }

            if (!response.ok) {
                const error = await response.json().catch(() => ({}));
                throw new Error(error.detail || `Error ${response.status}`);
            }

            return await response.json();
        } catch (err) {
            if (err.message === 'Failed to fetch') {
                throw new Error('No se pudo conectar con el servidor');
            }
            throw err;
        }
    },


    async register(email, username, password) {
        return this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ email, username, password }),
        });
    },

    async verifyEmail(email, code) {
        return this.request('/auth/verify-email', {
            method: 'POST',
            body: JSON.stringify({ email, code }),
        });
    },

    async login(login, password) {
        return this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ login, password }),
        });
    },

    async requestReset(email) {
        return this.request('/auth/request-reset', {
            method: 'POST',
            body: JSON.stringify({ email }),
        });
    },

    async resetPassword(email, code, newPassword) {
        return this.request('/auth/reset-password', {
            method: 'POST',
            body: JSON.stringify({ email, code, new_password: newPassword }),
        });
    },

    async getMe() {
        return this.request('/auth/me');
    },


    async linkDevice(linkCode) {
        return this.request('/devices/link', {
            method: 'POST',
            body: JSON.stringify({ link_code: linkCode }),
        });
    },

    async getDevices() {
        return this.request('/devices');
    },

    async getDevice(id) {
        return this.request(`/devices/${id}`);
    },

    async updateDevice(id, data) {
        return this.request(`/devices/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    },

    async unlinkDevice(id) {
        return this.request(`/devices/${id}/unlink`, { method: 'DELETE' });
    },

    async resetDevice(id) {
        return this.request(`/devices/${id}/reset`, { method: 'POST' });
    },


    async getDetections(deviceId, { limit = 50, offset = 0, alertsOnly = false } = {}) {
        const params = new URLSearchParams({
            limit: limit.toString(),
            offset: offset.toString(),
            alerts_only: alertsOnly.toString(),
        });
        return this.request(`/detections/${deviceId}?${params}`);
    },

    async getDetectionSummary(deviceId) {
        return this.request(`/detections/${deviceId}/summary`);
    },


    getStreamUrl(deviceId) {
        const token = AppState.getToken();
        return `${this.BASE_URL}/stream/${deviceId}?token=${token}`;
    },

    async setDeviceMode(deviceId, mode) {
        return this.request(`/stream/${deviceId}/mode?mode=${mode}`, { method: 'POST' });
    },


    async updateProfile(data) {
        return this.request('/users/me', {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    },

    async getStats() {
        return this.request('/users/me/stats');
    },


    getPhotoUrl(filename) {
        return `${this.BASE_URL}/photos/${filename}`;
    },
};
