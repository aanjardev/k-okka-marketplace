# Aturan transaksi

Parameter berikut merupakan asumsi versi lokal dan perlu persetujuan bisnis sebelum peluncuran.

- Stok dipesan selama 15 menit. Pembayaran gagal boleh dicoba ulang selama waktu tersisa. Pembayaran eksternal dengan sesi aktif perlu konfirmasi gateway sebelum pelepasan stok.
- Harga grosir mulai 10 unit per varian. Gunakan harga terendah antara promo aktif dan harga yang memenuhi syarat. Diskon voucher dibulatkan ke bawah.
- Satu voucher per toko dalam satu checkout. Komisi dihitung dari subtotal setelah diskon yang ditanggung penjual. Ongkir lokal per kilogram dibulatkan ke atas, Rp12.000 reguler atau Rp24.000 ekspres.
- Pembayaran mengaktifkan setiap pesanan toko. Penjual memproses, mengepak dan memasukkan resi. Pembeli mengonfirmasi penerimaan dan penyelesaian.
- Dalam simulasi lokal, pesanan baru tanpa tindakan selama 24 jam dibatalkan. Pesanan diterima selama 48 jam dapat diselesaikan otomatis. Sengketa terbuka menahan proses.
- Refund penuh sebelum pengiriman mengembalikan stok. Barang yang sudah dikirim perlu pemeriksaan fisik sebelum penyesuaian stok. Pembatalan satu toko mempertahankan pesanan toko lain.
- Saldo penjual dibukukan setelah pesanan selesai. Pengajuan pencairan mengurangi saldo tersedia. Penolakan mengembalikan saldo satu kali.

## Pembatasan akses

- Pemilik dan staf tidak dapat membeli dari toko sendiri. Calon staf harus menyelesaikan semua pesanan aktif di toko tersebut. Admin baru harus memakai akun tanpa afiliasi toko. Admin yang terlibat dalam transaksi tidak boleh memutus sengketanya sendiri.
- Menonaktifkan pemilik menghentikan penjualan baru dan pencairan. Status verifikasi toko tetap tersimpan. Pengaktifan kembali akun memulihkan akses sesuai status toko.
- Toko hanya menerima pesanan dari checkout yang sudah dibayar. Nama, alamat dan catatan pengiriman disembunyikan dari toko setelah pesanan selesai, dibatalkan atau dikembalikan penuh. Alamat checkout baru menyertakan kode pos bila tersedia.

## Tenggat dan bukti pengiriman

Worker memeriksa pesanan secara berkala. Dalam mode lokal, batas penerimaan pesanan baru adalah 24 jam. Penjual memiliki 48 jam sejak mulai memproses untuk memasukkan resi. Mengubah status ke dikemas tidak memperpanjang waktu. Pembatalan otomatis mengembalikan stok dan kuota voucher. Sengketa terbuka menahan tindakan otomatis.

Kiriman tanpa konfirmasi selama tujuh hari masuk daftar pemeriksaan admin. Admin meninjau bukti di detail pesanan, lalu mencatat hasil yang dapat dibaca pembeli. Konfirmasi penerimaan memulai masa komplain 48 jam. Paket yang terbukti hilang mendapatkan refund penuh dalam simulasi lokal tanpa penambahan stok. Refund eksternal tetap memerlukan rekonsiliasi dengan penyedia. Jangan menggunakan simulasi untuk dana nyata.

## Perhitungan refund

Jumlah awal tetap tersimpan di pesanan. Refund mengurangi nilai barang yang dibayar pembeli terlebih dahulu, kemudian ongkir. Subsidi voucher platform berkurang sebanding dengan nilai barang tersisa. Komisi dihitung kembali dari nilai barang tersisa termasuk subsidi, memakai persentase saat checkout. Nilai rupiah dibulatkan ke bawah. Pesanan lama tanpa rekaman persentase memakai prorata komisi awal ketika sengketa baru diputus. Migrasi tidak mengubah saldo historis yang sudah dibukukan.

Contoh tagihan Rp36.000 terdiri atas produk Rp24.000 dan ongkir Rp12.000. Setelah refund Rp30.000, sisa tagihan Rp6.000 seluruhnya untuk ongkir. Komisi dan saldo penjual menjadi Rp0. Sisa tagihan ditambah subsidi harus sama dengan ongkir tersisa, komisi dan bagian penjual.

Tiap permintaan penarikan memakai kunci unik per toko. Pengulangan permintaan dengan kunci, rekening dan nominal yang sama mengembalikan pengajuan sebelumnya. Transfer ke bank masih diverifikasi manual.
