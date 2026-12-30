"use client";
import { useHistory } from "@/app/(store)/history";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Upload,
  Filter,
  Store,
  ShoppingCart,
  ChartColumn,
  PlusCircle,
  Download,
  Wallet,
  Printer,
} from "@/components/icons";
import { products, rupiah, categoryNames } from "@/lib/catalog";
import { useDemo, useInventory } from "@/lib/demo";
import { useItems, useAudit } from "./data";
const statuses = [
  "Semua Pesanan",
  "Perlu Diproses",
  "Dalam Pengiriman",
  "Selesai",
  "Dibatalkan / Retur",
];
const samples = products.slice(0, 6).map((p, i) => ({
  ...p,
  payment: "QRIS",
  shipping: "Reguler",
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

export function Dashboard({
  base,
  path,
  name,
}: {
  base: string;
  path: string;
  name: string;
}) {
  const router = useRouter();
  const [changes, save] = useDemo<Record<string, string>>("statuses", {});
  const { log } = useAudit();
  const seller = base === "/seller";
  const { orders: receipts, update } = useHistory();
  const [catalog] = useItems();
  const purchases = receipts
    .filter((o) => o.status === "paid")
    .flatMap((o) => {
      const lines = products.filter(
        (p) => o.items[p.image] && (!seller || p.merchant === 0),
      );
      if (!lines.length) return [];
      const total = lines.reduce(
        (sum, p) => sum + p.price * o.items[p.image],
        0,
      );
      return [
        {
          ...lines[0],
          name: lines.map((p) => p.name + " × " + o.items[p.image]).join(" · "),
          price: seller ? total : total + o.fee - o.discount,
          id: o.id,
          buyer: o.buyer,
          status: o.received ? statuses[3] : (o.fulfillment ?? statuses[2]),
          shipping: o.shipping,
          payment: o.payment,
        },
      ];
    });
  const orders = [
    ...purchases,
    ...samples
      .slice(1)
      .filter((p) => !seller || !p.merchant)
      .map((p) => ({ ...p, status: changes[p.id] ?? p.status })),
  ];
  const csv = [
    "ID,Pembeli,Produk,Total,Status",
    ...orders.map((o) =>
      [o.id, o.buyer, o.name, o.price, o.status]
        .map((cell) => {
          const value = String(cell);
          return (
            '"' +
            (/^[\s=+@-]/.test(value) ? "'" : "") +
            value.replaceAll('"', '""') +
            '"'
          );
        })
        .join(","),
    ),
  ].join("\n");
  const download = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
  const [advanced, setAdvanced] = useState(false);
  const [min, setMin] = useState("");
  const [tab, setTab] = useState(0);
  const [query, setQuery] = useState("");
  const filtered = orders.filter(
    (o) =>
      (!tab || o.status === statuses[tab]) &&
      (!advanced || o.price >= Number(min)) &&
      [o.buyer, o.id, o.name]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );

  const detail = orders.find((o) => o.id === path.split("/")[1]);
  if (path.startsWith("orders/") && !detail)
    return (
      <Link href={base + "/orders"} className="action">
        Lihat pesanan yang tersedia
      </Link>
    );
  if (detail)
    return (
      <section className="panel form-stack">
        <div className="row">
          <b>{detail.buyer}</b>
          <span className="chip">{detail.status}</span>
        </div>
        <div className="row rounded-xl bg-surface-low p-5">
          <span>{detail.name}</span>
          <b>{rupiah(detail.price)}</b>
        </div>
        <p>
          {detail.shipping} · {detail.payment}
        </p>
        <label>
          Status pesanan
          <select
            className="field"
            value={detail.status}
            onChange={(e) => {
              if (purchases.some((p) => p.id === detail.id))
                update(detail.id, {
                  fulfillment: e.target.value,
                  received: e.target.value === statuses[3],
                });
              else save({ ...changes, [detail.id]: e.target.value });
              log(detail.id + " · " + e.target.value);
            }}
          >
            {statuses.slice(1).map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <div className="row">
          <Link href={base + "/orders"} className="outline-btn">
            Semua pesanan
          </Link>
          <button className="action" onClick={() => window.print()}>
            Cetak pesanan
          </button>
        </div>
      </section>
    );
  const sales = orders
    .filter((o) => o.status !== statuses[4])
    .reduce((n, o) => n + o.price, 0);
  return (
    <>
      {path === "reports" && (
        <section className="panel space-y-4">
          <p className="muted">
            Nilai pesanan per status · Tidak termasuk pembatalan dalam total
          </p>
          <b className="text-3xl text-primary">{rupiah(sales)}</b>
          {statuses.slice(1).map((x) => {
            const amount = orders
              .filter((o) => o.status === x)
              .reduce((n, o) => n + o.price, 0);
            return (
              <div key={x}>
                <div className="row">
                  <span>{x}</span>
                  <b>{rupiah(amount)}</b>
                </div>
                <progress
                  className="mt-2 h-3 w-full"
                  value={amount}
                  max={Math.max(sales, amount, 1)}
                />
              </div>
            );
          })}
        </section>
      )}
      {!path && (
        <>
          {" "}
          <div className="row">
            <div>
              <h1 className="text-2xl font-extrabold">
                Selamat Datang Kembali, {name}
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
                onClick={() => router.push(base + "/products/create")}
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
                      seller ? "PRODUK" : "MERCHANT AKTIF",
                      seller ? "SELESAI" : "PLATFORM FEE NET",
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
                  {seller
                    ? [
                        rupiah(sales),
                        orders.length,
                        catalog.filter((p) => !p.merchant).length,
                        orders.filter((o) => o.status === statuses[3]).length,
                      ][i]
                    : ["Rp 48.250.000", "1.280", "84 Toko", "Rp 2.450.000"][i]}
                </p>
                <p className="text-xs font-semibold text-brand">
                  {seller ? (
                    "Toko saya"
                  ) : (
                    <>
                      {
                        [
                          "+14.2% vs bulan lalu",
                          "1.210 selesai · 70 berjalan",
                          "+4 toko minggu ini",
                          "+18.7% bulan ini",
                        ][i]
                      }
                    </>
                  )}
                </p>
              </div>
            ))}
          </div>
        </>
      )}{" "}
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
              {i ? orders.filter((o) => o.status === s).length : orders.length})
            </button>
          ))}
        </div>
        <div className="row">
          <input
            type="search"
            className="field w-full md:max-w-sm"
            aria-label="Cari pesanan"
            placeholder="Cari pesanan, pembeli, produk..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            className="chip"
            aria-pressed={advanced}
            onClick={() => setAdvanced(!advanced)}
          >
            <Filter />
            Filter Lanjutan
          </button>
        </div>
        {advanced && (
          <label className="line">
            Minimum total (Rp)
            <input
              className="field"
              type="number"
              min="0"
              value={min}
              onChange={(e) => setMin(e.target.value)}
            />
          </label>
        )}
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
                    <p className="mt-1">{o.payment}</p>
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
                      onClick={() => router.push(base + "/orders/" + o.id)}
                    >
                      Detail
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length && <p className="py-4">Pesanan tidak ditemukan.</p>}
        </div>
      </section>
    </>
  );
}
export function ProductEditor({ base, id }: { base: string; id: string }) {
  const router = useRouter();
  const [items, setItems] = useItems();
  const [stock, setStock] = useInventory();
  const { log } = useAudit();
  const item = items.find(
    (p) => p.id === id && (base === "/admin" || !p.merchant),
  );
  const fields = item?.fields ?? {};
  const [images, setImages] = useState<string[]>([]);
  const [variants, setVariants] = useState(
    item?.variants ?? ["1 bungkus", "5 bungkus", "10 bungkus"],
  );
  const [variant, setVariant] = useState("");

  if (id !== "create" && !item)
    return (
      <Link className="action" href={base + "/products"}>
        Kembali ke daftar produk
      </Link>
    );
  return (
    <div className="panel mx-auto max-w-4xl overflow-hidden">
      {" "}
      <form
        className="grid gap-4 text-[13px] font-semibold sm:grid-cols-6 [&_label]:grid [&_label]:min-w-0 [&_label]:gap-2 [&_input]:w-full [&_label]:font-semibold [&_label]:text-[13px]"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);

          const key = item?.id ?? "local-" + Date.now();
          const entry = {
            id: key,
            name: String(form.get("name")),
            price: Number(form.get("price")),
            photo: item?.photo ?? "original",
            merchant: item?.merchant ?? 0,
            state:
              (e.nativeEvent as SubmitEvent).submitter?.textContent ===
              "Simpan Draf"
                ? "Draf"
                : "Aktif",
            fields: Object.fromEntries(form) as Record<string, string>,
            variants,
          };
          setItems([entry, ...items.filter((p) => p.id !== key)]);
          setStock({ ...stock, [key]: Number(form.get("stock")) });
          log(entry.name + " · " + entry.state);
          router.push(base + "/products");
        }}
      >
        <div className="rail items-center justify-between gap-3 sm:col-span-6">
          {["Info Dasar", "Harga & Grosir", "Varian & Stok", "Pengiriman"].map(
            (step, i) => (
              <a
                className="line whitespace-nowrap text-xs"
                key={step}
                href={"#section-" + i}
              >
                <span
                  className={`grid size-6 place-items-center rounded-full ${i ? "bg-surface-mid" : "bg-primary text-white"}`}
                >
                  {i + 1}
                </span>
                {step}
              </a>
            ),
          )}
        </div>
        <label id="section-0" className="sm:col-span-6">
          Nama Produk *
          <input
            required
            name="name"
            defaultValue={item?.name}
            className="field"
            maxLength={100}
            placeholder="Contoh: Bolu Pisang Cokelat Original"
          />
        </label>
        <label className="sm:col-span-2">
          Kategori
          <select
            className="field"
            name="category"
            defaultValue={fields.category}
          >
            {categoryNames.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="sm:col-span-2">
          Brand / Merek
          <input
            className="field"
            name="brand"
            defaultValue={fields.brand ?? "K-OkkA"}
          />
        </label>
        <label className="sm:col-span-2">
          Kode SKU Utama
          <input
            className="field"
            name="sku"
            defaultValue={fields.sku}
            placeholder="#KO-2026"
          />
        </label>
        <label className="sm:col-span-6">
          Foto Produk Resmi (maks. 5 foto)
          <span className="grid cursor-pointer justify-items-center gap-2 rounded-xl bg-surface-low p-4 text-primary focus-within:ring-2">
            <Upload className="size-10! rounded-full bg-mint p-2" />
            Pilih Berkas Komputer
            <small>JPG atau PNG · Pratinjau lokal</small>
            <span className="line">
              {images.map((url, i) => (
                <span
                  key={i}
                  className="size-14 rounded-lg bg-cover bg-center"
                  style={{ backgroundImage: 'url("' + url + '")' }}
                />
              ))}
            </span>
            <input
              className="sr-only"
              type="file"
              multiple
              accept="image/png,image/jpeg"
              onChange={async (e) => {
                const files = Array.from(e.target.files || [])
                  .filter((f) => ["image/png", "image/jpeg"].includes(f.type))
                  .slice(0, 5);
                setImages(
                  await Promise.all(
                    files.map(
                      (f) =>
                        new Promise<string>((resolve) => {
                          const reader = new FileReader();
                          reader.onload = () => resolve(String(reader.result));
                          reader.onerror = () => resolve("");
                          reader.readAsDataURL(f);
                        }),
                    ),
                  ),
                );
              }}
            />
          </span>
        </label>
        <section
          id="section-1"
          className="grid gap-3 rounded-xl bg-surface-low p-4 sm:col-span-6 sm:grid-cols-3 [&_input]:bg-white"
        >
          <h3 className="font-bold sm:col-span-3">
            Harga Retail & Grosir Bertingkat
          </h3>
          {[
            "Harga Eceran Normal",
            "Grosir (Min. 10 bungkus)",
            "Grosir (Min. 50 bungkus)",
          ].map((label, i) => (
            <label key={label}>
              {label}
              <input
                name={i ? "wholesale" + i : "price"}
                type="number"
                min="1"
                required={!i}
                className="field"
                defaultValue={i ? fields["wholesale" + i] : item?.price}
                placeholder="Rp"
              />
            </label>
          ))}
        </section>
        <div id="section-2" className="space-y-2 sm:col-span-3">
          <h3>Varian Tersedia</h3>
          <div className="flex flex-wrap gap-1">
            {variants.map((v) => (
              <button
                className="chip"
                key={v}
                type="button"
                onClick={() => setVariants(variants.filter((x) => x !== v))}
              >
                {v} ×
              </button>
            ))}
          </div>
          <div className="line">
            <input
              className="field"
              aria-label="Varian baru"
              value={variant}
              onChange={(e) => setVariant(e.target.value)}
              placeholder="Varian baru"
            />
            <button
              type="button"
              className="chip"
              onClick={() => {
                if (variant.trim())
                  setVariants([...new Set([...variants, variant.trim()])]);
                setVariant("");
              }}
            >
              + Tambah
            </button>
          </div>
        </div>
        <div id="section-3" className="space-y-2 sm:col-span-3">
          <h3>Spesifikasi Pengiriman Kurir</h3>
          <label>
            Stok tersedia
            <input
              className="field"
              name="stock"
              type="number"
              required
              min={0}
              max={99}
              defaultValue={stock[id] ?? 99}
            />
          </label>
          <label>
            Berat Bersih (gram)
            <input
              name="weight"
              defaultValue={fields.weight}
              type="number"
              min="1"
              className="field"
            />
          </label>
          <label>
            P × L × T (cm)
            <input
              className="field"
              name="dimensions"
              defaultValue={fields.dimensions}
            />
          </label>
        </div>
        <div className="row -mx-6 -mb-6 bg-surface-low px-6 py-4 sm:col-span-6">
          <button className="outline-btn">Simpan Draf</button>
          <button type="button" onClick={() => router.push(base + "/products")}>
            Batalkan
          </button>
          <button className="action">Publikasikan Produk</button>
        </div>
      </form>
    </div>
  );
}
