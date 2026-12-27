export const API_BASE_URL = 'http://localhost:8000/api';
export const PLACEHOLDER_IMG = 'https://placehold.co/600x400/1e293b/94a3b8?text=FlipPlay+Media';

export function getToken() {
    return localStorage.getItem('token');
}

export function getCurrentUser() {
    const raw = localStorage.getItem('user');
    try {
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export function setAuthSession(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
}

export function clearAuthSession() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
}

export async function apiFetch(endpoint, options = {}) {
    const token = getToken();
    const headers = {
        'Accept': 'application/json',
        ...options.headers,
    };

    if (!(options.body instanceof FormData) && options.body) {
        headers['Content-Type'] = 'application/json';
    }

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (response.status === 401) {
        clearAuthSession();
        if (document.body.dataset.page !== 'login') {
            window.location.href = 'login.html';
        }
        throw new Error('Sesi berakhir atau email/password salah.');
    }

    if (!response.ok) {
        const errorBody = await response.json().catch(() => null);
        const error = new Error(errorBody?.message || 'Terjadi kesalahan pada server');
        error.status = response.status;
        error.body = errorBody;
        throw error;
    }

    if (response.status === 204) return null;
    return response.json();
}