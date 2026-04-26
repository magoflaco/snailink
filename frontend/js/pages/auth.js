


const AuthPage = {
    _mode: 'login',
    _email: '',

    renderLogin() {
        this._mode = 'login';
        return this._renderShell();
    },

    renderRegister() {
        this._mode = 'register';
        return this._renderShell();
    },

    _renderShell() {
        return `
            <div class="auth-page">
                <div class="auth-card card animate-in">
                    <div class="auth-logo">
                        <img src="assets/img/logo.png" alt="Snailink">
                        <h2>Snailink</h2>
                    </div>
                    <div id="auth-form">
                        ${this._mode === 'register' ? this._renderRegisterForm() : this._renderLoginForm()}
                    </div>
                </div>
            </div>
        `;
    },


    _renderLoginForm() {
        return `
            <p class="text-muted text-small text-center mb-lg">Inicia sesión en tu cuenta</p>
            <div class="input-group">
                <label for="login-user">Email o usuario</label>
                <input type="text" id="login-user" class="input-field"
                       placeholder="tu@email.com o usuario" autocomplete="username">
            </div>
            <div class="input-group">
                <label for="login-pass">Contraseña</label>
                <input type="password" id="login-pass" class="input-field"
                       placeholder="••••••••" autocomplete="current-password">
            </div>
            <button class="btn btn-primary" style="width: 100%;" id="login-btn">
                Iniciar sesión →
            </button>
            <div style="display: flex; justify-content: space-between; margin-top: var(--space-md);">
                <a href="#" id="goto-forgot" class="text-small">¿Olvidaste tu contraseña?</a>
                <a href="#/register" class="text-small">Crear cuenta</a>
            </div>
        `;
    },


    _renderRegisterForm() {
        return `
            <p class="text-muted text-small text-center mb-lg">Crea tu cuenta nueva</p>
            <div class="input-group">
                <label for="reg-email">Email</label>
                <input type="email" id="reg-email" class="input-field"
                       placeholder="tu@email.com" autocomplete="email">
            </div>
            <div class="input-group">
                <label for="reg-user">Nombre de usuario</label>
                <input type="text" id="reg-user" class="input-field"
                       placeholder="snailhunter" autocomplete="username">
            </div>
            <div class="input-group">
                <label for="reg-pass">Contraseña</label>
                <input type="password" id="reg-pass" class="input-field"
                       placeholder="Mínimo 6 caracteres" autocomplete="new-password">
            </div>
            <button class="btn btn-primary" style="width: 100%;" id="register-btn">
                Crear cuenta →
            </button>
            <p class="text-center text-small mt-md">
                ¿Ya tienes cuenta? <a href="#/login">Inicia sesión</a>
            </p>
        `;
    },


    _renderVerifyForm() {
        return `
            <p class="text-center text-small mb-md">
                Código de verificación enviado a <strong>${this._email}</strong>
            </p>
            <div class="otp-input-container">
                <input type="text" class="otp-digit" maxlength="1" data-idx="0" inputmode="numeric">
                <input type="text" class="otp-digit" maxlength="1" data-idx="1" inputmode="numeric">
                <input type="text" class="otp-digit" maxlength="1" data-idx="2" inputmode="numeric">
                <input type="text" class="otp-digit" maxlength="1" data-idx="3" inputmode="numeric">
                <input type="text" class="otp-digit" maxlength="1" data-idx="4" inputmode="numeric">
                <input type="text" class="otp-digit" maxlength="1" data-idx="5" inputmode="numeric">
            </div>
            <button class="btn btn-primary" style="width: 100%;" id="verify-btn">
                Verificar email →
            </button>
            <button class="btn btn-outline mt-md" style="width: 100%;" id="back-login">
                ← Volver al login
            </button>
        `;
    },


    _renderForgotForm() {
        return `
            <p class="text-muted text-small text-center mb-lg">Recuperar contraseña</p>
            <div class="input-group">
                <label for="forgot-email">Email de tu cuenta</label>
                <input type="email" id="forgot-email" class="input-field"
                       placeholder="tu@email.com" autocomplete="email">
            </div>
            <button class="btn btn-primary" style="width: 100%;" id="forgot-btn">
                Enviar código →
            </button>
            <button class="btn btn-outline mt-md" style="width: 100%;" id="back-login-2">
                ← Volver al login
            </button>
        `;
    },


    _renderResetForm() {
        return `
            <p class="text-center text-small mb-md">
                Código enviado a <strong>${this._email}</strong>
            </p>
            <div class="otp-input-container">
                <input type="text" class="otp-digit" maxlength="1" data-idx="0" inputmode="numeric">
                <input type="text" class="otp-digit" maxlength="1" data-idx="1" inputmode="numeric">
                <input type="text" class="otp-digit" maxlength="1" data-idx="2" inputmode="numeric">
                <input type="text" class="otp-digit" maxlength="1" data-idx="3" inputmode="numeric">
                <input type="text" class="otp-digit" maxlength="1" data-idx="4" inputmode="numeric">
                <input type="text" class="otp-digit" maxlength="1" data-idx="5" inputmode="numeric">
            </div>
            <div class="input-group mt-md">
                <label for="new-pass">Nueva contraseña</label>
                <input type="password" id="new-pass" class="input-field"
                       placeholder="Mínimo 6 caracteres" autocomplete="new-password">
            </div>
            <button class="btn btn-primary" style="width: 100%;" id="reset-btn">
                Cambiar contraseña →
            </button>
        `;
    },


    afterRender() {
        if (this._mode === 'login') this._bindLogin();
        else if (this._mode === 'register') this._bindRegister();
    },

    _switchTo(mode) {
        this._mode = mode;
        const form = document.getElementById('auth-form');
        switch (mode) {
            case 'login': form.innerHTML = this._renderLoginForm(); this._bindLogin(); break;
            case 'register': form.innerHTML = this._renderRegisterForm(); this._bindRegister(); break;
            case 'verify': form.innerHTML = this._renderVerifyForm(); this._bindVerify(); break;
            case 'forgot': form.innerHTML = this._renderForgotForm(); this._bindForgot(); break;
            case 'reset': form.innerHTML = this._renderResetForm(); this._bindReset(); break;
        }
    },


    _bindLogin() {
        const btn = document.getElementById('login-btn');
        const userInput = document.getElementById('login-user');
        const passInput = document.getElementById('login-pass');

        if (!btn) return;

        const handleLogin = async () => {
            const login = userInput?.value.trim();
            const password = passInput?.value;
            if (!login || !password) { Toast.error('Completa todos los campos'); return; }

            btn.disabled = true;
            btn.textContent = 'Ingresando...';

            try {
                const res = await API.login(login, password);
                AppState.setToken(res.access_token);
                AppState.setUser(res.user);
                Toast.success('¡Bienvenido a Snailink!');
                App.navigate('/dashboard');
            } catch (err) {
                Toast.error(err.message);
                btn.disabled = false;
                btn.textContent = 'Iniciar sesión →';
            }
        };

        btn.addEventListener('click', handleLogin);
        passInput?.addEventListener('keypress', e => { if (e.key === 'Enter') handleLogin(); });
        userInput?.focus();

        document.getElementById('goto-forgot')?.addEventListener('click', (e) => {
            e.preventDefault();
            this._switchTo('forgot');
        });
    },


    _bindRegister() {
        const btn = document.getElementById('register-btn');
        if (!btn) return;

        const handleRegister = async () => {
            const email = document.getElementById('reg-email')?.value.trim();
            const username = document.getElementById('reg-user')?.value.trim();
            const password = document.getElementById('reg-pass')?.value;

            if (!email || !username || !password) { Toast.error('Completa todos los campos'); return; }
            if (username.length < 3) { Toast.error('Usuario mínimo 3 caracteres'); return; }
            if (password.length < 6) { Toast.error('Contraseña mínimo 6 caracteres'); return; }

            btn.disabled = true;
            btn.textContent = 'Creando cuenta...';

            try {
                await API.register(email, username, password);
                this._email = email;
                Toast.success('Cuenta creada. Verifica tu email.');
                this._switchTo('verify');
            } catch (err) {
                Toast.error(err.message);
                btn.disabled = false;
                btn.textContent = 'Crear cuenta →';
            }
        };

        btn.addEventListener('click', handleRegister);
        document.getElementById('reg-email')?.focus();
    },


    _bindVerify() {
        this._bindOTPInputs('verify-btn', async (code) => {
            const res = await API.verifyEmail(this._email, code);
            AppState.setToken(res.access_token);
            AppState.setUser(res.user);
            Toast.success('¡Email verificado! Bienvenido a Snailink.');
            App.navigate('/dashboard');
        });

        document.getElementById('back-login')?.addEventListener('click', () => {
            this._switchTo('login');
        });
    },


    _bindForgot() {
        const btn = document.getElementById('forgot-btn');
        if (!btn) return;

        btn.addEventListener('click', async () => {
            const email = document.getElementById('forgot-email')?.value.trim();
            if (!email) { Toast.error('Ingresa tu email'); return; }

            btn.disabled = true;
            btn.textContent = 'Enviando...';

            try {
                await API.requestReset(email);
                this._email = email;
                Toast.success('Si el email existe, recibirás un código');
                this._switchTo('reset');
            } catch (err) {
                Toast.error(err.message);
                btn.disabled = false;
                btn.textContent = 'Enviar código →';
            }
        });

        document.getElementById('back-login-2')?.addEventListener('click', () => {
            this._switchTo('login');
        });

        document.getElementById('forgot-email')?.focus();
    },


    _bindReset() {
        this._bindOTPInputs('reset-btn', async (code) => {
            const newPass = document.getElementById('new-pass')?.value;
            if (!newPass || newPass.length < 6) {
                Toast.error('Contraseña mínimo 6 caracteres');
                return;
            }
            await API.resetPassword(this._email, code, newPass);
            Toast.success('¡Contraseña actualizada! Ahora inicia sesión.');
            this._switchTo('login');
        });
    },


    _bindOTPInputs(submitBtnId, onSubmit) {
        const digits = document.querySelectorAll('.otp-digit');
        const btn = document.getElementById(submitBtnId);

        digits.forEach((input, i) => {
            input.addEventListener('input', (e) => {
                if (e.target.value && i < 5) digits[i + 1].focus();
                if (e.target.value && i === 5) btn?.focus();
            });
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Backspace' && !input.value && i > 0) digits[i - 1].focus();
            });
            input.addEventListener('paste', (e) => {
                e.preventDefault();
                const paste = (e.clipboardData || window.clipboardData).getData('text').trim();
                if (paste.length === 6 && /^\d+$/.test(paste)) {
                    digits.forEach((d, j) => { d.value = paste[j]; });
                    btn?.focus();
                }
            });
        });

        digits[0]?.focus();

        btn?.addEventListener('click', async () => {
            const code = Array.from(digits).map(d => d.value).join('');
            if (code.length !== 6) { Toast.error('Ingresa el código completo'); return; }

            btn.disabled = true;
            const originalText = btn.textContent;
            btn.textContent = 'Verificando...';

            try {
                await onSubmit(code);
            } catch (err) {
                Toast.error(err.message);
                btn.disabled = false;
                btn.textContent = originalText;
                digits.forEach(d => { d.value = ''; });
                digits[0]?.focus();
            }
        });
    },
};
