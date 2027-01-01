# Database

Skema lengkap tersedia di [schema.prisma](../prisma/schema.prisma). Terapkan migrasi berurutan dengan `npx prisma migrate deploy`. Seed hanya digunakan untuk pengembangan lokal.

| Kelompok | Relasi penting |
|---|---|
| Identitas | User terhubung ke Session, Account, Address, Store dan Staff |
| Katalog | Store memiliki Product, setiap Variant memiliki stok dan riwayat Movement |
| Pembelian | CartItem mengacu ke Variant. Checkout memiliki beberapa Payment dan StoreOrder |
| Pemenuhan | StoreOrder mencatat OrderLine, OrderEvent dan Issue. Review terkait baris pesanan |
| Keuangan | Ledger menyimpan mutasi per toko. Withdrawal menyimpan permintaan dan hasil pemeriksaan |
| Interaksi | Message, Notice, Ticket, Favorite, Follow dan ProductView mengacu ke pengguna |

Kunci gabungan pengguna dan requestKey mencegah checkout ganda. Referensi unik pada Ledger menghindari pembukuan ganda. Harga dan nama tersimpan pada baris pesanan agar perubahan katalog tidak mengubah transaksi sebelumnya. Nilai uang memakai rupiah bulat.
