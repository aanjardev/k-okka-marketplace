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

## Alamat pengiriman

- `GET /api/regions?q=kebon%20jeruk%20jakarta` menerima 3–80 karakter dan mengembalikan maksimal 20 pasangan `code` dan `name`. Data wilayah berasal dari paket lokal `idn-area-data`. Kode pos diisi pengguna dan diperiksa format lima digitnya.
- Gunakan `POST /api/market` dengan operasi `address` untuk menambah alamat. Setiap akun dapat menyimpan hingga 30 alamat. Server menentukan nama wilayah dari kode desa atau kelurahan.

```json
{"action":"address","label":"Rumah","recipient":"Ayu Putri","phone":"081200000000","village":"31.73.05.1001","postal":"11530","detail":"Jalan Contoh No. 1","notes":"Pagar hijau","main":true}
```

- Untuk mengedit, sertakan `id` dan `version` dari alamat tersimpan. Kedua kolom ini juga diperlukan untuk `primaryAddress` dan `removeAddress`. Jika versi berubah, muat ulang alamat sebelum mengirim ulang.
- Pilihan tujuan sementara disimpan per tab. Checkout mengirim `address` dan `addressVersion`. Lengkapi alamat lama yang belum memiliki data penerima atau wilayah sebelum checkout. Pesanan menyimpan salinan alamat saat transaksi.

## Chat pembeli dan toko

Gunakan `POST /api/market` dengan sesi aktif. Pembeli membuka `/chat?store=<id>`, sedangkan pemilik toko membuka `/seller/chat?buyer=<id>`.

- `message` menerima `storeId`, `body` hingga 1.400 karakter, dan `photo` dari unggahan privat. Isi teks atau foto wajib ada. Untuk membalas sebagai toko, sertakan `recipient` berisi ID pembeli yang pernah menghubungi toko tersebut.
- Gunakan `requestKey` berupa UUID yang sama saat mengulang pengiriman pesan yang sama. Server mengembalikan ID pesan sebelumnya jika seluruh isinya cocok.
- `replyToId` harus berasal dari percakapan yang sama. Sertakan salah satu dari `productId` atau `orderId` untuk menyertakan produk toko atau pesanan pembeli di toko tersebut.
- `seen` menerima `seller` berupa boolean, `id` lawan bicara, dan `ids` berisi 1–100 ID pesan yang terlihat. Hanya pesan masuk dalam percakapan tersebut yang berubah.
