# K-OkkA Marketplace

Prototipe Next.js untuk toko bolu pisang cokelat. Node.js 24 dan npm.

```sh
npm ci
npm run dev
```

- http://localhost:3000/ — katalog, pencarian, promo, dan detail produk di `/product/original`.
- `/cart`, `/checkout`, `/orders/KO-1024` — simulasi belanja dengan tiga barang awal dan voucher HEMAT10.
- `/chat` — percakapan lokal tanpa pengiriman pesan ke pihak lain.
- http://localhost:3000/admin — dashboard publik dengan data simulasi.

Harga, paket, diskon, penjualan, dan pesanan hanya contoh. Keranjang dan pesanan kembali ke data contoh saat dimuat ulang. Formulir admin hanya menyimpan nama, harga dan status sementara di halaman admin. Belum ada login, database, atau pembayaran. Jangan masukkan data pelanggan sebelum akses admin dilindungi.

Jalankan `npm run lint && npm run build` untuk validasi. Saat server aktif, jalankan `node check.mjs` untuk memeriksa tujuh halaman.

## Data demo

Katalog berisi 10 paket simulasi dari empat toko dengan enam foto produk. Harga, ulasan, promo, stok dan identitas toko hanya untuk pratinjau. Satu tarif pengiriman berlaku untuk seluruh pesanan demo. Wishlist dan pilihan chat memakai state lokal. Lampiran chat hanya menampilkan nama berkas. Foto pada formulir admin dipratinjau di browser tanpa diunggah.
