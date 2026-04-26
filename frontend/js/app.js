


const App = {
    init() {
        AppState.init();
        AppState.onChange(() => Navbar.render());

        window.addEventListener('hashchange', () => this._handleRoute());
        this._handleRoute();
    },

    navigate(path) {
        window.location.hash = '#' + path;
    },

    _handleRoute() {
        const hash = window.location.hash.replace('#', '') || '/';
        const content = document.getElementById('page-content');


        SnailinkMap.destroy();

        let html = '';
        let afterRender = null;


        if (hash === '/') {
            if (AppState.isLoggedIn()) { this.navigate('/dashboard'); return; }
            html = LandingPage.render();
            afterRender = () => LandingPage.afterRender?.();

        } else if (hash === '/login') {
            if (AppState.isLoggedIn()) { this.navigate('/dashboard'); return; }
            html = AuthPage.renderLogin();
            afterRender = () => AuthPage.afterRender();

        } else if (hash === '/register') {
            if (AppState.isLoggedIn()) { this.navigate('/dashboard'); return; }
            html = AuthPage.renderRegister();
            afterRender = () => AuthPage.afterRender();

        } else if (hash === '/about') {
            html = AboutPage.render();


        } else if (hash === '/dashboard') {
            if (!AppState.isLoggedIn()) { this.navigate('/login'); return; }
            html = DashboardPage.render();
            afterRender = () => DashboardPage.afterRender();

        } else if (hash.startsWith('/device/')) {
            if (!AppState.isLoggedIn()) { this.navigate('/login'); return; }
            const deviceId = hash.split('/')[2];
            html = DevicePage.render(deviceId);
            afterRender = () => DevicePage.afterRender(deviceId);

        } else if (hash === '/profile') {
            if (!AppState.isLoggedIn()) { this.navigate('/login'); return; }
            html = ProfilePage.render();
            afterRender = () => ProfilePage.afterRender();


        } else if (hash === '/terms') {
            html = LegalPage.renderTerms();
        } else if (hash === '/privacy') {
            html = LegalPage.renderPrivacy();
        } else if (hash === '/cookies') {
            html = LegalPage.renderCookies();


        } else {
            html = `
                <div class="auth-page">
                    <div class="card text-center" style="max-width: 380px;">
                        <div style="font-size: 56px; margin-bottom: var(--space-lg);">🐌</div>
                        <h2>Página no encontrada</h2>
                        <p class="text-muted mt-md mb-lg">
                            El caracol no pudo encontrar lo que buscas.
                        </p>
                        <a href="#/" class="btn btn-primary">Volver al inicio</a>
                    </div>
                </div>
            `;
        }

        content.innerHTML = html;
        Navbar.render();

        if (afterRender) setTimeout(afterRender, 0);
        window.scrollTo(0, 0);
    },
};


document.addEventListener('DOMContentLoaded', () => App.init());
