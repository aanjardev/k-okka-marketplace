# Alur multi-toko

| Aktor | Tanggung jawab | Batas akses |
|---|---|---|
| Tamu | Cari produk, kunjungi toko, siapkan keranjang | Masuk sebelum checkout |
| Pembeli | Kelola alamat, ikuti toko, pesan, bayar, chat, konfirmasi, komplain dan ulas | Transaksi sendiri |
| Pemilik | Daftar toko, kelola katalog, varian, stok, promosi, staf, pesanan dan penarikan | Satu toko miliknya |
| Staf | Proses pesanan dan resi | Toko yang memberikan akses |
| Admin | Verifikasi toko, moderasi, atur komisi, tangani tiket, sengketa dan pencairan | Operasi platform |
| Super admin | Kelola akses admin | Akun lain yang memenuhi syarat |

Kriteria utama untuk demo adalah satu checkout dua toko. Jika pesanan toko A dibatalkan, toko B harus tetap bisa mengirim barang. Saldo B bertambah sekali setelah selesai. Pembeli melihat rincian per toko, termasuk ongkir dan status. Jalankan skenario otomatis di [panduan pengujian](TESTING.md).
