# K-OkkA Marketplace

Prototipe Next.js untuk toko bolu pisang cokelat. Node.js 24 dan npm.

```sh
npm ci
npm run dev
```

- http://localhost:3000/ — katalog, pencarian, promo, dan keranjang sementara.
- http://localhost:3000/admin — dashboard publik dengan data simulasi.

Harga, paket, diskon, penjualan, dan pesanan hanya contoh. Keranjang hilang saat halaman dimuat ulang. Belum ada login, database, atau pembayaran. Jangan masukkan data pelanggan sebelum akses admin dilindungi.

Jalankan `npm run lint && npm run build` untuk validasi. Saat server aktif, jalankan `node check.mjs` untuk memeriksa kedua halaman.
