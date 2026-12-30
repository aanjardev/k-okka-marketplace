"use client";
import { useHistory, type Receipt } from "./history";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useShop } from "./shop";
import { useDemo } from "@/lib/demo";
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
  ChevronRight,
  LogOut,
  MessagesSquare,
  Truck,
} from "@/components/icons";
import { Voucher } from "./discover";
import { products, rupiah } from "@/lib/catalog";
const menu = [
  ["/account", "Ringkasan", LayoutDashboard],
  ["/account/profile", "Profil Saya", User],
  ["/account/addresses", "Alamat Pengiriman", MapPin],
  ["/account/security", "Keamanan", Lock],
  ["/orders", "Pesanan Saya", Package],
  ["/account/reviews", "Ulasan Saya", Star],
  ["/account/vouchers", "Voucher Saya", Ticket],
  ["/wishlist", "Wishlist", Heart],
  ["/notifications", "Notifikasi", Bell],
  ["/account/notifications", "Pengaturan Notifikasi", Bell],
] as const;
export function Customer({ url }: { url: string }) {
  const { profile, signed, setSigned, favorites } = useShop();
  const { orders } = useHistory();
  const router = useRouter();
  const [, setNext] = useDemo("continue", "/account");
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
            <button
              className="line p-3 text-destructive"
              onClick={() => {
                if (confirm("Keluar dari akun demo?")) {
                  setSigned(false);
                  setNext("/account");
                  router.push("/login");
                }
              }}
            >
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
                          : 1}
                    </b>
                    {label}
                  </Link>
                ))}
            </div>
            <OrderCard order={orders[0]} />
            <Voucher />
            <div className="row">
              <Link className="outline-btn" href="/seller/register">
                Buka toko
              </Link>
              <Link href="/help">Pusat Bantuan</Link>
            </div>
          </>
        )}
        {url === "/orders" &&
          orders.map((order) => <OrderCard key={order.id} order={order} />)}
        {url === "/account/addresses" && <Addresses />}
        {url === "/account/vouchers" && <Voucher />}
        {url === "/account/reviews" &&
          orders.map((order) => <Reviews key={order.id} order={order} />)}
        {url === "/notifications" && <Notifications />}
        {[
          "/account/security",
          "/account/profile",
          "/account/notifications",
        ].includes(url) && <Settings url={url} />}
      </section>
    </main>
  );
}
function OrderCard({ order }: { order: Receipt }) {
  const { id, status, received, issue, items } = order;
  const [states] = useDemo<Record<string, string>>("changes-refunds", {});
  const pending = status !== "paid";
  const list = products.filter((p) => items[p.image]);
  const total =
    list.reduce((n, p) => n + p.price * items[p.image], 0) +
    order.fee -
    order.discount;
  return (
    <div className="panel space-y-4">
      <div className="row">
        <b className="line">
          <Package /> #{id}
        </b>
        <span className="chip bg-mint/40 text-primary">
          {pending
            ? status === "failed"
              ? "Pembayaran gagal"
              : "Menunggu pembayaran"
            : received
              ? "Selesai"
              : (order.fulfillment ?? "Dalam pengiriman")}
        </span>
      </div>
      {list.map((p) => (
        <p className="row" key={p.image}>
          <Link href={"/product/" + p.image}>{p.name}</Link>
          <b>× {items[p.image]}</b>
        </p>
      ))}
      {issue && (
        <p className="notice">
          {issue} · {states[id + " · " + issue] ?? "Menunggu tinjauan"}
        </p>
      )}
      <div className="row border-t pt-4">
        <b>{rupiah(total)}</b>
        <Link
          className="action"
          href={
            pending
              ? "/payment/" + id + (status === "failed" ? "/failed" : "")
              : "/orders/" + id
          }
        >
          {pending ? "Lanjutkan pembayaran" : "Detail pesanan"}
          <ChevronRight />
        </Link>
      </div>
    </div>
  );
}
function Addresses() {
  const { addresses, setAddresses, address, setAddress } = useShop();
  const [edit, setEdit] = useState(-1);
  const [msg, setMsg] = useState("");
  return (
    <>
      <div className="row">
        <button className="action" onClick={() => setEdit(addresses.length)}>
          + Tambah alamat
        </button>
        <Link className="outline-btn" href="/checkout">
          Kembali ke checkout
        </Link>
      </div>
      {edit !== -1 && (
        <form
          key={edit}
          className="panel form-stack"
          onSubmit={(e) => {
            e.preventDefault();
            const a = String(
              new FormData(e.currentTarget).get("address"),
            ).trim();
            if (
              a.length < 8 ||
              (addresses.includes(a) && a !== addresses[edit])
            )
              return setMsg(
                "Lengkapi alamat atau gunakan alamat yang berbeda.",
              );
            const updated = [...addresses];
            updated[edit] = a;
            setAddresses(updated);
            setAddress(a);
            setEdit(-1);
            setMsg("Alamat pengiriman diperbarui.");
          }}
        >
          <label>
            Label dan alamat lengkap
            <textarea
              required
              minLength={8}
              name="address"
              defaultValue={addresses[edit]}
              className="field"
              placeholder="Rumah · Jalan, nomor, kota, kode pos"
            />
          </label>
          <div className="line">
            <button className="action">Simpan dan gunakan</button>
            <button type="button" onClick={() => setEdit(-1)}>
              Batal
            </button>
          </div>
        </form>
      )}
      {msg && (
        <p role="status" className="notice">
          {msg}
        </p>
      )}
      {addresses.map((a, i) => (
        <div className="panel space-y-4" key={a}>
          <b className="line wrap-anywhere">
            <MapPin />
            {a}
          </b>
          <div className="row">
            {address === a ? (
              <span className="chip bg-mint/30">Utama</span>
            ) : (
              <button className="outline-btn" onClick={() => setAddress(a)}>
                Jadikan utama
              </button>
            )}
            <button onClick={() => setEdit(i)}>Edit</button>
            {addresses.length > 1 && (
              <button
                className="text-destructive"
                onClick={() => {
                  if (confirm("Hapus alamat ini?")) {
                    const left = addresses.filter((x) => x !== a);
                    setAddresses(left);
                    if (address === a) setAddress(left[0]);
                    setEdit(-1);
                  }
                }}
              >
                Hapus
              </button>
            )}
          </div>
        </div>
      ))}
    </>
  );
}
function Settings({ url }: { url: string }) {
  const { profile, setProfile, setSigned } = useShop();
  const [prefs, save] = useDemo("prefs", ["Pesanan", "Promo", "Chat"]);
  const [msg, setMsg] = useState("");
  const security = url.endsWith("security"),
    notif = url.endsWith("notifications");
  return (
    <form
      className="panel form-stack"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        if (notif) save(f.getAll("alerts").map(String));
        else if (security) {
          if (f.get("pass") !== f.get("repeat"))
            return setMsg("Konfirmasi kata sandi belum cocok.");
          e.currentTarget.reset();
        } else
          setProfile({
            name: String(f.get("name")),
            email: String(f.get("email")),
            phone: String(f.get("phone")),
          });
        setMsg(
          security
            ? "Simulasi perubahan berhasil. Kata sandi tidak disimpan."
            : "Perubahan disimpan untuk sesi ini.",
        );
      }}
    >
      {notif ? (
        ["Pesanan", "Promo", "Chat"].map((x) => (
          <label
            key={x}
            className="grid-cols-[1fr_auto] rounded-lg bg-surface-low p-4"
          >
            {x}
            <input
              type="checkbox"
              name="alerts"
              value={x}
              defaultChecked={prefs.includes(x)}
            />
          </label>
        ))
      ) : security ? (
        <>
          <p>Gunakan kata sandi fiktif untuk demo ini.</p>
          {["Lama", "Baru", "Konfirmasi"].map((x, i) => (
            <label key={x}>
              Kata sandi {x}
              <input
                required
                minLength={8}
                type="password"
                className="field"
                name={["old", "pass", "repeat"][i]}
              />
            </label>
          ))}
          <Link href="/forgot-password">Lupa kata sandi?</Link>
          <Link href="/session-expired" onClick={() => setSigned(false)}>
            Akhiri sesi demo
          </Link>
        </>
      ) : (
        Object.entries(profile).map(([key, value], i) => (
          <label key={key}>
            {["Nama lengkap", "Email", "Nomor telepon"][i]}
            <input
              required
              maxLength={60}
              className="field"
              name={key}
              type={["text", "email", "tel"][i]}
              defaultValue={value}
            />
          </label>
        ))
      )}
      {msg && (
        <p role="status" className="notice">
          {msg}
        </p>
      )}
      <button className="action">Simpan perubahan</button>
    </form>
  );
}
function Notifications() {
  const { read, setRead } = useShop();
  const [prefs] = useDemo("prefs", ["Pesanan", "Promo", "Chat"]);
  return (
    <div className="panel space-y-4">
      <div className="row">
        <button
          className="outline-btn"
          disabled={read}
          onClick={() => setRead(true)}
        >
          {read ? "Semua sudah dibaca" : "Tandai semua dibaca"}
        </button>
        <Link href="/account/notifications">Pengaturan</Link>
      </div>
      {!prefs.length && <p>Semua notifikasi dinonaktifkan.</p>}
      {(
        [
          ["Pesanan", "Cek status pesanan terbaru", "/orders", Truck],
          ["Promo", "Hemat 10% dengan voucher HEMAT10", "/promos", Ticket],
          ["Chat", "Lihat pesan dari toko", "/chat", MessagesSquare],
        ] as const
      ).map(
        ([key, text, path, Icon]) =>
          prefs.includes(key) && (
            <Link
              className={
                "line rounded-xl p-4 " +
                (read ? "bg-surface-low" : "bg-mint/30 font-bold")
              }
              key={path}
              href={path}
              onClick={() => setRead(true)}
            >
              <Icon />
              {text}
              <ChevronRight className="ml-auto" />
            </Link>
          ),
      )}
    </div>
  );
}
function Reviews({ order }: { order: Receipt }) {
  const { id, received, review } = order;
  return (
    <div className="panel space-y-4">
      <b>#{id}</b>
      <p className="wrap-anywhere">
        {review || "Belum ada ulasan. Beri penilaian setelah pesanan diterima."}
      </p>
      <Link
        className="action"
        href={received ? "/orders/" + id + "/review" : "/orders"}
      >
        {received ? (review ? "Edit ulasan" : "Tulis ulasan") : "Pesanan saya"}
      </Link>
    </div>
  );
}
