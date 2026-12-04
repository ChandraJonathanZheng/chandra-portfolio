# Catatan verifikasi

Diperiksa pada 4 Desember 2026. Catatan ini membedakan pemeriksaan yang dijalankan dari konfigurasi yang baru diperiksa statis.

## Berhasil dijalankan

### Frontend

- Instalasi dependensi menghasilkan `package-lock.json`.
- Build production Vite berhasil.
- Browser berhasil menampilkan halaman memakai API .NET sungguhan.
- Komponen Header, Hero, Selected Work, About, Contact, dan Footer tampil.
- Form kosong menampilkan error untuk nama, email, dan pesan; fokus berpindah ke field pertama yang salah.
- Form valid menampilkan status sukses setelah respons API; query SQLite terpisah memastikan isi pesan browser benar-benar tersimpan.
- Lebar viewport 320, 390, 641, 700, 810, 1200, dan 1440px diperiksa melalui frame responsif dalam browser yang sama. Tidak ditemukan horizontal overflow pada halaman atau clipping isi preview project setelah perbaikan.
- Pada 320/390px project menjadi satu kolom; pada 641px ke atas dua kolom. Pemeriksaan ini bukan pengujian perangkat iPhone/iPad fisik atau seluruh engine browser.
- Preview project memakai rasio sebagai ukuran yang diinginkan dan dapat tumbuh mengikuti konten, sehingga task yang membungkus tidak terpotong.

### Backend dan SQLite

- .NET 10 Release build berhasil dengan 0 warning dan 0 error.
- `dotnet publish` berhasil dan menyertakan file konten JSON.
- `/api/portfolio` mengembalikan dokumen yang sama dengan file sumber.
- `/health` memeriksa akses SQLite.
- Endpoint API tidak dikenal mengembalikan JSON 404, bukan HTML React.
- Pesan valid tersimpan setelah HTTP 201, termasuk teks yang menyerupai SQL injection sebagai teks biasa.
- Input tidak valid, honeypot terisi, dan JSON rusak ditolak.
- Rate limit menghasilkan HTTP 429 dan header `Retry-After`.
- WAL aktif; restart aplikasi mempertahankan pesan dan mengimpor perubahan file konten.
- `scripts/smoke.sh` lulus terhadap proses .NET hasil publish.
- Layout production satu proses juga diuji: hasil build React disalin ke `wwwroot` pada output publish .NET; `/` menghasilkan HTML yang benar, file JavaScript/CSS memiliki isi dan MIME yang sesuai serta cache immutable, API dan penyimpanan kontak berfungsi, dan route frontend tak dikenal memakai SPA fallback.

### Konfigurasi deployment

- Kedua file Compose lolos parsing YAML.
- Script shell executable dan lolos pemeriksaan sintaks Bash; shell helper dalam restore juga diperiksa.
- Struktur multi-stage Dockerfile, path konten, publikasi backend, asset frontend, user runtime, dan data volume direview.
- Urutan restore direview: aplikasi berhenti sebelum rescue snapshot terakhir, lalu database pengganti diverifikasi sebelum ditukar.

## Belum dijalankan di lingkungan ini

- `docker build` dan `docker compose up`, karena runtime Docker tidak tersedia.
- Penerbitan domain, DNS, dan sertifikat HTTPS Caddy.
- Eksekusi backup/restore melalui Docker.
- Pengetesan beban dan audit keamanan menyeluruh.

Gunakan langkah Docker dan smoke test di `DEPLOYMENT.md` pada server tujuan. Source dikemas tanpa database hasil tes, pesan contoh, dependensi terinstal, atau kredensial.
