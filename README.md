# FlipPlay

**FlipPlay** adalah platform hiburan digital yang menggabungkan layanan *streaming* video (anime, drama) dan *digital reading* (manga, light novel) dalam satu aplikasi web terpadu.

Proyek ini dikembangkan untuk Praktikum Pemrograman Web (Modul 1–6) di Laboratorium Informatika Universitas Muhammadiyah Malang dan dilanjutkan sebagai proyek Ujian Akhir Praktikum (UAP).

---

## Daftar Isi
1. [Fitur Utama](#fitur-utama)
2. [Teknologi yang Digunakan](#teknologi-yang-digunakan)
3. [Struktur Folder](#struktur-folder)
4. [Prasyarat](#prasyarat)
5. [Cara Menjalankan Proyek (Step-by-Step)](#cara-menjalankan-proyek-step-by-step)
6. [Akun Demo](#akun-demo)
7. [Dokumentasi Endpoint API](#dokumentasi-endpoint-api)
8. [Pengujian API (Postman)](#pengujian-api-postman)
9. [Troubleshooting](#troubleshooting)
10. [Pengembangan UAP (Pasca-UAP)](#pengembangan-uap-pasca-uap)

---

## Fitur Utama

- **Landing Page & The Vibe Grid:** Tampilan responsif (desktop, tablet, mobile) dengan HTML5 semantik dan Tailwind CSS v4.
- **Unified Search:** Pencarian dan filter konten berdasarkan judul secara *real-time*.
- **Aura-Based Discovery:** Penyaringan konten berdasarkan kategori/suasana tertentu.
- **Autentikasi JWT:** Fitur *Register*, *Login*, *Me* (profil aktif), dan *Logout* dengan penyimpanan token di `localStorage` serta pengiriman otomatis via header `Authorization: Bearer <token>`.
- **Auto-Logout on 401:** Jika token kedaluwarsa atau tidak valid, sesi dibersihkan dan pengguna diarahkan kembali ke halaman login.
- **Role-Based Access Control (RBAC) & Creator Studio:** Pemisahan akses antara `user` dan `creator` (atau `admin`). Halaman **Creator Studio** dilindungi oleh *route guard* di frontend dan middleware di backend.
- **Manajemen Konten (CRUD):** Role `creator` dapat menambah, mengubah, dan menghapus data media lengkap dengan validasi *error* per *field* (`422 Unprocessable Entity`).
- **Upload File & Public Storage:** Unggah cover/thumbnail media menggunakan `FormData` (`multipart/form-data`), tersimpan di `storage/app/public` dan dapat diakses melalui URL publik.
- **Koleksi Media Pribadi:** Pengguna dapat menambahkan, melihat, dan menghapus media dari daftar koleksi pribadinya (relasi *many-to-many* Eloquent).

---

## Teknologi yang Digunakan

- **Frontend:** HTML5 Semantik, CSS / Tailwind CSS v4, JavaScript (ES6+, Fetch API)
- **Backend:** PHP 8.x, Laravel 12, Eloquent ORM, `tymon/jwt-auth`
- **Database:** MySQL
- **Tools:** Composer, Node.js & NPM, Postman, Git & GitHub, Laragon

---

## Struktur Folder

```text
flipplay-api/
├── flipplay-backend/                     # Project Laravel 12 REST API
│   ├── app/                              # Controllers, Models, Requests, Resources
│   ├── bootstrap/                        # Bootstrap aplikasi Laravel
│   ├── config/                           # Konfigurasi (auth.php, cors.php, jwt.php, dll.)
│   ├── database/                         # Migrations, Factories, Seeders
│   ├── public/                           # Entry point publik & symbolic link storage
│   ├── resources/                        # Views, CSS, dan aset bawaan Laravel
│   ├── routes/                           # Definisi route (api.php, web.php)
│   ├── storage/                          # Penyimpanan log, cache, dan file upload
│   ├── tests/                            # Pengujian otomatis
│   ├── .env.example                      # Template konfigurasi environment
│   ├── artisan                           # CLI Laravel
│   ├── composer.json                     # Dependensi PHP
│   ├── package.json                      # Dependensi Node.js
│   └── vite.config.js                    # Konfigurasi Vite
├── flipplay-frontend/                    # Antarmuka web (Frontend)
│   ├── FormData/                         # Aset / contoh file untuk pengujian FormData
│   ├── js/                               # Script JavaScript & integrasi API
│   ├── .env.example                      # Template konfigurasi frontend
│   ├── FlipPlay_API.postman_collection.json  # Koleksi endpoint untuk pengujian Postman
│   ├── creator-studio.html               # Halaman Creator Studio (CRUD khusus role creator)
│   ├── index.html                        # Halaman utama / Landing Page
│   ├── login.html                        # Halaman Login
│   ├── register.html                     # Halaman Register
│   └── style.css                         # Styling CSS
└── README.md                             # Dokumentasi proyek
```

---

## Prasyarat

Pastikan perangkat sudah terinstal:
- **PHP >= 8.2**
- **Composer**
- **MySQL** (via Laragon atau XAMPP)
- **Node.js & NPM**
- **Git**
- **VS Code** (dengan ekstensi *Live Server*)
- **Postman** (untuk pengujian API)

---

## Cara Menjalankan Proyek (Step-by-Step)

### 1. Clone & Masuk ke Folder Proyek
```bash
git clone [https://github.com/kelakmati/FlipPlay.git](https://github.com/kelakmati/FlipPlay.git)
cd FlipPlay
```

### 2. Nyalakan MySQL & Buat Database
1. Buka **Laragon** (atau XAMPP), lalu klik **Start** pada **MySQL**.
2. Buka **phpMyAdmin** (`http://localhost/phpmyadmin`) atau HeidiSQL.
3. Buat database baru dengan nama `flipplay` (atau sesuaikan dengan `DB_DATABASE` di `.env`).

### 3. Setup & Jalankan Backend (`flipplay-backend/`)
Buka terminal, masuk ke folder `flipplay-backend`, lalu jalankan perintah berikut:

```bash
cd flipplay-backend

# Install semua dependensi PHP
composer install

# Salin file konfigurasi environment
cp .env.example .env
```

Buka file `flipplay-backend/.env`, lalu sesuaikan konfigurasi database:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=flipplay
DB_USERNAME=root
DB_PASSWORD=
```

Lanjutkan dengan perintah berikut:
```bash
# Generate application key & JWT secret
php artisan key:generate
php artisan jwt:secret

# Jalankan migrasi tabel & seeder data awal (akun demo, dll.)
php artisan migrate --seed

# Buat symbolic link agar gambar upload bisa diakses publik
php artisan storage:link

# Jalankan server backend Laravel
php artisan serve
```
Biarkan terminal ini tetap terbuka. Backend aktif di **`http://127.0.0.1:8000`**.

### 4. Jalankan Frontend (`flipplay-frontend/`)
1. Buka folder `flipplay-frontend/` di **VS Code**.
2. Pastikan URL API di file JavaScript konfigurasi frontend mengarah ke:
   ```js
   const API_BASE_URL = "[http://127.0.0.1:8000/api](http://127.0.0.1:8000/api)";
   ```
3. Klik kanan pada file `index.html`, lalu pilih **Open with Live Server**.
4. Browser akan terbuka otomatis (biasanya di `http://127.0.0.1:5500`) dan aplikasi FlipPlay siap digunakan.

---

## Akun Demo

Sesuaikan dengan data yang dibuat di dalam *seeder* (`flipplay-backend/database/seeders/`):

| Role | Email | Password |
| :--- | :--- | :--- |
| **User** | `user@flipplay.test` | `password123` |
| **Creator** | `creator@flipplay.test` | `password123` |

---

## Dokumentasi Endpoint API

| Method | Endpoint | Auth | Role | Deskripsi |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Tidak | Public | Mendaftarkan akun pengguna baru |
| `POST` | `/api/auth/login` | Tidak | Public | Login dan mengembalikan token JWT |
| `GET` | `/api/auth/me` | Ya (Bearer) | All | Mengambil data profil pengguna yang login |
| `POST` | `/api/auth/logout` | Ya (Bearer) | All | Logout dan invalidasi token JWT |
| `GET` | `/api/media` | Tidak | Public | Menampilkan daftar media (mendukung pencarian/filter) |
| `GET` | `/api/media/{id}` | Tidak | Public | Menampilkan detail satu media |
| `POST` | `/api/media` | Ya (Bearer) | Creator | Menambahkan media baru (mendukung upload file cover) |
| `PATCH` | `/api/media/{id}` | Ya (Bearer) | Creator | Mengubah data media (gunakan `_method=PATCH` pada `FormData`) |
| `DELETE` | `/api/media/{id}` | Ya (Bearer) | Creator | Menghapus data media |
| `GET` | `/api/users/{id}/collection` | Ya (Bearer) | User/All | Menampilkan koleksi media pribadi pengguna |
| `POST` | `/api/users/{id}/collection` | Ya (Bearer) | User/All | Menambahkan media ke koleksi pribadi pengguna |
| `DELETE` | `/api/users/{id}/collection/{media_id}` | Ya (Bearer) | User/All | Menghapus media dari koleksi pribadi pengguna |

---

## Pengujian API (Postman)

1. Buka Postman, lalu impor file `flipplay-frontend/FlipPlay_API.postman_collection.json`.
2. Pastikan server Laravel sedang berjalan (`php artisan serve`).
3. Jalankan request `POST /api/auth/login` untuk memperoleh `access_token`.
4. Masukkan token tersebut pada tab **Authorization** → tipe **Bearer Token** di level *Collection* agar seluruh *protected route* dapat diuji.

---

## Troubleshooting

- **Error `SQLSTATE[HY000] [1049] Unknown database`:** Pastikan nama database di phpMyAdmin sama persis dengan `DB_DATABASE` di `flipplay-backend/.env`.
- **Error CORS di Console browser:** Cek `flipplay-backend/config/cors.php`, pastikan origin Live Server (`http://127.0.0.1:5500` atau `http://localhost:5500`) dan method (`GET`, `POST`, `PATCH`, `DELETE`, `OPTIONS`) sudah diizinkan, lalu jalankan `php artisan config:clear`.
- **Gambar upload tidak muncul:** Pastikan sudah menjalankan `php artisan storage:link` di dalam folder `flipplay-backend` dan URL gambar mengarah ke `http://127.0.0.1:8000/storage/...`.
- **Keamanan Git:** Pastikan file `.env` tidak ikut ter-push ke repositori (sudah tercantum di `.gitignore`).