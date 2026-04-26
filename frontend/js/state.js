


const AppState = {
    _user: null,
    _token: null,
    _listeners: [],

    init() {
        this._token = localStorage.getItem('snailink_token');
        const savedUser = localStorage.getItem('snailink_user');
        if (savedUser) {
            try { this._user = JSON.parse(savedUser); } catch { this._user = null; }
        }
    },


    getToken() {
        return this._token;
    },

    setToken(token) {
        this._token = token;
        localStorage.setItem('snailink_token', token);
    },


    getUser() {
        return this._user;
    },

    setUser(user) {
        this._user = user;
        localStorage.setItem('snailink_user', JSON.stringify(user));
        this._notify();
    },

    isLoggedIn() {
        return !!this._token && !!this._user;
    },

    logout() {
        this._token = null;
        this._user = null;
        localStorage.removeItem('snailink_token');
        localStorage.removeItem('snailink_user');
        this._notify();
    },


    onChange(callback) {
        this._listeners.push(callback);
    },

    _notify() {
        this._listeners.forEach(cb => cb(this._user));
    },
};
