import { apiFetch, getToken, getCurrentUser, PLACEHOLDER_IMG } from './api.js';
import { renderNavbar } from './ui.js';

export async function initHomePage() {
    renderNavbar();
    const user = getCurrentUser();
    const token = getToken();

    await loadPublicMedia();

    document.querySelector('#search-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const keyword = document.querySelector('#search-input').value.trim();
        loadPublicMedia(keyword);
    });

    if (token && user) {
        document.querySelector('#my-collection-section').style.display = 'block';
        await loadUserCollection(user.id);
    }
}

export async function loadPublicMedia(search = '') {
    const gridEl = document.querySelector('#media-grid');
    const statusEl = document.querySelector('#status-message');
    const isLoggedIn = !!getToken() && !!getCurrentUser();

    statusEl.style.display = 'block';
    statusEl.textContent = 'Memuat katalog media...';
    gridEl.innerHTML = '';

    try {
        const query = search ? `?search=${encodeURIComponent(search)}` : '';
        const result = await apiFetch(`/media${query}`);
        const mediaList = result.data || [];

        if (mediaList.length === 0) {
            statusEl.textContent = 'Tidak ada media yang ditemukan.';
            return;
        }

        statusEl.style.display = 'none';
        gridEl.innerHTML = mediaList.map(item => `
            <article class="media-card">
                <img src="${item.thumbnail_url || PLACEHOLDER_IMG}" alt="${item.title}" class="media-thumb">
                <div class="media-body">
                    <div class="media-meta">
                        <span class="tag">${item.type}</span>
                        <span class="tag">${item.genre}</span>
                        ${item.release_year ? `<span class="tag">${item.release_year}</span>` : ''}
                    </div>
                    <h3 class="media-title">${item.title}</h3>
                    <p class="media-desc">${item.description || 'Tidak ada deskripsi.'}</p>
                    <div class="media-actions">
                        ${isLoggedIn ? `<button class="btn btn-primary btn-sm btn-full" onclick="addToCollection(${item.id})">+ Simpan ke Koleksi</button>` : ''}
                    </div>
                </div>
            </article>
        `).join('');
    } catch (error) {
        statusEl.textContent = `Gagal memuat katalog: ${error.message}`;
    }
}

export async function loadUserCollection(userId) {
    const gridEl = document.querySelector('#collection-grid');
    const statusEl = document.querySelector('#collection-status');

    statusEl.style.display = 'block';
    statusEl.textContent = 'Memuat koleksi tersimpan...';
    gridEl.innerHTML = '';

    try {
        const result = await apiFetch(`/users/${userId}/collection`);
        const userData = result.data || result;

        let savedMedia = [];
        if (Array.isArray(userData)) {
            savedMedia = userData;
        } else if (userData && typeof userData === 'object') {
            savedMedia = Object.values(userData).find(val => Array.isArray(val)) || [];
        }

        if (savedMedia.length === 0) {
            statusEl.textContent = 'Kamu belum menyimpan media apa pun ke koleksi.';
            return;
        }

        statusEl.style.display = 'none';
        gridEl.innerHTML = savedMedia.map(item => `
            <article class="media-card">
                <img src="${item.thumbnail_url || (item.thumbnail ? `http://localhost:8000/storage/${item.thumbnail}` : PLACEHOLDER_IMG)}" alt="${item.title}" class="media-thumb">
                <div class="media-body">
                    <div class="media-meta">
                        <span class="tag">${item.type}</span>
                        <span class="tag">${item.genre}</span>
                        ${item.release_year ? `<span class="tag">${item.release_year}</span>` : ''}
                    </div>
                    <h3 class="media-title">${item.title}</h3>
                    <p class="media-desc">${item.description || 'Tidak ada deskripsi.'}</p>
                    <div class="media-actions">
                        <button class="btn btn-danger btn-sm btn-full" onclick="removeFromCollection(${item.id})">Hapus dari Koleksi</button>
                    </div>
                </div>
            </article>
        `).join('');
    } catch (error) {
        statusEl.textContent = `Gagal memuat koleksi: ${error.message}`;
    }
}

window.addToCollection = async (mediaId) => {
    const user = getCurrentUser();
    if (!user) return;
    try {
        await apiFetch(`/users/${user.id}/collection`, {
            method: 'POST',
            body: JSON.stringify({ media_id: mediaId }),
        });
        alert('Media berhasil ditambahkan ke koleksi!');
        loadUserCollection(user.id);
    } catch (error) {
        alert(error.message);
    }
};

window.removeFromCollection = async (mediaId) => {
    const user = getCurrentUser();
    if (!user || !confirm('Hapus media ini dari koleksimu?')) return;
    try {
        await apiFetch(`/users/${user.id}/collection/${mediaId}`, { method: 'DELETE' });
        loadUserCollection(user.id);
    } catch (error) {
        alert(`Gagal menghapus: ${error.message}`);
    }
};