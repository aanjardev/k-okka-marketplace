# Aturan transaksi

Parameter berikut merupakan asumsi versi lokal dan perlu persetujuan bisnis sebelum peluncuran.

- Stok dipesan selama 15 menit. Pembayaran gagal boleh dicoba ulang selama waktu tersisa. Pembayaran eksternal dengan sesi aktif perlu konfirmasi gateway sebelum pelepasan stok.
- Harga grosir mulai 10 unit per varian. Gunakan harga terendah antara promo aktif dan harga yang memenuhi syarat. Diskon voucher dibulatkan ke bawah.
- Satu voucher per toko dalam satu checkout. Komisi dihitung dari subtotal setelah diskon yang ditanggung penjual. Ongkir lokal per kilogram dibulatkan ke atas, Rp12.000 reguler atau Rp24.000 ekspres.
- Pembayaran mengaktifkan setiap pesanan toko. Penjual memproses, mengepak dan memasukkan resi. Pembeli mengonfirmasi penerimaan dan penyelesaian.
- Dalam simulasi lokal, pesanan baru tanpa tindakan selama 24 jam dibatalkan. Pesanan diterima selama 48 jam dapat diselesaikan otomatis. Sengketa terbuka menahan proses.
- Refund penuh sebelum pengiriman mengembalikan stok. Barang yang sudah dikirim perlu pemeriksaan fisik sebelum penyesuaian stok. Pembatalan satu toko mempertahankan pesanan toko lain.
- Saldo penjual dibukukan setelah pesanan selesai. Pengajuan pencairan mengurangi saldo tersedia. Penolakan mengembalikan saldo satu kali.
