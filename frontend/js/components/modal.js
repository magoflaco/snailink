


const Modal = {
    show({ title, content, actions = [] }) {
        const overlay = document.createElement('div');
        overlay.className = 'modal-overlay';
        overlay.id = 'modal-overlay';

        let actionsHTML = '';
        if (actions.length > 0) {
            actionsHTML = `<div class="modal-actions">
                ${actions.map((a, i) => `
                    <button class="btn ${a.class || 'btn-outline'}" id="modal-action-${i}">
                        ${a.label}
                    </button>
                `).join('')}
            </div>`;
        }

        overlay.innerHTML = `
            <div class="modal-box animate-in">
                <div class="modal-title">${title}</div>
                <div class="modal-content">${content}</div>
                ${actionsHTML}
            </div>
        `;


        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) Modal.close();
        });

        document.body.appendChild(overlay);


        actions.forEach((a, i) => {
            const btn = document.getElementById(`modal-action-${i}`);
            if (btn && a.onClick) {
                btn.addEventListener('click', () => {
                    a.onClick();
                    if (a.closeOnClick !== false) Modal.close();
                });
            }
        });
    },

    close() {
        const overlay = document.getElementById('modal-overlay');
        if (overlay) overlay.remove();
    },

    confirm(title, message) {
        return new Promise((resolve) => {
            Modal.show({
                title,
                content: `<p>${message}</p>`,
                actions: [
                    { label: 'Cancelar', class: 'btn-outline', onClick: () => resolve(false) },
                    { label: 'Confirmar', class: 'btn-primary', onClick: () => resolve(true) },
                ],
            });
        });
    },
};
