# Arsitektur

Next.js App Router membaca sesi Better Auth pada root layout. Fungsi `snapshot` di `src/server/market.ts` memilih katalog dan data akun menurut peran. Provider React memperbarui data setelah perubahan, melalui polling dan bila tersedia melalui kanal privat Pusher. Keranjang tamu dan pilihan sementara memakai sessionStorage.

Route Handler memeriksa origin dan sesi. Handler transaksi menggunakan Zod, Prisma dan isolasi Serializable. `trade.ts` mengelola reservasi, pembayaran, status pesanan dan mutasi saldo. `providers.ts` menghubungkan tarif Biteship dan Midtrans sandbox. Browser tidak menentukan harga akhir.

Worker berjalan setiap sekitar 10 detik melalui loop lokal atau penjadwal BullMQ bila REDIS_URL tersedia. Tabel Notice menyimpan status pengiriman dan percobaan ulang. PostgreSQL menyimpan foto WebP kecuali penyimpanan R2 dikonfigurasi.

Untuk katalog besar, pecah snapshot menjadi kueri terpaginasikan per halaman. Pindahkan permintaan tarif eksternal ke proses kutipan sebelum transaksi dengan validasi masa berlaku. Pantau konflik transaksi dan latensi sebelum menaikkan trafik.
