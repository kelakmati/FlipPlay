import { apiFetch, getToken, setAuthSession, clearAuthSession } from './api.js';
import { showFieldErrors, clearFieldErrors } from './ui.js';

export async function handleLogout() {
    try {
        await apiFetch('/auth/logout', { method: 'POST' });
    } catch {
        // Tetap hapus sesi lokal meskipun server error
    } finally {
        clearAuthSession();
        window.location.href = 'login.html';
    }
}

export function initLoginPage() {
    if (getToken()) {
        window.location.href = 'index.html';
        return;
    }

    const form = document.querySelector('#login-form');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = form.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.textContent = 'Memproses...';
        clearFieldErrors(form);

        try {
            const payload = Object.fromEntries(new FormData(form).entries());
            const result = await apiFetch('/auth/login', {
                method: 'POST',
                body: JSON.stringify(payload),
            });

            setAuthSession(result.token, result.user);
            window.location.href = result.user?.role === 'creator' ? 'creator-studio.html' : 'index.html';
        } catch (error) {
            if (error.status === 422 && error.body?.errors) {
                showFieldErrors(form, error.body.errors);
            } else {
                alert(`Login gagal: ${error.message}`);
            }
        } finally {
            btn.disabled = false;
            btn.textContent = 'Masuk';
        }
    });
}

export function initRegisterPage() {
    if (getToken()) {
        window.location.href = 'index.html';
        return;
    }

    const form = document.querySelector('#register-form');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = form.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.textContent = 'Mendaftarkan...';
        clearFieldErrors(form);

        try {
            const payload = Object.fromEntries(new FormData(form).entries());
            await apiFetch('/auth/register', {
                method: 'POST',
                body: JSON.stringify(payload),
            });

            alert('Registrasi berhasil! Silakan login dengan akun barumu.');
            window.location.href = 'login.html';
        } catch (error) {
            if (error.status === 422 && error.body?.errors) {
                showFieldErrors(form, error.body.errors);
            } else {
                alert(`Registrasi gagal: ${error.message}`);
            }
        } finally {
            btn.disabled = false;
            btn.textContent = 'Daftar Sekarang';
        }
    });
}