"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import {
  Store,
  LayoutDashboard,
  Package,
  ShoppingCart,
  ShieldCheck,
  Tags,
  ChartColumn,
  Settings,
  Shield,
  LogOut,
  Mail,
  Bell,
  PlusCircle,
  Download,
  Wallet,
  Calendar,
  Printer,
  X,
} from "lucide-react";
import { products, rupiah } from "@/lib/catalog";
const statuses = [
  "Semua Pesanan",
  "Perlu Diproses",
  "Dalam Pengiriman",
  "Selesai",
  "Dibatalkan / Retur",
];
const orders = products.map((p, i) => ({
  ...p,
  buyer: [
    "Dewi Putri",
    "Agus Hadi",
    "Rina Wijaya",
    "Budi Santoso",
    "Ika Sari",
    "Andi Putra",
  ][i],
  status: statuses[[1, 2, 3, 1, 4, 3][i]],
  id: "KO-" + (1024 - i),
}));
const menus = [
  ["UTAMA", "Ringkasan / Overview"],
  [
    "KATALOG & OPERASIONAL",
    "Manajemen Produk",
    "Pesanan Masuk",
    "Verifikasi Merchant",
  ],
  ["MARKETING & KEUANGAN", "Kupon & Flash Sale", "Laporan Penjualan"],
  ["SISTEM", "Pengaturan Platform", "Log Audit & Keamanan"],
];
const icons = [
  [LayoutDashboard],
  [Package, ShoppingCart, ShieldCheck],
  [Tags, ChartColumn],
  [Settings, Shield],
];
const csv = [
  "ID,Pembeli,Produk,Total,Status",
  ...orders.map((o) => [o.id, o.buyer, o.name, o.price, o.status].join(",")),
].join("\n");
const download = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
export default function Admin() {
  const [tab, setTab] = useState(0);
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState("");
  const [list, setList] = useState<string[]>([]);
  const ref = useRef<HTMLDialogElement>(null);
  function open(title: string) {
    setModal(title);
    ref.current?.showModal();
  }
  const filtered = orders.filter(
    (o) =>
      (!tab || o.status === statuses[tab]) &&
      [o.buyer, o.id, o.name]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const order = orders.find((o) => o.id === modal);
  return (
    <div className="min-h-screen text-sm lg:grid lg:grid-cols-[288px_minmax(0,1fr)] [&_svg]:size-5">
      <aside className="bg-inverse p-5 text-[#eef0ff] print:hidden lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
        <Link href="/" className="line text-xl font-extrabold text-white">
          <Store />
          K-OkkA <span className="rounded bg-brand px-2 text-xs">PRO</span>
        </Link>
        <p className="mb-5 pl-7 text-[10px] tracking-widest text-mint">
          SELLER CENTER V2
        </p>
        <nav className="rail lg:block">
          {menus.map(([group, ...entries], i) => (
            <div key={group}>
              <h2 className="mt-6 mb-2 hidden text-[10px] font-bold tracking-wider text-surface-high lg:block">
                {group}
              </h2>
              <div className="flex lg:block">
                {entries.map((label, j) => {
                  const Icon = icons[i][j];
                  return (
                    <button
                      key={label}
                      className={`line w-full gap-3 rounded-lg px-3 py-3 whitespace-nowrap hover:bg-teal-900 ${!i ? "bg-brand text-white" : ""}`}
                      onClick={() => {
                        if (!i) window.scrollTo(0, 0);
                        else if (label === "Pesanan Masuk")
                          document.getElementById("orders")?.scrollIntoView();
                        else open(label);
                      }}
                    >
                      <Icon />
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
        <Link className="line mt-8 hidden lg:flex" href="/">
          <LogOut />
          Kembali ke Toko
        </Link>
      </aside>
      <div className="min-w-0">
        <header className="row min-h-16 bg-white px-6 py-3 shadow-sm print:hidden">
          <b>Admin Portal / Ringkasan & Pesanan</b>
          <span className="line text-xs">
            <Calendar />
            30 Hari Terakhir
          </span>
          <div className="line gap-4">
            <Link aria-label="Pesan" href="/chat">
              <Mail />
            </Link>
            <button aria-label="Notifikasi" onClick={() => open("Notifikasi")}>
              <Bell />
            </button>
            <span className="rounded-full bg-mint/50 p-2 font-bold text-primary">
              BS
            </span>
            <div>
              <b>Budi Santoso</b>
              <p className="text-xs">Super Admin</p>
            </div>
          </div>
        </header>
        <main className="space-y-6 p-4 md:p-6">
          <div className="row">
            <div>
              <h1 className="text-2xl font-extrabold">
                Selamat Datang Kembali, Budi Santoso
              </h1>
              <p className="muted mt-2">
                Ringkasan penjualan dan operasional merchant · Data simulasi
              </p>
            </div>
            <div className="row print:hidden">
              <a href={download} download="pesanan.csv" className="outline-btn">
                <Download />
                Unduh Laporan (CSV)
              </a>
              <button
                className="action"
                onClick={() => open("Tambah Produk Baru")}
              >
                <PlusCircle />
                Tambah Produk Baru
              </button>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[Wallet, ShoppingCart, Store, ChartColumn].map((Icon, i) => (
              <div className="rounded-xl bg-white p-4 shadow-sm" key={i}>
                <div className="row text-[10px] font-bold text-ink">
                  {
                    [
                      "TOTAL PENJUALAN (GMV)",
                      "TOTAL PESANAN",
                      "MERCHANT AKTIF",
                      "PLATFORM FEE NET",
                    ][i]
                  }
                  <Icon
                    className={
                      [
                        "text-brand",
                        "text-sky-700",
                        "text-orange-700",
                        "text-indigo-700",
                      ][i]
                    }
                  />
                </div>
                <p className="my-4 text-xl font-extrabold">
                  {["Rp 48.250.000", "1.280", "84 Toko", "Rp 2.450.000"][i]}
                </p>
                <p className="text-xs font-semibold text-brand">
                  {
                    [
                      "+14.2% vs bulan lalu",
                      "1.210 selesai · 70 berjalan",
                      "+4 toko minggu ini",
                      "+18.7% bulan ini",
                    ][i]
                  }
                </p>
              </div>
            ))}
          </div>
          <section id="orders" className="panel space-y-5">
            <div className="row">
              <div>
                <h2 className="heading">Daftar Pesanan & Transaksi Masuk</h2>
                <p className="muted">
                  Pesanan terbaru · Status pengiriman dan bukti bayar
                </p>
              </div>
              <div className="line print:hidden">
                <button className="outline-btn" onClick={() => window.print()}>
                  <Printer />
                  Cetak
                </button>
                <a href={download} download="pesanan.csv" className="action">
                  Ekspor Data
                </a>
              </div>
            </div>
            <div className="rail gap-5 border-b">
              {statuses.map((s, i) => (
                <button
                  key={s}
                  onClick={() => setTab(i)}
                  className={`border-b-2 pb-3 text-xs font-bold whitespace-nowrap ${i === tab ? "border-primary text-primary" : "border-transparent text-subtle"}`}
                >
                  {s} (
                  {i
                    ? orders.filter((o) => o.status === s).length
                    : orders.length}
                  )
                </button>
              ))}
            </div>
            <input
              type="search"
              className="field w-full md:max-w-sm"
              aria-label="Cari pesanan"
              placeholder="Cari pesanan, pembeli, produk..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <div className="overflow-auto">
              <table className="w-full text-left text-xs whitespace-nowrap [&_td]:p-3 [&_th]:p-3">
                <thead className="bg-surface-low text-ink">
                  <tr>
                    {[
                      "ID Pesanan",
                      "Pembeli",
                      "Produk",
                      "Total",
                      "Status",
                      "Aksi",
                    ].map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((o) => (
                    <tr key={o.id} className="border-t">
                      <td className="font-bold text-primary">#{o.id}</td>
                      <td>{o.buyer}</td>
                      <td>{o.name}</td>
                      <td>
                        <b>{rupiah(o.price)}</b>
                        <p className="mt-1">QRIS</p>
                      </td>
                      <td>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 font-semibold before:size-1.5 before:rounded-full before:bg-current ${["", "bg-amber-50 text-amber-900", "bg-sky-50 text-sky-800", "bg-mint/30 text-primary", "bg-rose-50 text-rose-800"][statuses.indexOf(o.status)]}`}
                        >
                          {o.status}
                        </span>
                      </td>
                      <td>
                        <button
                          className="font-bold text-primary"
                          onClick={() => open(o.id)}
                        >
                          Detail
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!filtered.length && (
                <p className="py-4">Pesanan tidak ditemukan.</p>
              )}
            </div>
          </section>
        </main>
      </div>
      <dialog ref={ref} aria-label={modal} className="w-[min(92vw,800px)]">
        <div className="row -mx-6 -mt-6 mb-5 bg-surface-low px-6 py-4">
          <h2 className="line heading">
            {modal === "Tambah Produk Baru" && (
              <Package className="size-10! rounded-xl bg-primary p-2.5 text-white" />
            )}
            {modal}
          </h2>
          <button aria-label="Tutup" onClick={() => ref.current?.close()}>
            <X />
          </button>
        </div>
        {modal === "Tambah Produk Baru" ? (
          <form
            className="grid gap-4 text-[13px] font-semibold sm:grid-cols-2 [&_label]:grid [&_label]:gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              setList([
                ...list,
                String(form.get("name")) +
                  " · " +
                  rupiah(Number(form.get("price"))) +
                  " · " +
                  (e.nativeEvent as SubmitEvent).submitter?.textContent,
              ]);
              setModal("Manajemen Produk");
            }}
          >
            <label>
              Nama Produk *
              <input required name="name" className="field" maxLength={100} />
            </label>
            <label>
              Kategori
              <select className="field">
                <option>Bolu Pisang</option>
                <option>Paket Hemat</option>
              </select>
            </label>
            <label>
              Brand / Merek
              <input className="field" defaultValue="K-OkkA" />
            </label>
            <label>
              Kode SKU Utama
              <input className="field" />
            </label>
            <label className="sm:col-span-2">
              Foto Produk Resmi
              <input
                className="field border-dashed border-mint p-6 file:mr-3 file:font-semibold file:text-primary"
                type="file"
                accept="image/png,image/jpeg"
              />
            </label>
            <h3 className="font-bold sm:col-span-2">
              Harga Retail & Grosir Bertingkat
            </h3>
            <label>
              Harga Eceran Normal
              <input
                name="price"
                type="number"
                min="1"
                required
                className="field"
              />
            </label>
            <label>
              Grosir (Min. 10 bungkus)
              <input type="number" min="1" className="field" />
            </label>
            <label>
              Berat Bersih (gram)
              <input type="number" min="1" className="field" />
            </label>
            <label>
              P × L × T (cm)
              <input className="field" />
            </label>
            <p className="muted sm:col-span-2">
              Demo hanya menyimpan nama, harga, dan status selama halaman
              terbuka.
            </p>
            <div className="row -mx-6 -mb-6 bg-surface-low px-6 py-4 sm:col-span-2">
              <button className="outline-btn">Simpan Draf</button>
              <button type="button" onClick={() => ref.current?.close()}>
                Batalkan
              </button>
              <button className="action">Publikasikan Produk</button>
            </div>
          </form>
        ) : order ? (
          <p>
            {order.buyer} · {order.name} · {rupiah(order.price)} ·{" "}
            {order.status}
          </p>
        ) : modal === "Manajemen Produk" ? (
          <div className="space-y-3">
            {[
              ...products.map((p) => p.name + " · " + rupiah(p.price)),
              ...list,
            ].map((s, i) => (
              <p key={i}>{s}</p>
            ))}
            <button
              className="action"
              onClick={() => setModal("Tambah Produk Baru")}
            >
              Tambah Produk Baru
            </button>
          </div>
        ) : modal === "Laporan Penjualan" ? (
          <a className="action" href={download} download="pesanan.csv">
            Unduh CSV
          </a>
        ) : (
          <p>
            {
              (
                {
                  Notifikasi: "2 pesanan perlu diproses.",
                  "Verifikasi Merchant": "3 toko menunggu verifikasi.",
                  "Kupon & Flash Sale": "HEMAT10 · Diskon 10%",
                  "Pengaturan Platform": "Indonesia · IDR · Mode simulasi",
                  "Log Audit & Keamanan": "Belum ada aktivitas.",
                } as Record<string, string>
              )[modal]
            }
          </p>
        )}
      </dialog>
    </div>
  );
}
