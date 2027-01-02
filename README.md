# K-OkkA Marketplace

Marketplace multi-toko berbasis Next.js 16, TypeScript, Better Auth, Prisma 7 dan PostgreSQL 17. Pembeli membayar satu checkout. Masing-masing toko memproses pesanan, pengiriman dan saldo sendiri. Versi ini dapat diuji secara lokal dengan transaksi simulasi.

## Menjalankan proyek

Gunakan Node.js 24, npm dan Docker Compose v2. Jalankan dari root proyek. Lewati pembuatan konfigurasi bila sudah memiliki `.env`. Skrip menolak menimpa berkas lama.

```sh
npm run env:local
npm ci
docker compose up -d --wait db
npm run db:setup
npm run dev -- -H 127.0.0.1
```

Di terminal kedua jalankan `npm run worker` untuk kedaluwarsa pembayaran, penyelesaian otomatis, dan notifikasi. Buka [localhost](http://localhost:3000/). Gunakan alamat ini secara konsisten karena pemeriksaan origin. Untuk menguji hasil build gunakan `npm run build` lalu `npm start -- -H 127.0.0.1` sebagai pengganti proses dev.

## Akun lokal

Pilih [Masuk Pelanggan](http://localhost:3000/login), [Masuk Seller](http://localhost:3000/seller/login), atau [Masuk Admin](http://localhost:3000/admin/login) sesuai tujuan. Ketiga halaman memakai akun K-OkkA yang sama dengan hak akses sesuai peran. Gunakan nilai `SEED_PASSWORD` di `.env`. Gunakan profil browser terpisah untuk berganti peran. OTP akun baru tercetak di terminal server lokal. Jaga kerahasiaan log.

| Peran | Email | Tujuan |
|---|---|---|
| Pembeli | buyer@example.test | [/products](http://localhost:3000/products) |
| Penjual | seller1@example.test hingga seller4@example.test | [/seller](http://localhost:3000/seller) |
| Super admin | admin@example.test | [/admin](http://localhost:3000/admin) |

Coba tambahkan varian Original dan Cokelat, pilih pengiriman tiap toko dan simulasikan pembayaran berhasil. Periksa dua nomor pesanan di akun pembeli. Buka portal penjual pertama untuk mengirim pesanan miliknya. Pastikan penjual kedua hanya melihat bagiannya.

## Dokumentasi

- [Ruang lingkup](docs/MASTER_PLAN.md), [progres](docs/PROGRESS.md), [prioritas lanjutan](docs/ROADMAP.md)
- [Arsitektur](docs/ARCHITECTURE.md), [database](docs/DATABASE.md), [aturan bisnis](docs/BUSINESS_RULES.md), [API](docs/API.md)
- [Pengujian](docs/TESTING.md) dan [deployment](docs/DEPLOYMENT.md)
