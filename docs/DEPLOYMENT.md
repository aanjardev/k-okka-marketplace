# Menjalankan lingkungan terisolasi

## Docker lokal

Buat konfigurasi dengan `npm run env:local` sekali. Hentikan server dan worker non-Docker proyek ini bila masih berjalan. Port lokal 3000 dan 55439 harus tersedia untuk proyek.

```sh
docker compose --profile app build
docker compose --profile app up -d --wait db redis
docker compose --profile app run --rm web npm run db:setup
docker compose --profile app up -d web worker
docker compose --profile app ps
```

Compose menggunakan volume kokka-db. Perintah `docker compose --profile app down` mempertahankan volume. Jangan publikasikan mode lokal karena OTP ditulis ke log dan pembayaran bisa disimulasikan.

## Staging

Gunakan PostgreSQL terpisah dan simpan rahasia di pengelola secret. Jalankan image web dan worker dengan konfigurasi yang sama. Terapkan `npx prisma migrate deploy` sekali sebelum keduanya berjalan. Jangan jalankan seed. Daftarkan akun terverifikasi, lalu operator database menetapkan admin dan superAdmin untuk akun penanggung jawab yang diverifikasi.

- Sediakan HTTPS melalui reverse proxy. Samakan BETTER_AUTH_URL dengan origin publik dan buat BETTER_AUTH_SECRET acak yang unik. Pertahankan header host dan origin. Batasi laju permintaan serta ukuran unggahan.
- Gunakan MARKET_MODE=sandbox dengan MIDTRANS_SERVER_KEY khusus sandbox dan BITESHIP_API_KEY untuk uji tarif. Atur URL notifikasi Midtrans ke /api/webhooks/midtrans. Uji hasil bayar melalui status server.
- Isi RESEND_API_KEY dan MAIL_FROM dari domain terverifikasi. Untuk Google, daftarkan callback /api/auth/callback/google dan isi GOOGLE_CLIENT_ID serta GOOGLE_CLIENT_SECRET.
- R2 membutuhkan seluruh variabel R2_* dan bucket privat. Untuk Pusher isi seluruh PUSHER_*. REDIS_URL mengaktifkan BullMQ. Pantau proses worker, notifikasi gagal dan pembayaran tertunda.
- Tidak ada mode pembayaran uang riil. Jangan gunakan kunci produksi untuk pengujian.

## Pemulihan

Ambil cadangan terenkripsi harian dan sebelum migrasi. Simpan di luar repositori. Gunakan pg_dump format custom, lalu uji pg_restore pada database kosong terpisah. Cadangkan objek R2 secara terpisah. Cocokkan jumlah pesanan, stok dan total ledger. Bila rilis gagal, hentikan penulisan dan worker, lalu kembalikan image sebelumnya jika skema kompatibel. Untuk perubahan skema yang tidak kompatibel lakukan migrasi korektif atau pulihkan ke database baru dan rekonsiliasi transaksi setelah waktu cadangan sebelum mengalihkan koneksi.
