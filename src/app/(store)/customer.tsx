"use client";
import { UploadPhoto } from "@/components/photo";
import {
  useMarket,
  LoginRequired,
  logout,
  authRequest,
} from "@/components/market";
import { rupiah } from "@/lib/catalog";
import { OrderCard } from "./transaction";
import Link from "next/link";

import { useState } from "react";
import { useShop } from "./shop";

import {
  User,
  MapPin,
  Lock,
  Package,
  Star,
  Ticket,
  Bell,
  Heart,
  LayoutDashboard,
  LogOut,
} from "@/components/icons";
import { Voucher } from "./discover";

const menu = [
  ["/account", "Ringkasan", LayoutDashboard],
  ["/account/profile", "Profil Saya", User],
  ["/account/addresses", "Alamat Pengiriman", MapPin],
  ["/account/security", "Keamanan", Lock],
  ["/orders", "Pesanan Saya", Package],
  ["/account/reviews", "Ulasan Saya", Star],
  ["/account/vouchers", "Voucher Saya", Ticket],
  ["/wishlist", "Wishlist", Heart],
  ["/account/history", "Terakhir Dilihat", Package],
  ["/help/tickets", "Tiket Bantuan", Ticket],
  ["/account/notifications", "Preferensi Notifikasi", Bell],
  ["/notifications", "Notifikasi", Bell],
  ["/account/following", "Toko Diikuti", Heart],
  ["/account/sessions", "Perangkat", Lock],
  ["/account/complaints", "Komplain", Package],
  ["/account/returns", "Retur", Package],
  ["/account/refunds", "Pengembalian Dana", Ticket],
] as const;
export function Customer({ url }: { url: string }) {
  const { user: profile, run, purchases: orders, say, vouchers } = useMarket();
  const { favorites, merchants } = useShop();
  const [edit, setEdit] = useState("");
  if (!profile) return <LoginRequired />;
  const signed = true;
  const title = menu.find(([path]) => path === url)?.[1];
  return (
    <main className="desk grid items-start gap-5 md:grid-cols-[245px_minmax(0,1fr)]">
      <aside className="panel min-w-0 space-y-4 md:sticky md:top-24">
        <div className="line">
          <User className="size-11 rounded-full bg-mint/50 p-3 text-primary" />
          <div className="min-w-0">
            <b className="block truncate">
              {signed ? profile.name : "Akun demo"}
            </b>
            {signed ? (
              <p className="muted truncate">{profile.email}</p>
            ) : (
              <Link href="/login" className="font-bold text-brand">
                Masuk / Daftar
              </Link>
            )}
          </div>
        </div>
        <nav className="rail gap-1 md:grid">
          {menu.map(([path, label, Icon]) => (
            <Link
              key={path}
              href={path}
              className={
                "line rounded-lg px-3 py-2.5 text-xs font-bold whitespace-nowrap hover:bg-surface-low " +
                (path === url ? "bg-mint/30 text-primary" : "")
              }
            >
              <Icon className="size-4" />
              {label}
            </Link>
          ))}
          {signed && (
            <button className="line p-3 text-destructive" onClick={logout}>
              <LogOut />
              Keluar
            </button>
          )}
        </nav>
      </aside>
      <section className="min-w-0 space-y-5">
        <h1 className="text-2xl font-extrabold">
          {url === "/account" ? "Halo, " + profile.name : title}
        </h1>
        {url === "/account" && (
          <>
            <div className="grid grid-cols-3 gap-2">
              {menu
                .filter(([p]) =>
                  ["/orders", "/wishlist", "/account/vouchers"].includes(p),
                )
                .map(([p, label, Icon]) => (
                  <Link key={p} href={p} className="panel grid gap-2 text-xs">
                    <Icon className="text-brand" />
                    <b className="text-xl">
                      {p === "/wishlist"
                        ? favorites.length
                        : p === "/orders"
                          ? orders.length
                          : vouchers.filter((v) => v.active).length}
                    </b>
                    {label}
                  </Link>
                ))}
            </div>
            {orders.length > 0 && <OrderCard checkout={orders[0]} />}
            <Voucher />
            <div className="row">
              <Link
                className="outline-btn"
                href={profile.store ? "/seller" : "/seller/register"}
              >
                {profile.store ? "Seller Center" : "Buka toko"}
              </Link>
              {profile.admin && <Link href="/admin">Admin Portal</Link>}
              <Link href="/help">Pusat Bantuan</Link>
            </div>
          </>
        )}
        {url === "/orders" &&
          (orders.length ? (
            orders.map((c) => <OrderCard key={c.id} checkout={c} />)
          ) : (
            <Link className="action" href="/products">
              Mulai belanja
            </Link>
          ))}
        {url === "/account/addresses" && (
          <>
            <div className="row">
              <button className="action" onClick={() => setEdit("new")}>
                Tambah alamat
              </button>
              <Link className="outline-btn" href="/checkout">
                Kembali ke checkout
              </Link>
            </div>
            {edit && (
              <form
                key={edit}
                className="panel form-stack"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (
                    await run("address", {
                      id: edit === "new" ? undefined : edit,
                      detail: new FormData(e.currentTarget).get("detail"),
                      postal: new FormData(e.currentTarget).get("postal"),
                    })
                  )
                    setEdit("");
                }}
              >
                <label>
                  Nama penerima, nomor telepon, jalan, kota dan kode pos
                  <textarea
                    className="field"
                    name="detail"
                    minLength={8}
                    required
                    defaultValue={
                      profile.addresses.find((a) => a.id === edit)?.detail
                    }
                  />
                </label>
                <label>
                  Kode pos
                  <input
                    name="postal"
                    className="field"
                    required
                    pattern="[0-9]{5}"
                    defaultValue={
                      profile.addresses.find((a) => a.id === edit)?.postal ?? ""
                    }
                  />
                </label>
                <button className="action">Simpan dan gunakan</button>
              </form>
            )}
            {profile.addresses.map((a, i) => (
              <section className="panel space-y-4" key={a.id}>
                <p className="wrap-anywhere">{a.detail}</p>
                <div className="row">
                  {i === 0 ? (
                    <b>Utama</b>
                  ) : (
                    <button
                      className="outline-btn"
                      onClick={() =>
                        run("address", { id: a.id, detail: a.detail })
                      }
                    >
                      Jadikan utama
                    </button>
                  )}
                  <button onClick={() => setEdit(a.id)}>Edit</button>
                  <button
                    className="text-destructive"
                    onClick={() => {
                      if (confirm("Hapus alamat?"))
                        void run("removeAddress", { id: a.id });
                    }}
                  >
                    Hapus
                  </button>
                </div>
              </section>
            ))}
          </>
        )}
        {url === "/account/profile" && (
          <form
            className="panel form-stack"
            onSubmit={(e) => {
              e.preventDefault();
              void run(
                "profile",
                Object.fromEntries(new FormData(e.currentTarget)),
              );
            }}
          >
            <label>
              Nama
              <input
                required
                className="field"
                name="name"
                defaultValue={profile.name}
              />
            </label>
            <label>
              Telepon
              <input
                required
                className="field"
                name="phone"
                defaultValue={profile.phone}
              />
            </label>
            <UploadPhoto
              visible
              label="Foto profil"
              name="image"
              initial={
                profile.image?.startsWith("upload-") ? profile.image : null
              }
            />
            <p>{profile.email}</p>
            <button className="action">Simpan profil</button>
          </form>
        )}
        {url === "/account/security" && (
          <form
            className="panel form-stack"
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              try {
                await authRequest("change-password", {
                  ...Object.fromEntries(new FormData(form)),
                  revokeOtherSessions: true,
                });
                form.reset();
                say("Kata sandi diperbarui");
              } catch {
                say("Gagal mengubah kata sandi");
              }
            }}
          >
            <label>
              Kata sandi lama
              <input
                className="field"
                required
                type="password"
                name="currentPassword"
              />
            </label>
            <label>
              Kata sandi baru
              <input
                className="field"
                required
                minLength={8}
                type="password"
                name="newPassword"
              />
            </label>
            <button className="action">Ubah kata sandi</button>
          </form>
        )}
        {url === "/account/sessions" && (
          <button
            className="action"
            onClick={async () => {
              await authRequest("revoke-other-sessions", {});
              say("Perangkat lain dikeluarkan");
            }}
          >
            Keluar dari semua perangkat lain
          </button>
        )}
        {url === "/account/history" && (
          <section className="panel grid gap-4">
            {profile.views.length
              ? profile.views.map((v) => (
                  <Link key={v.productId} href={"/product/" + v.productId}>
                    {v.productId}
                  </Link>
                ))
              : "Belum ada riwayat"}
          </section>
        )}
        {url === "/account/notifications" && (
          <label className="panel row">
            Terima notifikasi dalam aplikasi
            <input
              type="checkbox"
              checked={profile.alerts}
              onChange={(e) => run("alerts", { enabled: e.target.checked })}
            />
          </label>
        )}
        {url.endsWith("notifications") && (
          <div className="panel grid gap-3">
            <button className="outline-btn" onClick={() => run("read")}>
              Tandai semua dibaca
            </button>
            {profile.notices.length
              ? profile.notices.map((n) => (
                  <Link
                    key={n.id}
                    className={n.read ? "muted" : "notice"}
                    href={n.href}
                  >
                    {n.title}
                  </Link>
                ))
              : "Belum ada notifikasi"}
          </div>
        )}
        {url === "/account/vouchers" && (
          <>
            <Voucher />
            {vouchers
              .filter((v) => v.active)
              .map((v) => (
                <div className="panel" key={v.code}>
                  {v.code} · {v.discount}% · {v.storeId ?? "Semua toko"}
                </div>
              ))}
          </>
        )}
        {url === "/account/following" && (
          <div className="panel grid gap-3">
            {profile.follows.length
              ? profile.follows.map((f) => (
                  <Link key={f.storeId} href={"/store/" + f.storeId}>
                    {merchants.find((m) => m.id === f.storeId)?.name ??
                      f.storeId}
                  </Link>
                ))
              : "Belum mengikuti toko"}
          </div>
        )}
        {[
          "/account/reviews",
          "/account/complaints",
          "/account/returns",
          "/account/refunds",
        ].includes(url) && (
          <div className="panel grid gap-4">
            <p>
              {url.endsWith("reviews")
                ? "Ulas produk setelah pesanan selesai."
                : "Status komplain, retur, dan refund"}
            </p>
            {orders.flatMap((c) =>
              c.orders
                .filter((o) =>
                  url.endsWith("reviews")
                    ? o.status === "DONE"
                    : url.endsWith("refunds")
                      ? (["CANCELLED", "REFUNDED"].includes(o.status) &&
                          c.status !== "EXPIRED") ||
                        !!o.issue?.refund
                      : o.issue?.type ===
                        (url.endsWith("returns") ? "return" : "complaint"),
                )
                .map((o) => (
                  <Link
                    key={o.id}
                    className="outline-btn"
                    href={
                      "/orders/" +
                      o.id +
                      (url.endsWith("reviews") ? "/review" : "")
                    }
                  >
                    {o.id} ·{" "}
                    {url.endsWith("refunds")
                      ? rupiah(
                          ["CANCELLED", "REFUNDED"].includes(o.status)
                            ? o.amount
                            : (o.issue?.refund ?? 0),
                        )
                      : (o.issue?.status ?? o.storeId)}
                  </Link>
                )),
            )}
            <Link href="/orders">Semua pesanan</Link>
          </div>
        )}
      </section>
    </main>
  );
}
