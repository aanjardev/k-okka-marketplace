"use client";
import { totals } from "@/lib/settlement";
import { Photo, UploadPhoto } from "@/components/photo";
import {
  useMarket,
  LoginRequired,
  Status,
  type MarketData,
} from "@/components/market";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";
import { rupiah } from "@/lib/catalog";
type Purchase = MarketData["purchases"][number];
export function OrderCard({ checkout: c }: { checkout: Purchase }) {
  const refund = ["REFUNDED", "PARTIAL"].includes(c.status)
    ? c.orders.reduce((n, o) => n + totals(o).refund, 0)
    : 0;
  return (
    <section className="panel space-y-4">
      <div className="row">
        <Link href={"/checkout/" + c.id} className="font-bold">
          {c.id}
        </Link>
        <Status value={c.status} />
      </div>
      {c.orders.map((o) => (
        <div key={o.id} className="row border-t pt-4">
          <div>
            <b>{o.storeId}</b>
            <p>{o.lines.map((l) => l.title + " × " + l.qty).join(", ")}</p>
            <Status value={o.status} />
          </div>
          <Link className="outline-btn" href={"/orders/" + o.id}>
            Detail pesanan
          </Link>
        </div>
      ))}
      <div className="row">
        <b>
          {refund > 0 ? "Setelah refund " : ""}
          {rupiah(c.total - refund)}
        </b>
        {refund > 0 && <span>Refund {rupiah(refund)}</span>}
        {["PENDING", "FAILED"].includes(c.status) && (
          <Link className="action" href={"/payment/" + c.id}>
            Lanjutkan pembayaran
          </Link>
        )}
      </div>
    </section>
  );
}
function Deadline({ end }: { end: Date }) {
  const [s, set] = useState<number>();
  useEffect(() => {
    const i = setInterval(
      () =>
        set(
          Math.max(0, Math.ceil((new Date(end).getTime() - Date.now()) / 1000)),
        ),
      500,
    );
    return () => clearInterval(i);
  }, [end]);
  return (
    <p className="notice">
      {s === undefined
        ? "Memeriksa waktu"
        : s
          ? "Sisa waktu " +
            Math.floor(s / 60) +
            ":" +
            String(s % 60).padStart(2, "0")
          : "Batas pembayaran berakhir"}
    </p>
  );
}
export function Transaction({ view, id }: { view: string; id: string }) {
  const { user, purchases, run, local, sandbox, say } = useMarket();
  const router = useRouter();
  if (!user) return <LoginRequired />;
  const c = purchases.find(
    (x) => x.id === id || x.orders.some((o) => o.id === id),
  );
  if (!c)
    return (
      <main className="desk">
        <Link className="action" href="/orders">
          Lihat pesanan saya
        </Link>
      </main>
    );
  const order = c.orders.find((o) => o.id === id);
  const base = "/orders/" + id;
  const pay = async (result: string) => {
    if (await run("payment", { id: c.id, result }))
      router.replace(
        "/payment/" +
          c.id +
          ({ FAILED: "/failed", PAID: "/success", RETRY: "" }[result] ?? ""),
      );
  };
  const invoice = view === "invoice";
  return (
    <main className="desk max-w-3xl">
      <Link href="/orders" className="no-print">
        ← Pesanan Saya
      </Link>
      {!order ? (
        <>
          <section className="panel space-y-4">
            <div className="row">
              <h1 className="heading">
                {view === "checkout" ? "Detail transaksi" : "Pembayaran"}
              </h1>
              <Status value={c.status} />
            </div>
            <p className="muted">Tagihan awal</p>
            <b className="text-3xl text-primary">{rupiah(c.total)}</b>
            <p>{c.address}</p>
            {sandbox && c.status === "PENDING" && (
              <>
                <Deadline end={c.expiresAt} />
                <button
                  className="action"
                  onClick={async () => {
                    const res = await fetch("/api/pay", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ id: c.id }),
                    });
                    if (res.ok) location.assign((await res.json()).url);
                    else say("Sesi pembayaran belum tersedia");
                  }}
                >
                  Bayar di Midtrans Sandbox
                </button>
              </>
            )}
            {local && c.status === "PENDING" && (
              <>
                <Deadline end={c.expiresAt} />
                <p>Simulasi lokal tanpa transfer uang.</p>
                <div className="row">
                  <button className="outline-btn" onClick={() => pay("FAILED")}>
                    Simulasikan gagal
                  </button>
                  <button className="action" onClick={() => pay("PAID")}>
                    Simulasikan berhasil
                  </button>
                </div>
              </>
            )}
            {c.status === "FAILED" && (
              <button className="action" onClick={() => pay("RETRY")}>
                Coba lagi
              </button>
            )}
          </section>
          <OrderCard checkout={c} />
        </>
      ) : (
        <>
          <section className="panel space-y-5">
            <div className="row">
              <h1 className="heading">
                {invoice ? "Invoice" : "Detail Pesanan"}
              </h1>
              <Status value={order.status} />
            </div>
            <b>
              {id} · {order.storeId}
            </b>
            <p>{c.address}</p>
            {order.lines.map((l) => (
              <div key={l.id} className="row border-t pt-4">
                <span>
                  {l.title} × {l.qty}
                </span>
                <b>{rupiah(l.price * l.qty)}</b>
              </div>
            ))}
            <div className="row">
              Ongkir {order.shipping}
              <b>{rupiah(order.fee)}</b>
            </div>
            <div className="row">
              Voucher {order.voucher}
              <b>−{rupiah(order.discount)}</b>
            </div>
            <div className="row border-t pt-4 font-bold">
              Total toko
              <b className="text-xl text-primary">{rupiah(order.amount)}</b>
            </div>
            {totals(order).refund > 0 && c.status !== "EXPIRED" && (
              <div className="panel space-y-2">
                <p>
                  Refund {rupiah(totals(order).refund)} · termasuk ongkir{" "}
                  {rupiah(order.fee - totals(order).shipping)}
                </p>
                <b>Setelah refund {rupiah(totals(order).retained)}</b>
              </div>
            )}
            {order.escalatedAt && (
              <p className="notice">Pesanan terlambat sedang ditinjau admin.</p>
            )}
            {order.resolution && <p>Keputusan admin · {order.resolution}</p>}
            {order.issue && (
              <p className="notice">
                <Link href={"/resolution/" + id}>
                  Detail sengketa · {order.issue.detail}
                </Link>{" "}
                · {order.issue.status} ·{" "}
                {order.issue.refund > 0
                  ? "Refund sengketa " + rupiah(order.issue.refund)
                  : ""}{" "}
                {order.issue.reply}
                <Photo id={order.issue.photo} />
              </p>
            )}
            {invoice ? (
              <button
                className="action no-print"
                onClick={() => window.print()}
              >
                Cetak / PDF
              </button>
            ) : (
              <div className="row">
                <Link className="outline-btn" href={base + "/invoice"}>
                  Invoice
                </Link>
                <Link className="outline-btn" href={"/checkout/" + c.id}>
                  Transaksi induk
                </Link>
                <Link
                  className="outline-btn"
                  href={
                    "/chat?" +
                    new URLSearchParams({
                      store: order.storeId,
                      order: order.id,
                    })
                  }
                >
                  Chat penjual
                </Link>
              </div>
            )}
          </section>
          {!invoice && (
            <section className="panel space-y-4">
              <h2 className="heading">Riwayat pesanan</h2>
              {order.tracking && <p>Resi {order.tracking}</p>}
              {order.events.map((e) => (
                <div className="row border-l-2 border-brand pl-4" key={e.id}>
                  <Status value={e.status} />
                  <span className="muted">
                    {new Date(e.createdAt).toLocaleString("id-ID", {
                      timeZone: "Asia/Jakarta",
                    })}
                  </span>
                </div>
              ))}
              {order.issue?.status !== "OPEN" && (
                <div className="row">
                  {(local || order.status !== "NEW") &&
                    (["NEW", "SHIPPED", "DELIVERED"] as string[]).includes(
                      order.status,
                    ) && (
                      <button
                        className="action"
                        onClick={() => {
                          if (order.status === "NEW" && view !== "cancel")
                            return router.push(base + "/cancel");
                          if (confirm("Konfirmasi tindakan ini?"))
                            void run("order", {
                              id,
                              step:
                                order.status === "NEW"
                                  ? "CANCELLED"
                                  : order.status === "SHIPPED"
                                    ? "DELIVERED"
                                    : "DONE",
                            });
                        }}
                      >
                        {order.status === "NEW"
                          ? view === "cancel"
                            ? "Konfirmasi pembatalan"
                            : "Batalkan pesanan"
                          : order.status === "SHIPPED"
                            ? "Pesanan diterima"
                            : "Selesaikan pesanan"}
                      </button>
                    )}
                  {!order.issue &&
                    ["PROCESSING", "PACKED", "SHIPPED", "DELIVERED"].includes(
                      order.status,
                    ) && (
                      <>
                        <Link
                          className="outline-btn"
                          href={base + "/complaint"}
                        >
                          Ajukan komplain
                        </Link>
                        <Link className="outline-btn" href={base + "/return"}>
                          Ajukan retur
                        </Link>
                      </>
                    )}
                  {order.status === "DONE" && (
                    <Link className="action" href={base + "/review"}>
                      Ulas produk
                    </Link>
                  )}
                </div>
              )}
              {view === "review" &&
                order.lines.map((l) =>
                  l.review ? (
                    <p key={l.id}>{l.review.text}</p>
                  ) : (
                    <form
                      key={l.id}
                      className="form-stack"
                      onSubmit={(e) => {
                        e.preventDefault();
                        const f = new FormData(e.currentTarget);
                        void run("order", {
                          id,
                          step: "review",
                          line: l.id,
                          text: f.get("text"),
                          photo: f.get("photo"),
                          rating: Number(f.get("rating")),
                        });
                      }}
                    >
                      <b>{l.title}</b>
                      <select className="field" name="rating">
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option value={n} key={n}>
                            {"★".repeat(n)}
                          </option>
                        ))}
                      </select>
                      <textarea required className="field" name="text" />
                      <UploadPhoto visible label="Foto ulasan" />
                      <button className="action">Kirim ulasan</button>
                    </form>
                  ),
                )}
              {!order.issue && ["return", "complaint"].includes(view) && (
                <form
                  className="form-stack"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (
                      await run("order", {
                        id,
                        step: view,
                        photo: new FormData(e.currentTarget).get("photo"),
                        text: new FormData(e.currentTarget).get("text"),
                      })
                    )
                      router.push(base);
                  }}
                >
                  <label>
                    Jelaskan kendala
                    <textarea name="text" required className="field" />
                  </label>
                  <UploadPhoto label="Bukti kendala" />
                  <button className="action">
                    Kirim pengajuan {view === "return" ? "retur" : "komplain"}
                  </button>
                </form>
              )}
            </section>
          )}
        </>
      )}
    </main>
  );
}
