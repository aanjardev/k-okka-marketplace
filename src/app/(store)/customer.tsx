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

import { AddressBook } from "./addresses";
import { useShop } from "./shop";

import {
  User,
  ShoppingBag,
  Store,
  Settings,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Wallet,
  Truck,
  CheckCircle2,
  Boxes,
  MessageCircle,
  History,
  Devices,
  ReturnBox,
  Support,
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

const primary = [
  ["/account", "Ringkasan", LayoutDashboard],
  ["/orders", "Pesanan Saya", Package],
  ["/notifications", "Notifikasi", Bell],
] as const;
const groups = [
  {
    label: "Aktivitas Belanja",
    icon: ShoppingBag,
    links: [
      ["/wishlist", "Wishlist", Heart],
      ["/account/vouchers", "Voucher Saya", Ticket],
      ["/account/reviews", "Ulasan Saya", Star],
      ["/account/history", "Terakhir Dilihat", History],
      ["/account/following", "Toko Diikuti", Store],
    ],
  },
  {
    label: "Bantuan & Retur",
    icon: Support,
    links: [
      ["/help", "Pusat Bantuan", Support],
      ["/help/tickets", "Tiket Bantuan", Ticket],
      ["/account/complaints", "Komplain", MessageCircle],
      ["/account/returns", "Retur", ReturnBox],
      ["/account/refunds", "Pengembalian Dana", Wallet],
    ],
  },
  {
    label: "Pengaturan Akun",
    icon: Settings,
    links: [
      ["/account/profile", "Profil Saya", User],
      ["/account/addresses", "Alamat Pengiriman", MapPin],
      ["/account/security", "Keamanan", Lock],
      ["/account/sessions", "Perangkat", Devices],
      ["/account/notifications", "Preferensi Notifikasi", Bell],
    ],
  },
] as const;
const menu = [...primary, ...groups.flatMap((g) => [...g.links])];
const stages = [
  { id: "bayar", label: "Belum Bayar", icon: Wallet, states: ["WAITING"] },
  {
    id: "diproses",
    label: "Diproses",
    icon: Package,
    states: ["NEW", "PROCESSING", "PACKED"],
  },
  { id: "dikirim", label: "Dikirim", icon: Truck, states: ["SHIPPED"] },
  { id: "diterima", label: "Diterima", icon: Boxes, states: ["DELIVERED"] },
  {
    id: "selesai",
    label: "Selesai",
    icon: CheckCircle2,
    states: ["DONE"],
  },
];
export function Customer({ url, status }: { url: string; status?: string }) {
  const { user: profile, run, purchases: orders, say, vouchers } = useMarket();
  const { favorites, merchants } = useShop();

  if (!profile) return <LoginRequired />;
  const related = orders.flatMap((c) =>
    c.orders.filter((o) =>
      url.endsWith("reviews")
        ? o.status === "DONE"
        : url.endsWith("refunds")
          ? (["CANCELLED", "REFUNDED"].includes(o.status) &&
              c.status !== "EXPIRED") ||
            !!o.issue?.refund
          : o.issue?.type ===
            (url.endsWith("returns") ? "return" : "complaint"),
    ),
  );
  const title = menu.find(([path]) => path === url)?.[1];
  const home = url === "/account";
  const unread = profile.notices.filter((n) => !n.read).length;
  const filters = stages.map((stage) => ({
    ...stage,
    items: orders.filter((c) =>
      c.orders.some((o) => stage.states.includes(o.status)),
    ),
  }));
  const active = filters.find((f) => f.id === status);
  const visible = active?.items ?? orders;
  const quick = [
    ["/wishlist", "Wishlist", Heart, favorites.length],
    [
      "/account/vouchers",
      "Voucher",
      Ticket,
      vouchers.filter((v) => v.active && v.quota > 0).length,
    ],
    ["/account/addresses", "Alamat", MapPin, profile.addresses.length],
  ] as const;
  function item([path, label, Icon]: (typeof menu)[number]) {
    return (
      <Link
        key={path}
        href={path}
        aria-current={path === url ? "page" : undefined}
        className={
          "line min-h-11 rounded-lg px-3 text-[13px] font-semibold hover:bg-surface-low aria-[current=page]:bg-mint/30 aria-[current=page]:text-primary " +
          (path === "/orders" ? "font-extrabold text-primary " : "") +
          (path === "/orders" || path === "/account" ? "max-md:hidden" : "")
        }
      >
        <Icon className="size-[18px]" />
        {label}
        {path === "/notifications" && unread > 0 && (
          <span className="ml-auto rounded-full bg-primary px-2 text-xs text-white">
            {unread}
          </span>
        )}
      </Link>
    );
  }
  return (
    <main className="desk grid space-y-0 items-start gap-4 md:grid-cols-[265px_minmax(0,1fr)] md:gap-x-6 md:grid-rows-[auto_1fr]">
      <aside
        className={
          "panel min-w-0 p-3! md:row-span-2 md:block " +
          (home ? "order-2 md:order-none" : "hidden")
        }
      >
        <Link
          href="/account/profile"
          className="line border-b border-surface-high px-2 pb-4 pt-1"
        >
          <User className="size-11 rounded-full bg-mint/50 p-3 text-primary" />
          <div className="min-w-0 flex-1">
            <b className="block truncate">{profile.name}</b>
            <p className="muted truncate">{profile.email}</p>
          </div>
          <ChevronRight className="size-4 text-subtle" />
        </Link>
        <nav aria-label="Menu akun" className="mt-2">
          {primary.map(item)}
          <div className="my-2 space-y-1 border-y border-surface-high py-2">
            {groups.map(({ label, icon: Icon, links }) => (
              <details
                className="group"
                key={label}
                open={links.some(([p]) => p === url)}
              >
                <summary className="line min-h-11 cursor-pointer list-none rounded-lg px-3 text-[13px] font-bold hover:bg-surface-low [&::-webkit-details-marker]:hidden">
                  <Icon className="size-[18px]" />
                  {label}
                  <ChevronDown className="ml-auto size-4 transition-transform group-open:rotate-180" />
                </summary>
                <div className="ml-5 border-l border-surface-high pl-1">
                  {links.map(item)}
                </div>
              </details>
            ))}
          </div>
          <button
            className="line w-full rounded-lg p-3 text-[13px] font-semibold text-destructive hover:bg-surface-low"
            onClick={logout}
          >
            <LogOut className="size-[18px]" />
            Keluar
          </button>
        </nav>
      </aside>
      {home && (
        <div className="min-w-0 space-y-4">
          <h1 className="text-2xl font-extrabold">Akun Saya</h1>
          <section className="panel">
            <div className="row">
              <h2 className="heading">
                <Link href="/orders">Pesanan Saya</Link>
              </h2>
              <Link
                className="line gap-0 text-xs font-bold text-primary"
                href="/orders"
              >
                Lihat semua
                <ChevronRight className="size-4" />
              </Link>
            </div>
            <div className="mt-4 grid grid-cols-5 border-t border-surface-high pt-3">
              {filters.map(({ id, label, icon: Icon, items }) => (
                <Link
                  key={id}
                  href={"/orders?status=" + id}
                  className="flex flex-col items-center gap-2 rounded-xl px-0.5 py-2 text-center text-[11px] leading-4 sm:text-xs font-semibold hover:bg-surface-low"
                >
                  <span className="relative grid size-11 place-items-center rounded-full bg-mint/30 text-primary">
                    <Icon className="size-6" />
                    {items.length > 0 && (
                      <span className="absolute -right-2 -top-1 min-w-5 rounded-full bg-brand px-1 text-xs font-bold leading-5 text-white">
                        {items.length}
                      </span>
                    )}
                  </span>
                  {label}
                </Link>
              ))}
            </div>
          </section>
          <div className="grid grid-cols-3 gap-2 md:gap-4">
            {quick.map(([path, label, Icon, count]) => (
              <Link
                key={path}
                href={path}
                className="panel flex flex-col items-center gap-2 px-1! text-xs font-bold hover:bg-mint/10 lg:flex-row lg:gap-3 lg:px-4! lg:text-sm"
              >
                <Icon className="size-5 text-primary" />
                {label}
                <span className="text-primary lg:ml-auto">{count}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
      <section
        className={"min-w-0 space-y-4 " + (home ? "order-3 md:order-none" : "")}
      >
        {!home && (
          <>
            <Link
              href="/account"
              className="line text-sm font-bold text-primary md:hidden"
            >
              <ChevronLeft />
              Akun Saya
            </Link>
            <h1 className="text-2xl font-extrabold">{title}</h1>
          </>
        )}
        {home && (
          <>
            {orders.length > 0 && (
              <>
                <h2 className="heading">Pesanan Terbaru</h2>
                <OrderCard checkout={orders[0]} />
              </>
            )}
            <div className="row">
              <Link
                className="outline-btn"
                href={profile.store ? "/seller" : "/seller/register"}
              >
                {profile.store ? "Seller Center" : "Buka toko"}
              </Link>
              {profile.admin && <Link href="/admin">Admin Portal</Link>}
            </div>
          </>
        )}
        {url === "/orders" && (
          <>
            <nav aria-label="Status pesanan" className="flex flex-wrap gap-2">
              <Link
                href="/orders"
                className="chip"
                aria-current={!active ? "page" : undefined}
              >
                Semua
              </Link>
              {filters.map((f) => (
                <Link
                  key={f.id}
                  className="chip"
                  aria-current={active === f ? "page" : undefined}
                  href={"/orders?status=" + f.id}
                >
                  {f.label} ({f.items.length})
                </Link>
              ))}
            </nav>
            {visible.length ? (
              visible.map((c) => <OrderCard key={c.id} checkout={c} />)
            ) : active ? (
              <div className="panel text-center">
                Tidak ada pesanan dengan status ini.
              </div>
            ) : (
              <Link className="action" href="/products">
                Mulai belanja
              </Link>
            )}
          </>
        )}
        {url === "/account/addresses" && <AddressBook manage />}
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
            {!related.length && (
              <p>
                {url.endsWith("reviews")
                  ? "Belum ada pesanan selesai."
                  : "Belum ada pengajuan."}
              </p>
            )}
            {related.map((o) => (
              <Link
                key={o.id}
                className="outline-btn"
                href={
                  "/orders/" + o.id + (url.endsWith("reviews") ? "/review" : "")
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
            ))}
            <Link href="/orders">Semua pesanan</Link>
          </div>
        )}
      </section>
    </main>
  );
}
