import { getToken, getCurrentUser } from './api.js';
import { handleLogout } from './auth.js';

export function renderNavbar() {
    const navEl = document.querySelector('#nav-actions');
    if (!navEl) return;

    const token = getToken();
    const user = getCurrentUser();
    const currentPage = document.body.dataset.page;

    if (!token || !user) {
        navEl.innerHTML = `
            <a href="index.html" class="nav-link ${currentPage === 'home' ? 'active' : ''}">Katalog</a>
            <a href="login.html" class="btn btn-outline btn-sm">Login</a>
            <a href="register.html" class="btn btn-primary btn-sm">Daftar</a>
        `;
        return;
    }

    const isCreator = user.role === 'creator';
    navEl.innerHTML = `
        <a href="index.html" class="nav-link ${currentPage === 'home' ? 'active' : ''}">Katalog</a>
        ${isCreator ? `<a href="creator-studio.html" class="nav-link ${currentPage === 'creator-studio' ? 'active' : ''}">Creator Studio</a>` : ''}
        <span class="user-pill">
            ${user.name} <span class="role-badge">${user.role || 'user'}</span>
        </span>
        <button id="btn-logout" class="btn btn-danger btn-sm">Logout</button>
    `;

    document.querySelector('#btn-logout').addEventListener('click', handleLogout);
}

export function initPasswordToggles() {
    document.querySelectorAll('.toggle-password').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetInput = document.getElementById(btn.dataset.target);
            if (!targetInput) return;
            targetInput.type = targetInput.type === 'password' ? 'text' : 'password';
        });
    });
}

export function showFieldErrors(form, errors) {
    Object.entries(errors).forEach(([field, messages]) => {
        const el = form.querySelector(`#error-${field}`);
        if (el) el.textContent = messages[0];
    });
}

export function clearFieldErrors(form) {
    form.querySelectorAll('[id^="error-"]').forEach(el => el.textContent = '');
}