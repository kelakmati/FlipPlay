import { apiFetch, getToken, getCurrentUser, PLACEHOLDER_IMG } from './api.js';
import { renderNavbar } from './ui.js';

const RATING_LABELS = {
    1: '1 — Sangat buruk',
    2: '2 — Buruk',
    3: '3 — Cukup',
    4: '4 — Baik',
    5: '5 — Sangat baik',
};

let userRatingsByMedia = new Map();
let userRatingsById = new Map();
let currentMediaList = [];
let currentSearchKeyword = '';

function escapeHtml(value) {
    return String(value ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

export async function initHomePage() {
    renderNavbar();
    const user = getCurrentUser();
    const token = getToken();

    initRatingModal();

    if (token && user) {
        document.querySelector('#my-collection-section').style.display = 'block';
        document.querySelector('#my-ratings-section').style.display = 'block';
        await loadUserRatings();
        await loadPublicMedia();
        await loadUserCollection(user.id);
    } else {
        await loadPublicMedia();
    }

    document.querySelector('#search-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const keyword = document.querySelector('#search-input').value.trim();
        currentSearchKeyword = keyword;
        loadPublicMedia(keyword);
    });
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
        currentMediaList = mediaList;

        if (mediaList.length === 0) {
            statusEl.textContent = 'Tidak ada media yang ditemukan.';
            return;
        }

        statusEl.style.display = 'none';
        gridEl.innerHTML = mediaList.map(item => {
            const existingRating = isLoggedIn ? userRatingsByMedia.get(item.id) : null;
            return `
            <article class="media-card">
                <img src="${item.thumbnail_url || PLACEHOLDER_IMG}" alt="${escapeHtml(item.title)}" class="media-thumb">
                <div class="media-body">
                    <div class="media-meta">
                        <span class="tag">${escapeHtml(item.type)}</span>
                        <span class="tag">${escapeHtml(item.genre)}</span>
                        ${item.release_year ? `<span class="tag">${escapeHtml(item.release_year)}</span>` : ''}
                    </div>
                    <h3 class="media-title">${escapeHtml(item.title)}</h3>
                    <p class="media-desc">${escapeHtml(item.description || 'Tidak ada deskripsi.')}</p>
                    <div class="media-actions" style="flex-direction: column;">
                        ${isLoggedIn ? `<button class="btn btn-primary btn-sm btn-full" onclick="addToCollection(${item.id})">+ Simpan ke Koleksi</button>` : ''}
                        ${isLoggedIn ? (
                            existingRating
                                ? `<button class="btn btn-warning btn-sm btn-full" onclick="openRatingModal(${item.id})">★ Ubah Rating (${existingRating.score}/5)</button>`
                                : `<button class="btn btn-outline btn-sm btn-full" onclick="openRatingModal(${item.id})">★ Beri Rating</button>`
                        ) : ''}
                    </div>
                </div>
            </article>
        `;
        }).join('');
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

export async function loadUserRatings() {
    const gridEl = document.querySelector('#ratings-grid');
    const statusEl = document.querySelector('#ratings-status');

    statusEl.style.display = 'block';
    statusEl.textContent = 'Memuat daftar rating pribadi...';
    gridEl.innerHTML = '';

    try {
        const result = await apiFetch('/ratings');
        const ratings = result.data || [];

        userRatingsByMedia = new Map();
        userRatingsById = new Map();
        ratings.forEach(r => {
            userRatingsByMedia.set(r.media_id, r);
            userRatingsById.set(r.id, r);
        });

        if (ratings.length === 0) {
            statusEl.textContent = 'Kamu belum memberikan rating untuk media apa pun.';
            return;
        }

        statusEl.style.display = 'none';
        gridEl.innerHTML = ratings.map(rating => {
            const media = rating.media || {};
            const thumb = media.thumbnail_url || (media.thumbnail ? `http://localhost:8000/storage/${media.thumbnail}` : PLACEHOLDER_IMG);
            const stars = '★'.repeat(rating.score) + '☆'.repeat(5 - rating.score);
            return `
            <article class="media-card">
                <img src="${thumb}" alt="${escapeHtml(media.title || 'Media')}" class="media-thumb">
                <div class="media-body">
                    <div class="rating-badge" title="${escapeHtml(RATING_LABELS[rating.score] || '')}">
                        <span>${stars}</span>
                        <span>${rating.score}/5</span>
                    </div>
                    <h3 class="media-title">${escapeHtml(media.title || 'Media tidak tersedia')}</h3>
                    <div class="media-meta">
                        ${media.type ? `<span class="tag">${escapeHtml(media.type)}</span>` : ''}
                        ${media.genre ? `<span class="tag">${escapeHtml(media.genre)}</span>` : ''}
                    </div>
                    <p class="rating-review-text">${rating.review ? `"${escapeHtml(rating.review)}"` : 'Tanpa ulasan tertulis.'}</p>
                    <div class="media-actions">
                        <button class="btn btn-warning btn-sm" style="flex: 1;" onclick="editRatingById(${rating.id})">Ubah</button>
                        <button class="btn btn-danger btn-sm" style="flex: 1;" onclick="deleteRating(${rating.id})">Hapus</button>
                    </div>
                </div>
            </article>
        `;
        }).join('');
    } catch (error) {
        statusEl.textContent = `Gagal memuat rating: ${error.message}`;
    }
}

function setSelectedScore(score) {
    const scoreInput = document.querySelector('#rating-score');
    const labelEl = document.querySelector('#rating-label');
    scoreInput.value = String(score);

    document.querySelectorAll('#star-picker .star-btn').forEach(btn => {
        const val = Number(btn.dataset.value);
        btn.classList.toggle('active', val <= score);
    });

    labelEl.textContent = RATING_LABELS[score] || 'Pilih nilai rating (1–5)';
}

function clearRatingErrors() {
    document.querySelector('#rating-score-error').textContent = '';
    document.querySelector('#rating-review-error').textContent = '';
}

function closeRatingModal() {
    document.querySelector('#rating-modal').style.display = 'none';
    document.querySelector('#rating-form').reset();
    document.querySelector('#rating-id').value = '';
    document.querySelector('#rating-media-id').value = '';
    setSelectedScore(0);
    clearRatingErrors();
}

function initRatingModal() {
    const modal = document.querySelector('#rating-modal');
    if (!modal) return;

    document.querySelector('#rating-modal-close').addEventListener('click', closeRatingModal);
    document.querySelector('#rating-cancel-btn').addEventListener('click', closeRatingModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeRatingModal();
    });

    document.querySelectorAll('#star-picker .star-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            setSelectedScore(Number(btn.dataset.value));
            document.querySelector('#rating-score-error').textContent = '';
        });
    });

    document.querySelector('#rating-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        clearRatingErrors();

        const ratingId = document.querySelector('#rating-id').value;
        const mediaId = Number(document.querySelector('#rating-media-id').value);
        const score = Number(document.querySelector('#rating-score').value);
        const review = document.querySelector('#rating-review').value.trim();
        const submitBtn = document.querySelector('#rating-submit-btn');

        if (!Number.isInteger(score) || score < 1 || score > 5) {
            document.querySelector('#rating-score-error').textContent = 'Pilih nilai rating bilangan bulat antara 1 sampai 5.';
            return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = 'Menyimpan...';

        try {
            if (ratingId) {
                await apiFetch(`/ratings/${ratingId}`, {
                    method: 'PATCH',
                    body: JSON.stringify({
                        score,
                        review: review || null,
                    }),
                });
                alert('Rating berhasil diperbarui!');
            } else {
                await apiFetch('/ratings', {
                    method: 'POST',
                    body: JSON.stringify({
                        media_id: mediaId,
                        score,
                        review: review || null,
                    }),
                });
                alert('Rating berhasil ditambahkan!');
            }

            closeRatingModal();
            await loadUserRatings();
            await loadPublicMedia(currentSearchKeyword);
        } catch (error) {
            const errors = error.body?.errors;
            if (error.status === 422 && errors) {
                if (errors.score) {
                    document.querySelector('#rating-score-error').textContent = errors.score[0];
                }
                if (errors.review) {
                    document.querySelector('#rating-review-error').textContent = errors.review[0];
                }
            } else {
                alert(error.message);
            }
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Simpan Rating';
        }
    });
}

window.openRatingModal = (mediaId) => {
    const existing = userRatingsByMedia.get(mediaId);
    const media = currentMediaList.find(m => m.id === mediaId) || existing?.media;
    const modal = document.querySelector('#rating-modal');

    clearRatingErrors();
    document.querySelector('#rating-media-id').value = String(mediaId);
    document.querySelector('#rating-media-name').textContent = media ? media.title : `Media #${mediaId}`;

    if (existing) {
        document.querySelector('#rating-modal-title').textContent = 'Ubah Rating';
        document.querySelector('#rating-id').value = String(existing.id);
        document.querySelector('#rating-review').value = existing.review || '';
        setSelectedScore(existing.score);
    } else {
        document.querySelector('#rating-modal-title').textContent = 'Beri Rating';
        document.querySelector('#rating-id').value = '';
        document.querySelector('#rating-review').value = '';
        setSelectedScore(0);
    }

    modal.style.display = 'flex';
};

window.editRatingById = (ratingId) => {
    const existing = userRatingsById.get(ratingId);
    if (!existing) return;
    window.openRatingModal(existing.media_id);
};

window.deleteRating = async (ratingId) => {
    if (!confirm('Hapus rating ini?')) return;
    try {
        await apiFetch(`/ratings/${ratingId}`, { method: 'DELETE' });
        alert('Rating berhasil dihapus.');
        await loadUserRatings();
        await loadPublicMedia(currentSearchKeyword);
    } catch (error) {
        alert(`Gagal menghapus rating: ${error.message}`);
    }
};