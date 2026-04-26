


const Navbar = {
    render() {
        const nav = document.getElementById('navbar');
        const user = AppState.getUser();
        const isLogged = AppState.isLoggedIn();

        nav.innerHTML = `
            <div class="navbar">
                <a href="#/" class="navbar-brand">
                    <img src="assets/img/logo.png" alt="Snailink">
                    <span>Snailink</span>
                </a>

                <button class="navbar-menu-btn" id="menu-toggle">☰</button>

                <div class="navbar-links" id="navbar-links">
                    ${isLogged ? `
                        <a href="#/dashboard" class="${this._isActive('/dashboard')}">Dashboard</a>
                        <a href="#/profile" class="${this._isActive('/profile')}">Perfil</a>
                        <a href="#/" onclick="AppState.logout(); App.navigate('/');" class="">Salir</a>
                    ` : `
                        <a href="#/" class="${this._isActive('/')}">Inicio</a>
                        <a href="#/login" class="${this._isActive('/login')}">Entrar</a>
                        <a href="#/register" class="${this._isActive('/register')}">Registrarse</a>
                    `}
                </div>

                ${isLogged && user ? `
                    <a href="#/profile" class="navbar-user">
                        🐌 ${user.display_name || user.username || user.email.split('@')[0]}
                    </a>
                ` : ''}
            </div>
        `;


        const toggle = document.getElementById('menu-toggle');
        const links = document.getElementById('navbar-links');
        if (toggle && links) {
            toggle.addEventListener('click', () => links.classList.toggle('open'));
        }
    },

    _isActive(path) {
        const hash = window.location.hash.replace('#', '') || '/';
        return hash === path ? 'active' : '';
    },
};
