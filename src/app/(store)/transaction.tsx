"use client";
import { OrderCard, OrderDetail } from "./order-ui";
import { Photo, UploadPhoto } from "@/components/photo";
import { useMarket, LoginRequired, Status, states } from "@/components/market";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";
import { rupiah } from "@/lib/catalog";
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
  if (!order)
    return (
      <main className="desk max-w-3xl">
        <Link href="/orders">← Pesanan Saya</Link>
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
        <OrderCard checkout={c} showPay={view === "checkout"} />
      </main>
    );
  const actionable =
    !invoice &&
    ["NEW", "PROCESSING", "PACKED", "SHIPPED", "DELIVERED", "DONE"].includes(
      order.status,
    ) &&
    (order.status !== "NEW" || local) &&
    order.issue?.status !== "OPEN" &&
    (!order.issue || ["SHIPPED", "DELIVERED", "DONE"].includes(order.status));
  return (
    <OrderDetail order={order} checkout={c} invoice={invoice}>
      {order.escalatedAt && (
        <p className="notice">Pesanan terlambat sedang ditinjau admin.</p>
      )}
      {order.resolution && <p>Keputusan admin · {order.resolution}</p>}
      {order.issue && (
        <section className="panel space-y-3 wrap-anywhere">
          <div className="row">
            <b>{order.issue.type === "return" ? "Retur" : "Komplain"}</b>
            <span className="text-xs font-semibold text-primary">
              {states[order.issue.status] ??
                (order.issue.status === "RESOLVED"
                  ? "Selesai"
                  : order.issue.status)}
            </span>
          </div>
          <p>{order.issue.detail}</p>
          <Photo id={order.issue.photo} />
          {order.issue.reply && (
            <div className="rounded-xl bg-slate-50 p-3">
              <b className="block text-xs">Balasan penjual</b>
              {order.issue.reply}
            </div>
          )}
          {view !== "resolution" && !invoice && (
            <Link
              className="block text-xs font-bold text-primary"
              href={"/resolution/" + id}
            >
              Detail sengketa
            </Link>
          )}
        </section>
      )}
      {actionable && (
        <section className="panel space-y-4">
          {!["review", "return", "complaint"].includes(view) && (
            <div className="grid gap-2">
              {(local || order.status !== "NEW") &&
                (["NEW", "SHIPPED", "DELIVERED"] as string[]).includes(
                  order.status,
                ) && (
                  <button
                    className={
                      order.status === "NEW"
                        ? "outline-btn text-destructive bg-rose-50"
                        : "action"
                    }
                    onClick={() => {
                      if (order.status === "NEW" && view !== "cancel")
                        return router.push(base + "/cancel");
                      if (
                        confirm(
                          order.status === "NEW"
                            ? "Batalkan pesanan ini?"
                            : order.status === "SHIPPED"
                              ? "Pesanan sudah kamu terima?"
                              : "Selesaikan pesanan dan teruskan dana ke penjual?",
                        )
                      )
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
                    <Link className="outline-btn" href={base + "/complaint"}>
                      Ajukan komplain
                    </Link>
                    <Link className="outline-btn" href={base + "/return"}>
                      Ajukan retur
                    </Link>
                  </>
                )}
              {order.status === "DONE" && (
                <Link className="action" href={base + "/review"}>
                  {order.lines.every((l) => l.review)
                    ? "Lihat ulasan"
                    : "Ulas produk"}
                </Link>
              )}
            </div>
          )}
          {view === "review" &&
            order.status === "DONE" &&
            order.lines.map((l) =>
              l.review ? (
                <div key={l.id} className="space-y-2">
                  <b>{l.title}</b>
                  <p className="text-amber-600">
                    {"★".repeat(l.review.rating)}
                  </p>
                  <p className="wrap-anywhere">{l.review.text}</p>
                  <Photo id={l.review.photo} />
                </div>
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
                  <select
                    aria-label="Nilai produk"
                    className="field"
                    name="rating"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option value={n} key={n}>
                        {"★".repeat(n)}
                      </option>
                    ))}
                  </select>
                  <textarea
                    required
                    className="field"
                    name="text"
                    aria-label="Ulasan"
                    placeholder="Tulis ulasan produk"
                  />
                  <UploadPhoto visible label="Foto ulasan" />
                  <button className="action">Kirim ulasan</button>
                </form>
              ),
            )}
          {!order.issue &&
            ["PROCESSING", "PACKED", "SHIPPED", "DELIVERED"].includes(
              order.status,
            ) &&
            ["return", "complaint"].includes(view) && (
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
    </OrderDetail>
  );
}
