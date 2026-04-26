


const ProfilePage = {
    render() {
        const user = AppState.getUser();
        if (!user) return '<p class="text-center mt-xl">No autenticado</p>';

        return `
            <div class="profile-page animate-in">
                <div class="card">
                    <div class="profile-avatar">🐌</div>

                    <h1 class="text-center">Perfil</h1>
                    <p class="text-center text-muted text-small mb-lg">${user.email}</p>

                    <div class="input-group">
                        <label>Nombre de usuario</label>
                        <input type="text" class="input-field" id="profile-name"
                               value="${user.display_name || ''}" placeholder="Tu nombre">
                    </div>

                    <div class="input-group">
                        <label>Email</label>
                        <input type="email" class="input-field" value="${user.email}" disabled
                               style="opacity: 0.6;">
                    </div>

                    <div class="input-group">
                        <label>URL de avatar (opcional)</label>
                        <input type="url" class="input-field" id="profile-avatar"
                               value="${user.avatar_url || ''}" placeholder="https://...">
                    </div>

                    <button class="btn btn-primary mt-md" style="width: 100%;" id="save-profile-btn">
                        Guardar cambios
                    </button>

                    <div style="border-top: 2px dashed var(--border-color); margin-top: var(--space-xl); padding-top: var(--space-xl);">
                        <h3 class="mb-md text-alert">Zona peligrosa</h3>
                        <button class="btn btn-danger btn-sm" id="logout-btn">
                            Cerrar sesión
                        </button>
                    </div>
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

    afterRender() {
        document.getElementById('save-profile-btn')?.addEventListener('click', async () => {
            const name = document.getElementById('profile-name')?.value.trim();
            const avatar = document.getElementById('profile-avatar')?.value.trim();

            try {
                const updated = await API.updateProfile({
                    display_name: name,
                    avatar_url: avatar,
                });
                AppState.setUser(updated);
                Navbar.render();
                Toast.success('Perfil actualizado');
            } catch (err) {
                Toast.error(err.message);
            }
        });

        document.getElementById('logout-btn')?.addEventListener('click', () => {
            AppState.logout();
            Toast.info('Sesión cerrada');
            App.navigate('/');
        });
    },
};
