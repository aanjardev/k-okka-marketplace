"use client";
import Link from "next/link";
import { useState } from "react";
import Image from "next/image";
import { useHistory, type Receipt } from "../../history";
import { Summary } from "../../purchase";
import { products, rupiah } from "@/lib/catalog";
import {
  CheckCircle2,
  Package,
  Truck,
  House,
  Clipboard,
  Wallet,
  Printer,
} from "@/components/icons";
export default function Tracking({ data }: { data: Receipt }) {
  const { status, received, id } = data;
  const { update } = useHistory();
  const resi = "DEMO" + id.slice(3);
  const [message, setMessage] = useState("");
  if (status !== "paid")
    return (
      <main className="desk">
        <Link className="action" href={"/payment/" + id + ""}>
          Lanjutkan pembayaran
        </Link>
      </main>
    );
  const canceled = data.fulfillment === "Dibatalkan / Retur";
  const stage = received
    ? 4
    : data.fulfillment === "Perlu Diproses"
      ? 1
      : canceled
        ? 0
        : 3;
  return (
    <main className="wrap py-6">
      <div className="row">
        <h1 className="heading">Detail Pesanan</h1>
        <Link
          className="outline-btn ml-auto"
          href={"/orders/" + id + "/invoice"}
        >
          <Printer />
          Cetak Invoice
        </Link>
        <Link className="action" href="/chat">
          Hubungi Penjual
        </Link>
      </div>
      <div className="panel mt-5 space-y-6">
        <div className="row">
          <b>#{id} · Simulasi</b>
          <span className="rounded-full bg-mint/30 px-4 py-2 font-bold text-primary">
            {received ? "Selesai" : (data.fulfillment ?? "Dalam Pengiriman")}
          </span>
        </div>
        <h2 className="line font-bold">
          <Truck />
          Progres Pengiriman Barang
        </h2>
        <div className="grid grid-cols-5">
          {[Wallet, CheckCircle2, Package, Truck, House].map((Icon, i) => (
            <div
              key={i}
              className={`grid justify-items-center gap-3 border-t-4 pt-3 text-[10px] md:text-xs font-bold ${i === stage && !received ? "border-secondary text-secondary" : i <= stage ? "border-primary text-primary" : "text-subtle"}`}
            >
              <Icon
                className={`size-9! rounded-full p-2 ${i === stage && !received ? "bg-secondary text-white" : i <= stage ? "bg-brand text-white" : "bg-surface-mid"}`}
              />
              {
                [
                  data.payment === "Bayar di Tempat" ? "COD" : "Dibayar",
                  "Diproses",
                  "Dikemas",
                  "Dikirim",
                  "Diterima",
                ][i]
              }
            </div>
          ))}
        </div>
        {stage >= 3 && (
          <div className="row rounded-xl bg-surface-low p-4">
            <span>
              {data.shipping} · Resi {resi}
            </span>
            <button
              className="line text-primary"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(resi);
                  setMessage("Nomor resi disalin");
                } catch {
                  setMessage("Salin manual: " + resi);
                }
              }}
            >
              <Clipboard />
              {message || "Salin resi"}
            </button>
          </div>
        )}
      </div>
      <div className="steps">
        <div className="space-y-5">
          <section className="panel space-y-4">
            <h2 className="heading">Daftar Produk Dipesan</h2>
            {products
              .filter((p) => data.items[p.image])
              .map((p) => (
                <div key={p.image} className="line">
                  <Image
                    width={64}
                    height={64}
                    alt={p.name}
                    src={`/images/${p.photo}.webp`}
                    className="rounded-lg"
                  />
                  <Link href={`/product/${p.image}`}>
                    {p.name} × {data.items[p.image]}
                  </Link>
                  <b className="ml-auto">
                    {rupiah(p.price * data.items[p.image])}
                  </b>
                </div>
              ))}
          </section>
          <section className="panel">
            <h2 className="heading mb-5">Status Riwayat Pelacakan</h2>
            {[
              data.payment === "Bayar di Tempat"
                ? "Pesanan COD dibuat"
                : "Pembayaran dikonfirmasi",
              "Pesanan masuk ke penjual",
              "Pesanan dikemas penjual",
              "Paket dibawa kurir ke alamat penerima",
              "Paket diterima",
            ]
              .slice(0, stage + 1)
              .reverse()
              .map((t) => (
                <p
                  className="relative border-l-2 border-brand p-4 before:absolute before:top-5 before:-left-1.5 before:size-2.5 before:rounded-full before:bg-brand first-of-type:font-bold first-of-type:text-secondary first-of-type:before:bg-secondary"
                  key={t}
                >
                  {t}
                </p>
              ))}
          </section>
        </div>
        <div className="space-y-5">
          <section className="panel space-y-3">
            <h2 className="heading">Alamat Pengiriman</h2>
            <p>{data.address}</p>
            {Object.entries(data.notes ?? {})
              .filter(([, note]) => note)
              .map(([shop, note]) => (
                <p className="muted wrap-anywhere" key={shop}>
                  {shop} · {note}
                </p>
              ))}
          </section>
          <section className="panel space-y-4">
            <h2 className="heading">Rincian Pembayaran</h2>
            <p>{data.payment} · Simulasi</p>
            <Summary order={data} />
            <button
              disabled={received || stage < 3}
              className="action w-full"
              onClick={() => update(id, { received: true })}
            >
              {received
                ? "Pesanan selesai"
                : stage < 3
                  ? data.fulfillment
                  : "Pesanan Diterima"}
            </button>
            {received && (
              <>
                <Link
                  className="action w-full"
                  href={"/orders/" + id + "/review"}
                >
                  Tulis ulasan
                </Link>
                <Link
                  className="outline-btn w-full"
                  href={"/orders/" + id + "/return"}
                >
                  Ajukan retur
                </Link>
              </>
            )}
            <Link
              className="outline-btn w-full"
              href={"/orders/" + id + "/complaint"}
            >
              Ajukan Komplain
            </Link>
          </section>
        </div>
      </div>
    </main>
  );
}
