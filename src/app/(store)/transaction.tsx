"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useHistory, type Receipt } from "./history";
import Tracking from "./orders/[id]/tracking";
import { Summary } from "./purchase";
import { products, rupiah } from "@/lib/catalog";
import { CheckCircle2, Wallet, Printer, X } from "@/components/icons";
export function Transaction({ view, id }: { view: string; id: string }) {
  const { orders } = useHistory();
  const data = orders.find((o) => o.id === id);
  if (!data)
    return (
      <main className="desk">
        <section className="panel space-y-4">
          <h1 className="heading">Pesanan tidak tersedia dalam sesi ini</h1>
          <Link href="/orders" className="action">
            Pesanan saya
          </Link>
        </section>
      </main>
    );
  if (view === "tracking") return <Tracking data={data} />;
  return <Actions view={view} data={data} />;
}
function Actions({ view, data }: { view: string; data: Receipt }) {
  const { update } = useHistory();
  const { id, status, received, review, deadline } = data;
  const payment = "/payment/" + id,
    detail = "/orders/" + id;
  const [seconds, tick] = useState(900);
  const router = useRouter();
  const pay = view === "payment",
    ok = view === "success",
    failed = view === "failed",
    invoice = view === "invoice",
    rating = view === "review";
  useEffect(() => {
    if (!pay || !deadline) return;
    const id = setInterval(
      () => tick(Math.max(0, Math.ceil((deadline - Date.now()) / 1000))),
      500,
    );
    return () => clearInterval(id);
  }, [deadline, pay]);
  const expired = pay && seconds === 0;
  function retry() {
    update(id, { deadline: Date.now() + 900000, status: "pending" });
    tick(900);
    router.replace(payment);
  }
  if ((pay || failed) && status === "paid")
    return (
      <main className="desk">
        <div className="panel space-y-3">
          <h1 className="heading">Pembayaran sudah dikonfirmasi</h1>
          <Link href={detail} className="action">
            Detail pesanan
          </Link>
        </div>
      </main>
    );
  const title = expired
    ? "Waktu pembayaran habis"
    : pay
      ? "Menunggu pembayaran"
      : ok
        ? "Pembayaran berhasil"
        : failed
          ? "Pembayaran gagal"
          : invoice
            ? "Invoice"
            : rating
              ? "Ulas pesanan"
              : view === "return"
                ? "Ajukan retur"
                : "Ajukan komplain";
  const Icon = ok ? CheckCircle2 : failed || expired ? X : Wallet;
  return (
    <main className="desk max-w-3xl">
      <Link href="/orders" className="muted no-print">
        ← Pesanan saya
      </Link>
      <section className="panel space-y-5">
        <div className="row">
          <div>
            <p className="mb-2 text-xs font-bold tracking-widest text-brand">
              K-OKKA · #{id}
            </p>
            <h1 className="text-2xl font-extrabold">{title}</h1>
          </div>
          {invoice ? (
            <button
              onClick={() => window.print()}
              className="outline-btn no-print"
            >
              <Printer /> Cetak / PDF
            </button>
          ) : (
            <Icon
              className={
                "size-12 rounded-full p-3 " +
                (failed || expired
                  ? "bg-peach text-secondary"
                  : "bg-mint/40 text-primary")
              }
            />
          )}
        </div>
        {pay || ok || failed || invoice ? (
          <>
            <div className="space-y-3 rounded-xl bg-surface-low p-5">
              <b>{data.payment} · Simulasi</b>
              {pay && !expired && (
                <p>
                  Konfirmasi dalam{" "}
                  <strong className="tabular-nums">
                    {Math.floor(seconds / 60)}:
                    {String(seconds % 60).padStart(2, "0")}
                  </strong>
                  . Pilih hasil simulasi di bawah. Tidak perlu transfer uang.
                </p>
              )}
              {invoice && (
                <p>
                  {data.shipping} · {data.address} ·{" "}
                  {status === "paid"
                    ? data.payment === "Bayar di Tempat" && !received
                      ? "Bayar saat diterima"
                      : "Lunas"
                    : "Belum dibayar"}
                </p>
              )}
              {products
                .filter((p) => data.items[p.image])
                .map((p) => (
                  <p className="row" key={p.image}>
                    <span>
                      {data.items[p.image]} × {p.name}
                    </span>
                    <b>{rupiah(data.items[p.image] * p.price)}</b>
                  </p>
                ))}
            </div>
            <Summary order={data} />
            <div className="row no-print">
              {failed || expired ? (
                <>
                  <Link href="/help">Butuh bantuan?</Link>
                  <button className="action" onClick={retry}>
                    Coba lagi
                  </button>
                </>
              ) : pay ? (
                <>
                  <button
                    className="outline-btn"
                    onClick={() => {
                      update(id, { status: "failed" });
                      router.replace(payment + "/failed");
                    }}
                  >
                    Simulasikan gagal
                  </button>
                  <button
                    className="action"
                    onClick={() => {
                      update(id, { status: "paid" });
                      router.replace(payment + "/success");
                    }}
                  >
                    Simulasikan berhasil
                  </button>
                </>
              ) : (
                <>
                  <Link href="/">Belanja lagi</Link>
                  <Link href={detail} className="action">
                    Detail pesanan
                  </Link>
                </>
              )}
            </div>
          </>
        ) : rating && !received ? (
          <Link className="action" href={detail}>
            Konfirmasi penerimaan dahulu
          </Link>
        ) : (
          <form
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const text = f.get("type") + " · " + f.get("text");
              update(
                id,
                rating ? { review: text } : { issue: title + " · " + text },
              );
              router.push(rating ? "/account/reviews" : "/orders");
            }}
          >
            <label>
              {rating ? "Penilaian" : "Alasan"}
              <select
                className="field"
                name="type"
                defaultValue={rating ? review.split(" · ")[0] : undefined}
              >
                {(rating
                  ? ["★★★★★", "★★★★", "★★★", "★★", "★"]
                  : ["Produk rusak", "Jumlah kurang", "Salah produk", "Lainnya"]
                ).map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              {rating
                ? "Bagaimana pengalaman belanjamu?"
                : "Jelaskan kendalanya"}
              <textarea
                name="text"
                className="field"
                rows={5}
                minLength={5}
                required
                defaultValue={
                  rating ? review.split(" · ").slice(1).join(" · ") : ""
                }
              />
            </label>
            {!rating && (
              <Link href="/refund-policy" className="text-brand">
                Baca kebijakan retur dan refund
              </Link>
            )}
            <button className="action">
              Kirim {rating ? "ulasan" : "pengajuan"} demo
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
