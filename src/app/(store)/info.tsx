"use client";
import Link from "next/link";
import { useMarket } from "@/components/market";
import { Tickets } from "@/components/tickets";
import { ChevronRight, MessagesSquare } from "@/components/icons";
const pages: Record<string, string[]> = {
  about: [
    "Tentang K-OkkA",
    "Camilan untuk setiap momen",
    "K-OkkA mempertemukan pencinta bolu pisang cokelat dengan toko pilihan. Temukan paket sarapan, oleh-oleh, hingga paket grosir untuk acara keluarga.",
    "Kenali penjual",
    "Kunjungi profil toko untuk melihat lokasi asal, pilihan paket, dan menghubungi penjual sebelum membeli.",
  ],
  help: [
    "Pusat Bantuan",
    "Bagaimana cara memakai voucher?",
    "Pilih Pakai voucher di halaman Promo atau masukkan HEMAT10 di keranjang. Pastikan diskon muncul di ringkasan.",
    "Di mana saya bisa melacak pesanan?",
    "Buka Akun, pilih Pesanan Saya, lalu Detail pesanan. Nomor resi dan riwayat pengiriman tersedia setelah pembayaran berhasil.",
    "Pembayaran gagal?",
    "Buka Pesanan Saya dan pilih Lanjutkan pembayaran. Gunakan tombol simulasi tanpa mengirim uang.",
  ],
  contact: [
    "Hubungi Kami",
    "Butuh bantuan terkait pesanan?",
    "Gunakan chat toko untuk pertanyaan produk atau kirim tiket kepada admin melalui formulir ini.",
  ],
  "how-to-order": [
    "Cara Belanja",
    "01 · Pilih paket",
    "Buka katalog dan pilih jumlah bungkus. Klik Tambah ke Keranjang.",
    "02 · Periksa pesanan",
    "Pilih produk di keranjang, masukkan voucher lalu lanjut checkout. Masuk ke akun Anda dan pilih alamat, pengiriman, serta metode pembayaran.",
    "03 · Lacak pengiriman",
    "Simulasikan pembayaran berhasil lalu buka Detail pesanan. Konfirmasi penerimaan untuk memberi ulasan.",
  ],
  shipping: [
    "Pengiriman",
    "Pilihan pengiriman",
    "Periksa biaya dan estimasi tiba pada langkah pengiriman. Tarif lokal dihitung per toko dan per kilogram.",
    "Perubahan alamat",
    "Tambahkan alamat di Akun atau pilih alamat lain saat checkout. Perubahan setelah pemesanan tidak mengubah alamat pada invoice.",
  ],
  "refund-policy": [
    "Retur & Pengembalian Dana",
    "Produk rusak atau tidak sesuai",
    "Buka Detail pesanan dan pilih Ajukan Komplain. Jelaskan masalah dan simpan foto kemasan untuk pemeriksaan.",
    "Pengajuan retur",
    "Setelah konfirmasi penerimaan, pilih Ajukan retur. Pilih alasan lalu kirim keterangan. Status pengajuan tampil pada Pesanan Saya. Tidak ada pengembalian uang nyata dalam demo.",
  ],
  privacy: [
    "Kebijakan Privasi",
    "Data sesi",
    "Data akun, alamat, pesanan, dan pesan disimpan di server. Keranjang tamu tersimpan dalam sesi browser.",
    "Kontrol data",
    "Gunakan data fiktif. Hubungi admin melalui tiket bantuan untuk permintaan terkait data akun.",
  ],
  terms: [
    "Syarat & Ketentuan",
    "Penggunaan prototipe",
    "Seluruh harga, produk, stok, transaksi, dan identitas dalam pratinjau ini adalah contoh. Tidak ada pengiriman fisik atau kewajiban pembayaran.",
    "Akun dan toko",
    "Gunakan identitas contoh saat mencoba fitur pembeli, seller, dan admin. Jangan memasukkan data sensitif atau melakukan transfer.",
  ],
};
export function Info({ view }: { view: string }) {
  const [title, ...copy] = pages[view];
  const { content } = useMarket();
  return (
    <main className="desk">
      <div className="row rounded-2xl bg-primary p-6 text-white md:p-9">
        <div>
          <p className="mb-2 text-xs font-bold tracking-widest text-mint">
            K-OKKA · DEMO
          </p>
          <h1 className="text-2xl font-extrabold">{title}</h1>
        </div>
        <Link href="/chat" className="outline-btn">
          <MessagesSquare />
          Chat toko
        </Link>
      </div>
      <div className="grid items-start gap-5 md:grid-cols-[260px_1fr]">
        <nav className="panel rail gap-1 md:grid">
          {Object.entries(pages).map(([k, [t]]) => (
            <Link
              className={
                "line justify-between rounded-lg p-3 font-semibold whitespace-nowrap hover:bg-surface-low " +
                (view === k ? "bg-mint/30 text-primary" : "")
              }
              key={k}
              href={"/" + k}
            >
              {t}
              <ChevronRight className="size-4" />
            </Link>
          ))}
        </nav>
        <section className="panel space-y-6">
          {copy.map((t, i) =>
            i % 2 ? null : (
              <div key={t}>
                <h2 className="heading">{t}</h2>
                <p className="mt-2 max-w-prose leading-7 text-subtle">
                  {copy[i + 1]}
                </p>
              </div>
            ),
          )}
          {view === "help" &&
            content
              .filter((c) => c.kind === "faq" && c.active)
              .map((c) => (
                <div key={c.id}>
                  <h2 className="heading">{c.title}</h2>
                  <p>{c.body}</p>
                </div>
              ))}
          {view === "contact" ? (
            <Tickets />
          ) : (
            <div className="line">
              <Link
                className="action"
                href={
                  view === "about"
                    ? "/stores"
                    : view === "how-to-order"
                      ? "/products"
                      : "/orders"
                }
              >
                {view === "about"
                  ? "Jelajahi toko"
                  : view === "how-to-order"
                    ? "Mulai belanja"
                    : "Pesanan saya"}
              </Link>
              <Link className="outline-btn" href="/contact">
                Hubungi kami
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
