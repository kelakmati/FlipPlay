# FlipPlay — Frontend Web Application (Modul 6)

Aplikasi frontend berbasis HTML, CSS, dan Vanilla JavaScript (Fetch API) yang terintegrasi dengan REST API Laravel **FlipPlay**.

## Fitur Utama
1. **Autentikasi JWT (`register.html`, `login.html`):** Registrasi pengguna baru, login untuk role `user` maupun `creator`, serta penyimpanan token dan data profil di `localStorage`.
2. **Katalog & Pencarian Publik (`index.html`):** Menampilkan daftar media (`GET /api/media`) beserta pencarian berdasarkan judul.
3. **Koleksi Pengguna (`index.html`):** Pengguna yang telah login dapat menyimpan (`POST`) dan menghapus (`DELETE`) media ke daftar koleksi pribadi.
4. **Creator Studio & Route Guard (`creator-studio.html`):** Halaman khusus pengguna dengan role `creator` untuk membuat (`POST` dengan `FormData` upload thumbnail), mengedit (`POST` + `_method=PUT`), dan menghapus (`DELETE`) konten media.

## Cara Menjalankan Proyek
1. **Jalankan Backend Laravel FlipPlay:**
   ```bash
   php artisan migrate:fresh --seed
   php artisan storage:link
   php artisan serve