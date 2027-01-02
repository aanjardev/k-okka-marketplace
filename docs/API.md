# API internal

Gunakan cookie sesi Better Auth. Permintaan perubahan dari browser harus berasal dari origin BETTER_AUTH_URL. Jangan simpan respons akun dalam cache publik.

| Metode dan jalur | Fungsi |
|---|---|
| GET dan POST /api/auth/* | Registrasi, OTP, sesi, masuk dan pemulihan akun |
| GET /api/market | Data yang dapat dilihat oleh sesi aktif |
| POST /api/market | JSON berisi action dan parameter operasi |
| POST /api/rates | Tarif kurir sandbox untuk alamat dan item pengguna |
| POST /api/pay | URL Snap untuk checkout milik pengguna |
| POST /api/webhooks/midtrans | Periksa tanda tangan lalu ambil status dari gateway |
| POST /api/photo | Byte JPEG, PNG atau WebP hingga 4 MiB. Gunakan ?public=1 khusus foto publik |
| GET /images/upload-*.webp | Foto publik atau lampiran yang dapat dibaca sesi aktif |
| POST /api/realtime | Otorisasi kanal privat pengguna |

Contoh isi permintaan untuk menambahkan satu varian ke keranjang

```json
{"action":"cart","id":"original","qty":1}
```

Untuk checkout kirim requestKey unik, ID address, items berisi ID varian, expected dalam rupiah dan delivery dengan kunci ID toko. Tiap delivery berisi shipping, voucher dan notes. Ulangi requestKey yang sama hanya untuk permintaan yang sama. Contoh lengkap ada di [tes integrasi](../tests/market.mjs).

Status 400 menunjukkan isian tidak valid, 401 memerlukan sesi, 403 akses ditolak, 409 konflik data, 503 layanan belum tersedia. Muat ulang stok dan tarif sebelum mengonfirmasi perubahan jumlah pembayaran.

## Perubahan transaksi

- Untuk beli langsung, sertakan directQty bernilai 1–99 dengan satu ID varian di items pada permintaan tarif dan checkout. Keranjang tersimpan tidak diubah.
- Operasi withdraw memerlukan requestKey berupa UUID, amount dan bank. Gunakan kembali kunci untuk percobaan ulang yang sama.
- Operasi order untuk kiriman yang sudah masuk tinjauan menerima step berupa confirmDelivery atau lost, serta text berisi hasil pemeriksaan minimal delapan karakter. Hanya admin yang tidak terlibat dalam transaksi boleh mengambil keputusan. Keputusan lost yang memicu refund hanya tersedia secara lokal.
