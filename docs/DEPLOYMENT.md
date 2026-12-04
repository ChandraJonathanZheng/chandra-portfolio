# Deploy ke Linux dengan Docker

Project ini memakai satu container aplikasi: ASP.NET Core menyajikan hasil build React sekaligus API. SQLite disimpan di **named volume**, terpisah dari image aplikasi. Node hanya dipakai ketika build.

## 1. Jalankan versi HTTP

Server perlu Docker Engine dengan plugin Docker Compose v2. Untuk script smoke test, siapkan `curl`, `bash`, dan `python3` di host. Node dan .NET SDK tidak perlu di-install di server karena proses build berjalan di Docker.

Dari folder utama project:

```bash
cp .env.example .env
docker compose config
docker compose up -d --build --wait
docker compose ps
curl --fail http://127.0.0.1:8080/health
```

Buka `http://localhost:8080` kalau Docker berjalan di komputer lo. Default `HOST_BIND=127.0.0.1` membuat port ini hanya bisa diakses dari server itu sendiri. Untuk melihat server remote dari laptop, gunakan SSH tunnel:

```bash
ssh -L 8080:127.0.0.1:8080 user@IP_SERVER
```

Setelah tunnel aktif, buka `http://localhost:8080` di laptop. Untuk domain publik, lanjutkan ke bagian HTTPS.

Konfigurasi `.env`:

| Variabel | Default | Fungsi |
| --- | --- | --- |
| `COMPOSE_PROJECT_NAME` | `chandra-portfolio` | Identitas container dan volume. Pertahankan nama ini saat update. |
| `HOST_BIND` | `127.0.0.1` | Alamat interface host untuk port aplikasi. |
| `PORT` | `8080` | Port HTTP di host. Port internal tetap `8080`. |
| `COMPOSE_FILE` | `compose.yaml` | File Compose yang aktif. |
| `DOMAIN` | kosong | Domain yang digunakan Caddy, misalnya `portfolio.domainlo.com`. |

Kalau `PORT` diubah, gunakan port itu juga di URL dan perintah `curl`. Untuk pengujian LAN yang memang diperlukan, `HOST_BIND=0.0.0.0` membuka port aplikasi pada semua interface host; kembalikan ke `127.0.0.1` saat memakai HTTPS melalui Caddy.

## 2. Pakai domain dan HTTPS

Siapkan domain/subdomain dengan record DNS `A` menuju IP publik server. Tambahkan `AAAA` hanya kalau IPv6 server juga dikonfigurasi dan bisa diakses. Buka TCP port `80` dan `443` di firewall server serta firewall provider. Kalau port tersebut sudah dipakai Nginx/Caddy lain, gunakan reverse proxy yang sudah ada menuju `127.0.0.1:8080`.

Untuk memakai Caddy yang disertakan, ubah tiga baris di `.env`:

```dotenv
HOST_BIND=127.0.0.1
COMPOSE_FILE=compose.yaml:deploy/compose.https.yaml
DOMAIN=portfolio.domainlo.com
```

Ganti `portfolio.domainlo.com` dengan domain milik lo, tanpa `https://` atau path. Jalankan:

```bash
docker compose config
docker compose up -d --build --wait
docker compose logs --tail=80 caddy
```

Caddy mengurus sertifikat TLS dan redirect HTTP ke HTTPS. Konfigurasi route-nya ada di `deploy/Caddyfile`. Data sertifikat tersimpan di volume `caddy_data`. Nama file pada `COMPOSE_FILE` memakai pemisah `:` untuk Linux.

Seluruh request frontend dan API memakai origin yang sama: browser mengakses `/api/portfolio` dan `/api/contact` pada domain portfolio. Tidak perlu mengisi alamat API lain di frontend untuk deployment ini.

## 3. Ubah UI atau konten, lalu update

Edit komponen/CSS di `frontend/src/` dan isi portfolio di `content/portfolio.json`. Build ulang:

```bash
docker compose up -d --build --wait
```

Pada setiap startup, backend mengimpor `content/portfolio.json` ke tabel `PortfolioContent` di SQLite. Kalau isi JSON berubah, konten portfolio diganti sesuai file tersebut. Pesan kontak di tabel `ContactMessages` tetap dipertahankan. Jadi **edit konten lewat file JSON**, bukan lewat SQL, karena isi file menjadi sumber utama saat restart.

JSON yang tidak valid membuat startup gagal. Periksa format sebelum build:

```bash
python3 -m json.tool content/portfolio.json > /dev/null
```

Untuk memperbarui base image ke patch terbaru pada major version yang digunakan:

```bash
docker compose build --pull
docker compose up -d --wait
```

Image build memakai `node:24-bookworm-slim`, `mcr.microsoft.com/dotnet/sdk:10.0`, dan `mcr.microsoft.com/dotnet/aspnet:10.0`. HTTPS opsional memakai `caddy:2-alpine`. Tag tersebut mengikuti patch di major version-nya. Dependency frontend dikunci di `package-lock.json`; paket .NET dipilih eksplisit di `.csproj`. Kalau butuh build image yang identik byte per byte, pin base image dengan digest setelah memilih versi yang lo pakai.

## 4. Cek hasil deployment

```bash
bash scripts/smoke.sh http://127.0.0.1:8080
```

Script memeriksa health, JSON portfolio, respons `404` API yang tidak ada, penolakan input kontak tidak valid (`400`), dan penyimpanan kontak valid (`201`). **Script menyimpan satu pesan contoh**, dengan nama `Deployment smoke test` dan alamat email berakhiran `@example.invalid`.

Untuk mengecek database sekaligus memastikan pesan tetap ada setelah container restart:

```bash
bash scripts/smoke.sh http://127.0.0.1:8080 --check-persistence
```

Opsi ini harus dijalankan dari server yang menjalankan Compose project ini. Ada restart singkat pada service `app`. Jika memakai URL domain pada parameter pertama, URL itu harus mengarah ke instance yang sama. Tes tidak mengirim email.

Endpoint kontak membatasi **10 request POST per menit untuk seluruh instance aplikasi**, termasuk request tidak valid. Batas ini dibagi oleh semua pengunjung; tujuannya membatasi penulisan pada portfolio dengan trafik rendah. Jika tes diulang terlalu sering, tunggu satu menit saat menerima `429`. Pengaturan berada di `backend/Program.cs`.

## 5. Baca pesan kontak

Form menyimpan pesan di SQLite; belum ada pengiriman email atau halaman admin. Untuk membaca pesan yang masuk dari server:

```bash
docker compose exec -T app sqlite3 -readonly -header -column /app/data/portfolio.db \
  'SELECT Id, Name, Email, Message, CreatedAt FROM ContactMessages ORDER BY Id DESC LIMIT 20;'
```

Untuk ekspor CSV:

```bash
umask 077
docker compose exec -T app sqlite3 -readonly -header -csv /app/data/portfolio.db \
  'SELECT Id, Name, Email, Message, CreatedAt FROM ContactMessages ORDER BY Id DESC;' \
  > contact-messages.csv
```

## 6. Backup SQLite tanpa menghentikan aplikasi

```bash
bash scripts/backup.sh
```

Hasilnya masuk ke `backups/portfolio-<waktu-UTC>-<pid>.db`. Untuk nama tertentu:

```bash
bash scripts/backup.sh ./backups/sebelum-update.db
```

Script memakai perintah `.backup` milik SQLite, memeriksa `PRAGMA integrity_check`, lalu mengekspor snapshot ke host. File tujuan yang sudah ada tidak ditimpa. Jangan hanya menyalin `portfolio.db` ketika aplikasi masih aktif: database memakai WAL, sehingga perubahan terbaru bisa berada di file pendamping. Snapshot dari script ini bisa direstore sebagai satu file.

Simpan salinan backup di tempat terpisah dari server. Backup berisi pesan dan alamat email pengunjung. Folder `backups/`, database lokal, serta `.env` tidak dimasukkan ke Git atau image build.

## 7. Restore backup

Restore mengganti database aktif dengan snapshot yang dipilih dan menghentikan `app` sebentar. Project harus sudah pernah dijalankan sehingga container dan database aktifnya tersedia. Setelah aplikasi berhenti, script membuat dan memvalidasi rescue backup terakhir; dengan urutan ini, pesan yang masuk tepat sebelum shutdown juga masuk ke rescue backup.

```bash
bash scripts/restore.sh ./backups/sebelum-update.db --replace
docker compose ps
curl --fail http://127.0.0.1:8080/health
```

Setelah rescue backup berhasil diekspor, script memeriksa integritas dan keberadaan tabel portfolio pada file masuk, mengganti database ketika aplikasi berhenti, membersihkan file WAL/SHM lama, lalu menyalakan aplikasi kembali. Rescue backup disimpan sebagai `backups/before-restore-<waktu-UTC>-<pid>.db`. Restore ke server baru: jalankan aplikasi sekali dengan `docker compose up -d --build --wait`, lalu lakukan langkah restore di atas.

Setelah restart, isi `PortfolioContent` kembali mengikuti `content/portfolio.json` yang ada di image. Pesan kontak mengikuti backup yang direstore. Jika lo juga ingin mengembalikan versi desain/konten lama, deploy source/image dari versi itu.

## 8. Operasi sehari-hari

```bash
# Lihat log aplikasi.
docker compose logs --tail=100 app

# Lihat status dan health.
docker compose ps

# Hentikan service; volume tetap tersimpan.
docker compose down

# Nyalakan lagi.
docker compose up -d --wait
```

`docker compose down -v` menghapus volume, termasuk database dan sertifikat Caddy. Gunakan `down` tanpa `-v` untuk operasi biasa. Menjalankan ulang dengan `COMPOSE_PROJECT_NAME` yang berbeda membuat project/volume berbeda; data lama masih berada di volume dengan nama sebelumnya.

Aplikasi berjalan sebagai user non-root. Root filesystem container read-only; hanya `/app/data` dan `/tmp` yang bisa ditulis. File database berada di `/app/data/portfolio.db`. Healthcheck menghubungi `/health` dan memeriksa akses database. Konfigurasi ini ditujukan untuk **satu instance aplikasi pada satu server**, dengan SQLite di disk lokal melalui named volume.

## Referensi resmi

- [Docker Compose: named volumes](https://docs.docker.com/reference/compose-file/volumes/)
- [Docker Compose: penggabungan file dan resolusi path](https://docs.docker.com/compose/how-tos/multiple-compose-files/merge/)
- [.NET: user non-root pada container](https://learn.microsoft.com/dotnet/core/whats-new/dotnet-8/containers)
- [.NET: port HTTP container 8080](https://learn.microsoft.com/dotnet/core/compatibility/containers/8.0/aspnet-port)
- [Caddy: reverse proxy dan HTTPS](https://caddyserver.com/docs/quick-starts/reverse-proxy)
- [SQLite: online backup API](https://www.sqlite.org/backup.html)
