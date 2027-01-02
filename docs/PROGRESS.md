# Status implementasi

| Area | Tersedia lokal | Batas saat ini |
|---|---|---|
| Identitas | Akun, OTP, profil, alamat, sesi dan pembatasan akses | Google dan email eksternal perlu konfigurasi |
| Katalog | Toko, varian, stok, pencarian, wishlist, riwayat dan ulasan | Katalog besar memerlukan paginasi server |
| Transaksi | Keranjang tamu, checkout lintas toko, voucher, pembayaran simulasi, pembatalan, resi, komplain dan refund | Tarif Biteship dan Snap hanya untuk uji integrasi. Resi dimasukkan manual |
| Penjual | Pendaftaran, verifikasi, staf pesanan, promo, saldo dan pengajuan penarikan | Transfer bank belum otomatis |
| Platform | Moderasi, komisi, audit, tiket, laporan dan penyelesaian sengketa | Hak akses berdasarkan peran tetap |
| Infrastruktur | Migrasi, seed, worker, tes, Docker dan konfigurasi CI | Staging, observabilitas dan simulasi pemulihan belum dijalankan |

Beberapa rute menggunakan komponen dan tampilan yang sama. Pemeriksaan HTTP seluruh rute tidak menjamin semua variasi formulir telah diuji.

## Perbaikan tahap 1 dan 2

Pembatasan afiliasi toko, penyaringan data pesanan, peninjauan keterlambatan, pembagian refund dan pencegahan penarikan ganda telah diuji lokal. Jalankan migrasi dan buat ulang Prisma Client pada instalasi lama sebelum menjalankan versi baru. Lihat [aturan transaksi](BUSINESS_RULES.md) untuk keputusan bisnis sementara. Laporan, CSV, invoice dan layar admin menampilkan penyesuaian refund. Konfirmasi kiriman terlambat masih membutuhkan pemeriksaan manual.
