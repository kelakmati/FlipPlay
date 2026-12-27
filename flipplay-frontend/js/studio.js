import { apiFetch, getToken, getCurrentUser, PLACEHOLDER_IMG } from './api.js';
import { renderNavbar, showFieldErrors, clearFieldErrors } from './ui.js';

let cachedStudioMedia = [];

export async function initCreatorStudio() {
    const token = getToken();
    const user = getCurrentUser();

    if (!token || !user) {
        window.location.href = 'login.html';
        return;
    }

    if (user.role !== 'creator') {
        alert('Akses ditolak! Halaman ini khusus untuk role Creator.');
        window.location.href = 'index.html';
        return;
    }

    renderNavbar();
    await loadStudioMedia();

    document.querySelector('#media-form').addEventListener('submit', handleSaveMedia);
    document.querySelector('#btn-cancel-edit').addEventListener('click', resetStudioForm);
}

async function loadStudioMedia() {
    const listEl = document.querySelector('#studio-media-list');
    const statusEl = document.querySelector('#studio-status');

    statusEl.style.display = 'block';
    statusEl.textContent = 'Memuat daftar media studio...';
    listEl.innerHTML = '';

    try {
        const result = await apiFetch('/media');
        cachedStudioMedia = result.data || [];

        if (cachedStudioMedia.length === 0) {
            statusEl.textContent = 'Belum ada konten media. Silakan publikasikan media pertama!';
            return;
        }

        statusEl.style.display = 'none';
        listEl.innerHTML = cachedStudioMedia.map(item => `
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
                        <button class="btn btn-warning btn-sm" style="flex:1;" onclick="startEditMedia(${item.id})">Edit</button>
                        <button class="btn btn-danger btn-sm" style="flex:1;" onclick="deleteStudioMedia(${item.id})">Hapus</button>
                    </div>
                </div>
            </article>
        `).join('');
    } catch (error) {
        statusEl.textContent = `Gagal memuat media: ${error.message}`;
    }
}

async function handleSaveMedia(e) {
    e.preventDefault();
    const form = e.target;
    const saveBtn = document.querySelector('#btn-save-media');
    const editId = document.querySelector('#edit-media-id').value;
    const isEdit = Boolean(editId);

    saveBtn.disabled = true;
    saveBtn.textContent = isEdit ? 'Menyimpan Perubahan...' : 'Mengunggah...';
    clearFieldErrors(form);

    try {
        const formData = new FormData(form);
        const fileInput = form.querySelector('#thumbnail');
        if (!fileInput.files || fileInput.files.length === 0) {
            formData.delete('thumbnail');
        }

        let endpoint = '/creator-studio/media';
        if (isEdit) {
            endpoint = `/creator-studio/media/${editId}`;
            formData.append('_method', 'PUT');
        }

        await apiFetch(endpoint, { method: 'POST', body: formData });
        resetStudioForm();
        await loadStudioMedia();
    } catch (error) {
        if (error.status === 422 && error.body?.errors) {
            showFieldErrors(form, error.body.errors);
        } else if (error.status === 403) {
            alert('Akses ditolak (403): Hanya Creator yang dapat mengelola media.');
        } else {
            alert(`Gagal menyimpan media: ${error.message}`);
        }
    } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = document.querySelector('#edit-media-id').value ? 'Simpan Perubahan' : 'Publikasikan Media';
    }
}

window.startEditMedia = (id) => {
    const media = cachedStudioMedia.find(m => m.id === id);
    if (!media) return;

    document.querySelector('#edit-media-id').value = media.id;
    document.querySelector('#title').value = media.title;
    document.querySelector('#type').value = media.type;
    document.querySelector('#genre').value = media.genre;
    document.querySelector('#release_year').value = media.release_year || '';
    document.querySelector('#description').value = media.description || '';

    document.querySelector('#form-heading').textContent = `Edit Media: ${media.title}`;
    document.querySelector('#btn-save-media').textContent = 'Simpan Perubahan';
    document.querySelector('#btn-cancel-edit').style.display = 'inline-flex';
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

function resetStudioForm() {
    const form = document.querySelector('#media-form');
    form.reset();
    clearFieldErrors(form);
    document.querySelector('#edit-media-id').value = '';
    document.querySelector('#form-heading').textContent = 'Tambah Media Baru';
    document.querySelector('#btn-save-media').textContent = 'Publikasikan Media';
    document.querySelector('#btn-cancel-edit').style.display = 'none';
}

window.deleteStudioMedia = async (id) => {
    if (!confirm('Yakin ingin menghapus konten media ini secara permanen?')) return;
    try {
        await apiFetch(`/creator-studio/media/${id}`, { method: 'DELETE' });
        await loadStudioMedia();
    } catch (error) {
        if (error.status === 403) {
            alert('Akses ditolak (403): Hanya Creator yang dapat menghapus media.');
        } else {
            alert(`Gagal menghapus media: ${error.message}`);
        }
    }
};