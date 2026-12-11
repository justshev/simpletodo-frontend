# Simple Todo

Frontend React Router. Halaman `/login` dan `/register` memakai email dan kata sandi. Di `/todos`, pengguna dapat menambah, mengedit, mencentang, dan menghapus tugas milik akunnya.

## Docker Compose

Jalankan dari direktori `simpletodoapp`. Siapkan `backend/.env` sesuai [panduan backend](../backend/README.md), lalu jalankan:

```sh
docker compose -f backend/compose.yaml up --build -d --wait
docker compose -f simpletodo/compose.yaml up --build -d
```

Buka [http://localhost:3000](http://localhost:3000). Server frontend mengirim permintaan ke Express melalui jaringan Docker. Browser menggunakan cookie sesi HttpOnly.

Untuk EC2, arahkan reverse proxy HTTPS ke port 3000 pada loopback host. Set `APP_ORIGIN` ke origin publik tanpa garis miring penutup dan set `COOKIE_SECURE=true` pada variabel Compose frontend. Jika proyek backend memakai nama jaringan berbeda, isi `BACKEND_NETWORK` dengan nama jaringan tersebut.

## Pengembangan lokal

Jalankan backend pada port 4000. Dari direktori `simpletodo`, gunakan Node.js 24:

```sh
npm ci
npm run dev
```

Buka [http://localhost:5173](http://localhost:5173). Jika API memakai port berbeda, jalankan dengan `API_ORIGIN=http://127.0.0.1:PORT npm run dev`.
