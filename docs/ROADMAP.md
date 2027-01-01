# Prioritas lanjutan

1. **Validasi staging** — uji OTP, Google, R2, Pusher dan Redis. Cocokkan nilai tagihan dan status Snap terhadap webhook, termasuk timeout dan pembayaran terlambat. Pastikan penanganan manual untuk transaksi yang tidak bisa direkonsiliasi.
2. **Operasi keuangan dan logistik** — sepakati kebijakan komisi, retur dan pencairan. Hubungkan refund gateway, transfer penjual, pemesanan kurir, pickup dan pelacakan. Uji kegagalan sebagian pada checkout dua toko.
3. **Kesiapan rilis** — pisahkan kueri per halaman, uji beban, terapkan pemantauan kesalahan, audit izin, retensi data pribadi serta latihan pemulihan cadangan. Tunda transaksi uang nyata sampai rekonsiliasi dan pemulihan lulus.
4. **Pengembangan berikutnya** — impor produk massal, tingkatan grosir tambahan, kombinasi promo ongkir, analitik penjual, izin rinci, penggantian email, penutupan akun dan SEO. Evaluasi COD dan dompet pembeli bersama tim bisnis.
