<div align="center">

# 🎬📖 FlipPlay

**Platform hiburan digital terpadu yang menggabungkan *streaming* video (anime, drama) dan *digital reading* (manga, light novel) dalam satu aplikasi web.**

[![Laravel](https://img.shields.io/badge/Laravel-12-FF2D20?style=for-the-badge&logo=laravel&logoColor=white)](https://laravel.com)
[![PHP](https://img.shields.io/badge/PHP-8.2%2B-777BB4?style=for-the-badge&logo=php&logoColor=white)](https://www.php.net)
[![MySQL](https://img.shields.io/badge/MySQL-Database-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![JWT](https://img.shields.io/badge/Auth-JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)](https://jwt.io)

*Dikembangkan untuk Praktikum Pemrograman Web (Modul 1–6) & Ujian Akhir Praktikum (UAP)*  
*Laboratorium Informatika — Universitas Muhammadiyah Malang*

[Fitur](#-fitur-utama) • [Struktur Folder](#-struktur-folder) • [Instalasi](#-cara-menjalankan-proyek) • [API Docs](#-dokumentasi-endpoint-api) • [Postman](#-pengujian-api-postman)

</div>

---

## ✨ Fitur Utama

| Fitur | Deskripsi |
| :--- | :--- |
| 🎨 **Landing Page & Vibe Grid** | Antarmuka responsif (*desktop, tablet, mobile*) dengan HTML5 semantik dan Tailwind CSS v4. |
| 🔍 **Unified Search** | Pencarian dan filter konten berdasarkan judul secara *real-time*. |
| 🌈 **Aura-Based Discovery** | Penyaringan konten berdasarkan kategori atau suasana (*vibe*) tertentu. |
| 🔐 **Autentikasi JWT** | *Register*, *Login*, *Me*, dan *Logout* dengan token di `localStorage` (`Authorization: Bearer <token>`) serta *auto-logout* saat `401`. |
| 🛡️ **RBAC & Creator Studio** | Pemisahan akses `user` dan `creator` (*route guard* di frontend & middleware `CheckRole` di backend). |
| 🛠️ **Manajemen Konten (CRUD)** | Role `creator` dapat menambah, mengubah, dan menghapus media lengkap dengan validasi *error* per *field* (`422`). |
| 🖼️ **Upload & Public Storage** | Unggah cover/thumbnail via `FormData` (`multipart/form-data`), tersimpan di `storage/app/public/media`. |
| 📚 **Koleksi Media Pribadi** | Tambah, lihat, dan hapus media dari koleksi pribadi pengguna (relasi *many-to-many* Eloquent). |
| ⭐ **Rating Media Pribadi** | Pengguna dapat menambahkan, melihat daftar pribadi, mengubah, dan menghapus rating (1–5) beserta ulasan opsional pada tiap media. |

---

## 🆕 Pembaruan Fitur: Rating Media Pribadi

### Apa Saja yang Diperbarui?
- **Backend (`flipplay-backend/`):**
  - Migrasi tabel baru `ratings` (`database/migrations/2026_12_28_000001_create_ratings_table.php`) dengan relasi *foreign key* ke `users` (`user_id`) dan `media` (`media_id`) serta *unique constraint* pada `(user_id, media_id)`.
  - Model `Rating` (`app/Models/Rating.php`) beserta relasi `ratings()` pada model `User` dan `Media`.
  - Controller `RatingController` (`app/Http/Controllers/Api/RatingController.php`) dan resource `RatingResource` (`app/Http/Resources/RatingResource.php`).
  - Route terproteksi JWT di `routes/api.php` (`/api/ratings`).
- **Frontend (`flipplay-frontend/`):**
  - Section **⭐ Rating Pribadi Saya** dan modal tambah/ubah rating di `index.html`.
  - Integrasi API rating (tambah, lihat pribadi, ubah, hapus) di `js/media.js` dan styling di `style.css`.
- **Perbaikan Path Storage:**
  - Symlink `flipplay-backend/public/storage` diperbarui agar mengarah ke `flipplay-backend/storage/app/public` sehingga gambar media tampil kembali.

### Fungsi & Aturan Bisnis (*Business Rules*)
1. **Menambahkan Rating** — Pengguna yang sudah login dapat memberi rating pada tiap media dengan nilai **bilangan bulat 1 sampai 5** (1: Sangat buruk, 2: Buruk, 3: Cukup, 4: Baik, 5: Sangat baik) serta ulasan singkat opsional.
2. **Melihat Rating Pribadi** — Pengguna dapat melihat daftar rating yang pernah diberikan beserta info media terkait melalui section **Rating Pribadi Saya**.
3. **Mengubah Rating** — Pengguna dapat memperbarui nilai rating dan ulasan yang sebelumnya pernah diberikan (baik dari katalog media maupun dari daftar rating pribadi).
4. **Menghapus Rating** — Pengguna dapat menghapus rating miliknya sendiri.
5. **Validasi & Keamanan:**
   - Nilai selain bilangan bulat 1–5 ditolak (`422 Unprocessable Content`).
   - Setiap pengguna hanya bisa memberi **1 rating per media**; penambahan duplikat ditolak (`409 Conflict`).
   - Identitas pengguna diambil otomatis dari token JWT (`auth('api')->id()`).
   - Pengguna hanya dapat melihat, mengubah, dan menghapus rating miliknya sendiri (`403 Forbidden` jika mencoba mengakses milik orang lain).
   - Tidak menyertakan perhitungan rata-rata rating, statistik, maupun peringkat media.

### Cara Menjalankan Fitur Rating
1. **Pastikan MySQL (Laragon) aktif** dan nama database di `flipplay-backend/.env` sudah sesuai (misalnya `flipplay_api`).
2. **Jalankan migrasi database** dari folder `flipplay-backend`:
   ```bash
   cd flipplay-backend
   php artisan migrate
   ```
   *(Opsional, jika gambar upload tidak muncul, jalankan ulang `php artisan storage:link`.)*
3. **Jalankan backend & frontend:**
   - Backend: `php artisan serve` di dalam `flipplay-backend/` (`http://localhost:8000`).
   - Frontend: buka `flipplay-frontend/index.html` dengan **Live Server**.
4. **Gunakan fitur di aplikasi:**
   - Login sebagai user (misalnya `user@flipplay.test` / `password123`).
   - Klik **★ Beri Rating** pada salah satu kartu media di katalog untuk menambahkan rating (1–5) dan ulasan opsional.
   - Lihat daftar rating di section **⭐ Rating Pribadi Saya** di bagian bawah halaman.
   - Gunakan tombol **Ubah** (atau **★ Ubah Rating** di katalog) untuk mengedit, dan tombol **Hapus** untuk menghapus rating milikmu.

---

## 🧰 Teknologi yang Digunakan

- **Frontend:** HTML5 Semantik, CSS / Tailwind CSS v4, JavaScript (ES6+, Fetch API)
- **Backend:** PHP 8.2+, Laravel 12, Eloquent ORM, `tymon/jwt-auth`
- **Database:** MySQL / SQLite
- **Tools:** Composer, Node.js & NPM, Postman, Git & GitHub, Laragon

---

## 📂 Struktur Folder

```text
flipplay-api/
├── flipplay-backend/                          # Project Laravel 12 REST API
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/
│   │   │   │   ├── Api/
│   │   │   │   │   ├── MediaController.php            # CRUD & upload thumbnail media
│   │   │   │   │   ├── RatingController.php           # CRUD rating pribadi user
│   │   │   │   │   └── UserCollectionController.php   # Koleksi pribadi user (attach/detach)
│   │   │   │   ├── AuthController.php                 # Register, Login, Me, Logout (JWT)
│   │   │   │   └── Controller.php
│   │   │   ├── Middleware/
│   │   │   │   └── CheckRole.php                      # Otorisasi role (khusus 'creator')
│   │   │   ├── Requests/
│   │   │   │   ├── StoreMediaRequest.php              # Validasi tambah media (422)
│   │   │   │   └── UpdateMediaRequest.php             # Validasi edit media (422)
│   │   │   └── Resources/
│   │   │       ├── MediaResource.php                  # Format JSON output media
│   │   │       ├── RatingResource.php                 # Format JSON output rating & media
│   │   │       └── UserResource.php                   # Format JSON output user & koleksi
│   │   ├── Models/
│   │   │   ├── Media.php                              # Model tabel media
│   │   │   ├── Rating.php                             # Model tabel ratings
│   │   │   └── User.php                               # Model tabel users
│   │   └── Providers/
│   │       └── AppServiceProvider.php
│   ├── bootstrap/                             # Konfigurasi awal & middleware
│   ├── config/                                # auth, cors, filesystems, jwt, dll.
│   ├── database/
│   │   ├── factories/                         # UserFactory.php
│   │   ├── migrations/                        # Skema tabel & relasi
│   │   └── seeders/                           # CreatorSeeder.php, DatabaseSeeder.php
│   ├── public/                                # Entry point publik & symlink `storage`
│   ├── resources/                             # Aset & view bawaan Laravel
│   ├── routes/
│   │   ├── api.php                            # Daftar seluruh endpoint REST API
│   │   ├── console.php
│   │   └── web.php
│   ├── storage/app/public/media/              # Lokasi penyimpanan file thumbnail
│   ├── tests/                                 # Pengujian otomatis
│   ├── .env.example                           # Template environment backend
│   ├── artisan                                # CLI Laravel
│   ├── composer.json                          # Dependensi PHP
│   ├── package.json                           # Dependensi Node.js
│   └── vite.config.js                         # Konfigurasi Vite
├── flipplay-frontend/                         # Antarmuka Web (Frontend)
│   ├── FormData/                              # Aset / contoh pengujian FormData
│   ├── js/                                    # Script JS & integrasi API (api.js, dll.)
│   ├── .env.example                           # Template konfigurasi frontend
│   ├── FlipPlay_API.postman_collection.json   # Koleksi endpoint Postman
│   ├── creator-studio.html                    # Halaman CRUD khusus creator
│   ├── index.html                             # Landing Page
│   ├── login.html                             # Halaman Login
│   ├── register.html                          # Halaman Register
│   └── style.css                              # Styling CSS
└── README.md                                  # Dokumentasi proyek
```

---

## 📋 Prasyarat

- `PHP >= 8.2` & `Composer`
- `MySQL` (via **Laragon** atau **XAMPP**)
- `Node.js` & `NPM`
- `Git` & `VS Code` (ekstensi **Live Server**)
- `Postman` (untuk pengujian API)

---

## 🚀 Cara Menjalankan Proyek

### 1️⃣ Clone Repositori
```bash
git clone [https://github.com/kelakmati/FlipPlay.git](https://github.com/kelakmati/FlipPlay.git)
cd FlipPlay
```

### 2️⃣ Nyalakan MySQL & Buat Database
1. Buka **Laragon** (atau XAMPP), lalu klik **Start** pada **MySQL**.
2. Buka **phpMyAdmin** (`http://localhost/phpmyadmin`) atau HeidiSQL.
3. Buat database baru bernama `flipplay` (atau sesuaikan dengan `DB_DATABASE` di `.env`).

### 3️⃣ Setup & Jalankan Backend (`flipplay-backend/`)
```bash
cd flipplay-backend

# Install dependensi PHP
composer install

# Salin file konfigurasi environment
cp .env.example .env
```

Buka `flipplay-backend/.env` dan sesuaikan koneksi database:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=flipplay
DB_USERNAME=root
DB_PASSWORD=
```

Lanjutkan perintah berikut:
```bash
# Generate application key & JWT secret
php artisan key:generate
php artisan jwt:secret

# Jalankan migrasi & seeder awal
php artisan migrate --seed

# Buat symbolic link untuk akses publik file upload
php artisan storage:link

# Jalankan server Laravel
php artisan serve
```
> Biarkan terminal ini tetap terbuka. Backend berjalan di **`http://127.0.0.1:8000`**.

### 4️⃣ Jalankan Frontend (`flipplay-frontend/`)
1. Buka folder `flipplay-frontend/` di **VS Code**.
2. Pastikan URL API di `flipplay-frontend/js/api.js` mengarah ke backend lokal:
   ```js
   export const API_BASE_URL = 'http://localhost:8000/api';
   ```
3. Klik kanan `index.html` → pilih **Open with Live Server**.
4. Aplikasi akan terbuka di browser (biasanya `http://127.0.0.1:5500`).

---

## 👤 Akun Demo

> Sesuaikan dengan data pada `flipplay-backend/database/seeders/CreatorSeeder.php`.

| Role | Email | Password |
| :--- | :--- | :--- |
| **User** | `user@flipplay.test` | `password123` |
| **Creator** | `creator@flipplay.test` | `password123` |

---

## 📡 Dokumentasi Endpoint API

| Method | Endpoint | Auth | Role | Deskripsi |
| :---: | :--- | :---: | :---: | :--- |
| `POST` | `/api/auth/register` | ❌ | Public | Mendaftarkan akun pengguna baru |
| `POST` | `/api/auth/login` | ❌ | Public | Login dan mengembalikan token JWT |
| `GET` | `/api/auth/me` | ✅ Bearer | All | Mengambil profil pengguna aktif |
| `POST` | `/api/auth/logout` | ✅ Bearer | All | Logout dan invalidasi token JWT |
| `GET` | `/api/media` | ❌ | Public | Menampilkan daftar media (mendukung `?search=`) |
| `GET` | `/api/media/{media}` | ❌ | Public | Menampilkan detail satu media |
| `POST` | `/api/creator-studio/media` | ✅ Bearer | Creator | Tambah media baru (mendukung upload `thumbnail`) |
| `PATCH` | `/api/creator-studio/media/{media}` | ✅ Bearer | Creator | Ubah data media (`_method=PATCH` di `FormData`) |
| `DELETE` | `/api/creator-studio/media/{media}` | ✅ Bearer | Creator | Menghapus data media |
| `GET` | `/api/users/{user}/collection` | ✅ Bearer | User/All | Menampilkan koleksi media pribadi |
| `POST` | `/api/users/{user}/collection` | ✅ Bearer | User/All | Menambahkan media ke koleksi pribadi |
| `DELETE` | `/api/users/{user}/collection/{media}` | ✅ Bearer | User/All | Menghapus media dari koleksi pribadi |
| `GET` | `/api/ratings` | ✅ Bearer | User/All | Menampilkan daftar rating pribadi user yang sedang login |
| `POST` | `/api/ratings` | ✅ Bearer | User/All | Menambahkan rating baru (`media_id`, `score` 1–5, `review` opsional) |
| `PATCH` | `/api/ratings/{rating}` | ✅ Bearer | Owner | Mengubah nilai rating / ulasan milik sendiri |
| `DELETE` | `/api/ratings/{rating}` | ✅ Bearer | Owner | Menghapus rating milik sendiri |

---

## 🧪 Pengujian API (Postman)

1. Buka **Postman**, lalu impor file `flipplay-frontend/FlipPlay_API.postman_collection.json`.
2. Pastikan server Laravel aktif (`php artisan serve`).
3. Jalankan request `POST /api/auth/login` untuk mendapatkan `token`.
4. Tempel token pada tab **Authorization** → **Bearer Token** di level *Collection* agar semua *protected route* otomatis terautentikasi.

---

## 🛠️ Troubleshooting

<details>
<summary><b>Klik untuk melihat solusi error umum</b></summary>

<br>

- **`SQLSTATE[HY000] [1049] Unknown database`**  
  Pastikan nama database di phpMyAdmin sama persis dengan `DB_DATABASE` di `flipplay-backend/.env`.

- **Error CORS di Console Browser**  
  Periksa `flipplay-backend/config/cors.php`, pastikan origin Live Server (`http://127.0.0.1:5500` / `http://localhost:5500`) dan method (`GET`, `POST`, `PATCH`, `DELETE`, `OPTIONS`) sudah diizinkan, lalu jalankan `php artisan config:clear`.

- **Gambar Upload Tidak Muncul**  
  Pastikan sudah menjalankan `php artisan storage:link` di dalam folder `flipplay-backend/` dan URL gambar mengarah ke `http://localhost:8000/storage/...`.

- **Keamanan Git**  
  Pastikan file `.env` tidak ikut ter-push ke repositori (sudah tercantum di `.gitignore`).

</details>