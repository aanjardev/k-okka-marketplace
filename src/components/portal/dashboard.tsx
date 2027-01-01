"use client";
import { useState } from "react";
import Link from "next/link";
import { useMarket, Status, states } from "../market";
import { rupiah } from "@/lib/catalog";
import {
  Wallet,
  ShoppingCart,
  Store,
  ChartColumn,
  PlusCircle,
  Download,
} from "@/components/icons";
const next: Record<string, string> = {
  NEW: "PROCESSING",
  PROCESSING: "PACKED",
  PACKED: "SHIPPED",
};
export function Dashboard({
  base,
  path,
  name,
}: {
  base: string;
  path: string;
  name: string;
}) {
  const { orders: all, run, products, user } = useMarket();
  const seller = base === "/seller";
  const [query, search] = useState("");
  const [tab, set] = useState("");
  const [date, from] = useState("");
  const orders = all.filter(
    (o) =>
      (!seller || o.storeId === (user?.store?.id ?? user?.staff?.store.id)) &&
      (!date || new Date(o.createdAt) >= new Date(date)),
  );
  const filtered = orders.filter(
    (o) =>
      (!tab || o.status === tab) &&
      [o.id, o.checkout.user.name, ...o.lines.map((l) => l.title)]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const csv = [
    "ID,Toko,Total,Status",
    ...filtered.map((o) => [o.id, o.storeId, o.amount, o.status].join(",")),
  ].join("\n");
  const sales = orders
    .filter((o) => !["CANCELLED", "REFUNDED"].includes(o.status))
    .reduce((n, o) => n + o.amount - (o.issue?.refund ?? 0), 0);
  const completed = orders.filter((o) => o.status === "DONE");
  const balance = completed.reduce(
    (n, o) => n + (seller ? o.net : o.commission),
    0,
  );
  const detail = orders.find((o) => o.id === path.split("/")[1]);
  if (path.startsWith("orders/"))
    return !detail ? (
      <Link className="action" href={base + "/orders"}>
        Kembali ke pesanan
      </Link>
    ) : (
      <section className="panel space-y-5">
        <div className="row">
          <b>
            {detail.checkout.user.name} · {detail.storeId}
          </b>
          <Status value={detail.status} />
        </div>
        <p>{detail.checkout.address}</p>
        <p>
          {detail.shipping} · {detail.notes} {detail.tracking}
        </p>
        {detail.lines.map((l) => (
          <p key={l.id} className="row rounded-xl bg-surface-low p-4">
            {l.title} × {l.qty}
            <b>{rupiah(l.price * l.qty)}</b>
          </p>
        ))}
        <p className="row">
          Ongkir {rupiah(detail.fee)} · Diskon {rupiah(detail.discount)}
          <b>{rupiah(detail.amount)}</b>
        </p>
        {detail.issue?.status === "OPEN" ? (
          <Link
            className="action"
            href={base + (seller ? "/complaints" : "/refunds")}
          >
            Lihat komplain
          </Link>
        ) : (
          <div className="row print:hidden">
            {detail.status === "NEW" && (
              <button
                className="outline-btn text-destructive"
                onClick={() => {
                  if (confirm("Batalkan pesanan ini?"))
                    void run("order", { id: detail.id, step: "CANCELLED" });
                }}
              >
                Batalkan
              </button>
            )}
            {seller && next[detail.status] && (
              <form
                className="line"
                onSubmit={(e) => {
                  e.preventDefault();
                  void run("order", {
                    id: detail.id,
                    step: next[detail.status],
                    text: new FormData(e.currentTarget).get("tracking") ?? "",
                  });
                }}
              >
                {detail.status === "PACKED" && (
                  <input
                    className="field"
                    name="tracking"
                    minLength={3}
                    required
                    placeholder="Nomor resi"
                  />
                )}
                <button className="action">
                  {
                    (
                      {
                        NEW: "Proses pesanan",
                        PROCESSING: "Selesai dikemas",
                        PACKED: "Kirim pesanan",
                      } as Record<string, string>
                    )[detail.status]
                  }
                </button>
              </form>
            )}
          </div>
        )}
        <div className="row print:hidden">
          <Link href={base + "/orders"}>Semua pesanan</Link>
          <button className="outline-btn" onClick={() => window.print()}>
            Cetak pesanan
          </button>
        </div>
      </section>
    );
  return (
    <>
      {!path && (
        <div className="row">
          <div>
            <h1 className="text-2xl font-extrabold">
              Selamat Datang Kembali, {name}
            </h1>
            <p className="muted mt-2">
              Ringkasan penjualan dan operasional merchant
            </p>
          </div>
          <Link className="action" href={base + "/products/create"}>
            <PlusCircle />
            Tambah Produk Baru
          </Link>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[Wallet, ShoppingCart, Store, ChartColumn].map((Icon, i) => (
          <div key={i} className="panel space-y-4">
            <div className="row text-xs font-bold text-ink">
              {
                [
                  "TOTAL PENJUALAN",
                  "TOTAL PESANAN",
                  "PRODUK",
                  seller ? "PENDAPATAN BERSIH" : "KOMISI SELESAI",
                ][i]
              }
              <Icon className="text-brand" />
            </div>
            <b className="block text-xl">
              {
                [
                  rupiah(sales),
                  orders.length,
                  products.filter(
                    (p) =>
                      !seller ||
                      p.storeId === (user?.store?.id ?? user?.staff?.store.id),
                  ).length,
                  rupiah(balance),
                ][i]
              }
            </b>
          </div>
        ))}
      </div>
      {path === "reports" && (
        <section className="panel space-y-4">
          {Object.entries(states)
            .slice(1, 9)
            .map(([s, label]) => (
              <div key={s}>
                <b>
                  {label} · {orders.filter((o) => o.status === s).length}
                </b>
                <progress
                  className="block w-full"
                  value={orders.filter((o) => o.status === s).length}
                  max={orders.length || 1}
                />
              </div>
            ))}
        </section>
      )}
      <section className="panel space-y-5">
        <div className="row">
          <h2 className="heading">Daftar Pesanan & Transaksi Masuk</h2>
          <a
            className="outline-btn"
            href={"data:text/csv;charset=utf-8," + encodeURIComponent(csv)}
            download="pesanan.csv"
          >
            <Download />
            Ekspor CSV
          </a>
        </div>
        <div className="rail gap-2">
          {[
            "",
            "NEW",
            "PROCESSING",
            "PACKED",
            "SHIPPED",
            "DELIVERED",
            "DONE",
            "CANCELLED",
            "REFUNDED",
          ].map((s) => (
            <button
              className="chip"
              key={s}
              onClick={() => set(s)}
              aria-pressed={tab === s}
            >
              {states[s] ?? "Semua pesanan"}
            </button>
          ))}
        </div>
        <div className="row">
          <input
            className="field"
            type="search"
            onChange={(e) => search(e.target.value)}
            placeholder="Cari pembeli, pesanan…"
          />
          <label>
            Mulai tanggal{" "}
            <input
              className="field"
              type="date"
              onChange={(e) => from(e.target.value)}
            />
          </label>
        </div>
        <div className="overflow-auto">
          <table className="w-full text-left text-xs whitespace-nowrap [&_td]:p-3 [&_th]:p-3">
            <thead className="bg-surface-low">
              <tr>
                {[
                  "ID Pesanan",
                  "Pembeli",
                  "Produk",
                  "Total",
                  "Status",
                  "Aksi",
                ].map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o.id} className="border-t">
                  <td>{o.id}</td>
                  <td>{o.checkout.user.name}</td>
                  <td>{o.lines[0]?.title}</td>
                  <td>{rupiah(o.amount)}</td>
                  <td>
                    <Status value={o.status} />
                  </td>
                  <td>
                    <Link
                      className="font-bold text-primary"
                      href={base + "/orders/" + o.id}
                    >
                      Detail
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length && (
            <p className="py-4">Belum ada pesanan yang sesuai.</p>
          )}
        </div>
      </section>
    </>
  );
}
