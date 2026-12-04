# Chandra Zheng — Portfolio

Portfolio React.js + ASP.NET Core .NET 10 + SQLite, berdasarkan referensi desktop, tablet, dan phone. Disiapkan untuk **self-host di Linux menggunakan Docker Compose**.

Tampilan memakai hijau gelap, off-white, tipografi sederhana, dan garis pembatas tipis. Gather dan Forma adalah **contoh concept project**, bukan klaim proyek klien yang sudah diluncurkan.

## Mulai paling cepat: Docker

Install Docker Engine dan plugin Docker Compose di mesin Linux, lalu jalankan dari folder project ini:

```bash
cp .env.example .env
docker compose up -d --build --wait
```

Buka **http://localhost:8080** pada mesin yang menjalankan Docker. Bind default adalah `127.0.0.1`; untuk akses melalui domain publik, ikuti opsi Caddy + HTTPS di [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). Port localhost milik VPS tidak otomatis dapat dibuka dari laptop atau HP.

Perintah update setelah mengubah source:

```bash
docker compose up -d --build --wait
```

Database ada di named volume `portfolio_data`, terpisah dari image aplikasi. Rebuild dan restart biasa mempertahankan pesan. `docker compose down -v` menghapus volume dan data: gunakan `docker compose down` jika hanya ingin menghentikan stack.

## Development lokal

Persyaratan: **Node.js 24**, npm, dan **.NET SDK 10**. SQLite tidak perlu server database terpisah.

```bash
npm ci --prefix frontend
npm run dev
```

Script root menjalankan .NET pada `http://127.0.0.1:8080`, menunggu `/health`, lalu menjalankan Vite pada `http://127.0.0.1:5173`. Tekan Ctrl+C untuk menghentikan keduanya. File SQLite development berada di `backend/data/portfolio.db` dan diabaikan oleh Git serta Docker build context.

Kalau ingin terminal terpisah:

```bash
# Terminal 1, dari root project
dotnet run --project backend

# Terminal 2, dari root project
npm --prefix frontend run dev
```

Vite meneruskan `/api` dan `/health` ke .NET pada port 8080. Ubah `frontend/.env` menggunakan `frontend/.env.example` bila port API berbeda. Pada script gabungan, `API_PORT` dan `PORT` bisa mengubah port API dan Vite; `DOTNET_COMMAND` dapat menunjuk executable .NET non-default.

### Ubah UI tanpa menjalankan backend

```bash
npm run dev:design
```

Mode ini mengambil `content/portfolio.json` langsung untuk memudahkan perubahan UI. Form terlihat, tetapi submit dinonaktifkan dan diberi keterangan. **Build production biasa tetap menggunakan API dan SQLite**, bukan data fallback tersembunyi.

## HTML dipisah per komponen React

Markup HTML ditulis sebagai JSX. Setiap bagian punya file `.jsx` dan `.css` sendiri. `index.html` hanya menjadi shell untuk React.

| Yang ingin diubah | File / folder |
|---|---|
| Urutan section atau menambah section | `frontend/src/App.jsx` |
| Warna, font, ukuran teks, gutter, spacing, radius | `frontend/src/styles/tokens.css` |
| Reset, container, link, focus, reduced motion | `frontend/src/styles/global.css` |
| Nama dan role di header | `frontend/src/components/SiteHeader/` |
| Area hero hijau gelap | `frontend/src/components/Hero/` |
| Heading dan grid project | `frontend/src/components/SelectedWork/` |
| Informasi satu project | `frontend/src/components/ProjectCard/` |
| Ilustrasi Gather dan Forma | `frontend/src/components/ProjectPreview/` |
| Tentang diri dan pendekatan | `frontend/src/components/About/` |
| CTA, email, social links | `frontend/src/components/Contact/` |
| Form, validasi UI, loading/error/success | `frontend/src/components/ContactForm/` |
| Copyright dan catatan footer | `frontend/src/components/SiteFooter/` |
| Loading/error seluruh halaman | `frontend/src/components/PageState/` |
| HTTP request dan validasi URL | `frontend/src/lib/api.js` |
| Pengambilan konten / mode design | `frontend/src/hooks/usePortfolio.js` |

Contoh: mengganti warna hero dan lebar konten hanya perlu mengubah token:

```css
:root {
  --color-hero: #20231f;
  --color-page: #fafaf8;
  --container-width: 75rem;
  --project-gap: 2rem;
}
```

`App.jsx` adalah tempat mengatur susunan halaman. Komponen tidak perlu mengetahui cara database bekerja:

```jsx
<Hero content={content.hero} />
<div className="container">
  <SelectedWork content={content.work} projects={content.projects} />
  <About content={content.about} />
  <Contact content={content.contact} designMode={designMode} />
</div>
```

Breakpoint utama berada di 640px dan 1120px. Project ditampilkan dua kolom pada tablet/desktop, satu kolom pada phone. Teks role header disembunyikan pada phone. Preview project merupakan JSX/CSS yang bisa diedit, bukan gambar screenshot yang dikunci.

## Mengubah isi portfolio

Semua copy, daftar project, skills, dan kontak ada di **`content/portfolio.json`**. Edit file ini, lalu restart API pada development atau rebuild Docker untuk production.

Saat startup, .NET mengimpor dokumen tersebut ke tabel `PortfolioContent` di SQLite. `/api/portfolio` membaca versi dalam database. Import tidak menghapus tabel pesan. Edit SQLite langsung untuk konten bukan alur utama, karena source JSON akan diimpor kembali saat restart.

### Kontak asli

Email dan social links belum diisi agar tidak mengarang akun milik lo. Isi properti ini menggunakan data asli:

```json
{
  "email": "nama@domainlo.com",
  "socials": [
    { "label": "GitHub", "url": "https://github.com/username-lo" },
    { "label": "LinkedIn", "url": "https://www.linkedin.com/in/username-lo/" }
  ],
  "enableForm": true
}
```

Contoh alamat di atas adalah placeholder dokumentasi. Link kosong tidak ditampilkan. Set `enableForm` menjadi `false` bila hanya ingin email dan social links seperti referensi awal.

### Menambah atau mengganti project

Tambah objek baru pada array `projects`, dengan `id` yang unik. `SelectedWork` otomatis memperbarui jumlah dan urutannya.

```json
{
  "id": "nama-project",
  "name": "Nama Project",
  "category": "Personal project",
  "description": "Jelaskan masalah dan hasilnya dalam satu kalimat.",
  "technologies": ["React", ".NET", "SQLite"],
  "preview": "gather",
  "imageUrl": null,
  "imageAlt": "Deskripsi visual project.",
  "demoUrl": null,
  "sourceUrl": null
}
```

Gunakan `preview: "gather"` atau `"forma"` untuk ilustrasi JSX bawaan. Untuk screenshot project asli, simpan file di `frontend/public/images/` dan isi `imageUrl: "/images/nama-project.webp"`. Isian `imageUrl` akan menggantikan ilustrasi. Berikan `imageAlt` yang menjelaskan gambar.

`demoUrl` dan `sourceUrl` hanya menghasilkan link bila berisi URL HTTP/HTTPS valid. Tidak ada tombol project palsu yang menuju `#`. Untuk ilustrasi baru, tambah komponen di `ProjectPreview/` dan daftarkan pada map `previews`.

## Alur data dan backend

Dalam production, request halaman dan asset diterima .NET. React kemudian memanggil API pada origin yang sama. Node hanya dipakai pada tahap build, sehingga tidak diperlukan server Node terpisah di production.

| Endpoint | Fungsi |
|---|---|
| `GET /api/portfolio` | Dokumen portfolio dari SQLite |
| `POST /api/contact` | Validasi dan simpan pesan |
| `GET /health` | Health check yang memeriksa akses database |

Body kontak:

```json
{
  "name": "Nama pengunjung",
  "email": "pengunjung@example.com",
  "message": "Ceritakan kebutuhan project, minimal 10 karakter.",
  "website": ""
}
```

Nama dibatasi 2–100 karakter, email maksimal 254 karakter, pesan 10–5.000 karakter. `website` adalah honeypot dan harus kosong. Data diperiksa lagi di server; input browser tidak dianggap terpercaya.

Respons sukses `201` baru diberikan setelah database menerima pesan. Input invalid menghasilkan `400` dengan `errors`, dan pembatasan request menghasilkan `429`. Rate limit form adalah **10 POST per menit untuk seluruh pengunjung pada satu instance**, sesuai penggunaan portfolio kecil. Nilai ini dapat diubah di `backend/Program.cs`.

**Form menyimpan pesan ke SQLite; belum mengirim email atau WhatsApp otomatis.** Tidak ada endpoint publik untuk membaca inbox atau admin login. Cara membaca pesan melalui SSH/Docker ada di [panduan deployment](docs/DEPLOYMENT.md#5-baca-pesan-kontak).

SQL menggunakan parameter. SQLite memakai WAL dan timeout lima detik. Runtime container menggunakan user non-root; direktori data tetap writable melalui volume.

Backend dipisah menjadi:

| Folder | Tanggung jawab |
|---|---|
| `backend/Endpoints/` | Routing HTTP dan validasi request |
| `backend/Data/` | Koneksi, schema, import konten, query SQLite |
| `backend/Models/` | Bentuk data pesan |
| `backend/Infrastructure/` | Penanganan error server |
| `backend/Program.cs` | Konfigurasi aplikasi dan middleware |

## Build dan pemeriksaan

```bash
npm run build
dotnet build backend/Portfolio.Api.csproj --configuration Release
```

Frontend menghasilkan `frontend/dist`. Dockerfile menyalin hasilnya ke `wwwroot` dalam image .NET. Untuk tes API ketika aplikasi berjalan:

```bash
./scripts/smoke.sh http://127.0.0.1:8080
```

Smoke test menyimpan **satu pesan contoh** untuk membuktikan POST berhasil. Jalankan pada lingkungan tes bila belum ingin ada pesan contoh pada inbox production.

Panduan operasional, HTTPS, backup, restore, dan pemeriksaan persistensi ada di [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). Catatan pemeriksaan yang benar-benar dijalankan saat project dibuat ada di [docs/VERIFICATION.md](docs/VERIFICATION.md).

## Dependensi

React dan React DOM 19.3.1, Vite 8.4.1, plugin React 6.3.1, ASP.NET Core .NET 10, Microsoft.Data.Sqlite 10.0.15. Dependensi frontend dikunci di `package-lock.json`; paket .NET dipin di `.csproj`. Image Docker memakai tag major .NET 10 dan Node 24 agar rebuild menerima patch dalam jalur tersebut.

Rujukan resmi: [React](https://react.dev/learn), [Vite](https://vite.dev/guide/), [ASP.NET Core](https://learn.microsoft.com/aspnet/core/?view=aspnetcore-10.0), [Microsoft.Data.Sqlite](https://learn.microsoft.com/dotnet/standard/data/sqlite/), [Docker Compose](https://docs.docker.com/compose/), [Docker volumes](https://docs.docker.com/engine/storage/volumes/).
