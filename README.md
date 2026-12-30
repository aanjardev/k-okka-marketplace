# K-OkkA Marketplace

Prototipe frontend Next.js untuk marketplace bolu pisang cokelat dengan gaya visual Stitch. Semua data pada aplikasi ini bersifat simulasi frontend dan disimpan di sesi tab browser.

## Menjalankan aplikasi

```sh
npm ci
npm run dev
```

Buka `http://localhost:3000/`.

## Alur pembeli

- Katalog, pencarian, kategori, promo, flash sale, toko, wishlist, dan detail produk
- Keranjang dan checkout dengan alamat, pengiriman, voucher HEMAT10, dan pembayaran demo
- Pembayaran menunggu, berhasil, gagal, kedaluwarsa, invoice, pelacakan, ulasan, komplain, dan retur
- Login, daftar, verifikasi OTP demo `123456`, lupa kata sandi, profil, alamat, keamanan, notifikasi, dan bantuan
- Chat toko serta halaman informasi marketplace

## Portal operasional

- `/seller` berisi dashboard seller, produk, stok, pesanan, pengiriman, chat, saldo, laporan, profil, dan ulasan
- `/admin` berisi dashboard admin, produk, kategori, stok, pesanan, merchant, pelanggan, promosi, banner, refund, review, laporan, pengaturan, dan audit
- `/admin/login` menyediakan akses admin demo
- Perubahan data hanya berlangsung selama sesi browser

## Validasi

```sh
npm run lint
npm run build
node check.mjs
```

`check.mjs` memeriksa halaman utama, detail produk, dan seluruh 77 rute halaman.

Harga, stok, foto, identitas toko, dan transaksi hanyalah contoh. Tidak ada database, autentikasi nyata, pembayaran, pengiriman, atau pesan eksternal.
