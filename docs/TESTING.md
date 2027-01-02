# Pengujian

Gunakan database pengujian lokal dengan seed asli. Skenario integrasi membuat akun, pesanan, mutasi saldo dan pesan, serta mengurangi stok. Jangan menjalankannya pada data pelanggan. Jalankan tes stok tanpa worker agar waktu kedaluwarsa dikendalikan tes.

```sh
npm run lint
npm test
npm run build
npm run test:stock
npm run test:safeguards
npm run worker -- --once
npx playwright install chromium
export LOCAL_SERVER_LOG="$(mktemp)"
npm start -- -H 127.0.0.1 > "$LOCAL_SERVER_LOG" 2>&1 &
```

Setelah server siap, gunakan terminal yang sama. Jeda menjaga batas frekuensi login. Jika memakai Chrome lokal, tentukan CHROME_PATH ke executable sebagai pengganti instalasi Chromium.

```sh
node check.mjs
npm run test:auth
sleep 12
npm run test:market
sleep 12
npm run test:e2e
```

- Vitest menguji batas harga grosir, diskon dan pembulatan.
- Tes stok memperebutkan satu unit terakhir dan mengulang pelepasan reservasi.
- Pemeriksaan rute melihat respons HTTP tamu dan konten sampel. Akses terproteksi diuji terpisah.
- Tes akun mengambil OTP dari log privat server lokal. Hapus log setelah server berhenti.
- Tes API memeriksa transaksi lintas toko, pembayaran berulang, penolakan akses, komplain, pembatalan, saldo dan lampiran.
- Playwright menguji checkout pembeli 390 px serta navigasi penjual dan admin 1340 px.

Sebelum rilis, uji pengiriman OTP nyata, harga kurir, pembayaran tertunda, webhook ganda, gangguan penyedia, pemulihan database serta akses lintas peran dengan data staging.

Tes safeguards menjalankan skenario akses staf, penonaktifan pemilik, privasi, alamat utama, beli langsung, ongkir, refund sebagian, kiriman hilang dan pembukuan dalam transaksi yang dibatalkan kembali. Tes browser memverifikasi isi keranjang tetap tersimpan sesudah beli langsung.
