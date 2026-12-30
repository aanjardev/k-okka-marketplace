"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  Wallet,
  Calendar,
  Boxes,
  User,
  Star,
  Truck,
  LayoutGrid,
  Gift,
  Clipboard,
} from "@/components/icons";
import { useDemo } from "@/lib/demo";
import { Dashboard, ProductEditor } from "./dashboard";
import { Operations } from "./operations";
const entries = [
  ["", "Ringkasan", LayoutDashboard, "all"],
  ["profile", "Profil Toko", Store, "seller"],
  ["products", "Manajemen Produk", Package, "all"],
  ["categories", "Kategori", LayoutGrid, "admin"],
  ["inventory", "Stok Produk", Boxes, "all"],
  ["orders", "Pesanan Masuk", ShoppingCart, "all"],
  ["shipping", "Pengiriman", Truck, "seller"],
  ["merchants", "Verifikasi Merchant", ShieldCheck, "admin"],
  ["customers", "Pelanggan", User, "admin"],
  ["reviews", "Ulasan", Star, "all"],
  ["refunds", "Retur & Refund", Clipboard, "admin"],
  ["chat", "Chat Pembeli", Mail, "seller"],
  ["promotions", "Kupon & Flash Sale", Tags, "admin"],
  ["banners", "Banner Beranda", Gift, "admin"],
  ["wallet", "Saldo & Penarikan", Wallet, "seller"],
  ["reports", "Laporan Penjualan", ChartColumn, "all"],
  ["settings", "Pengaturan Platform", Settings, "admin"],
  ["audit-logs", "Log Audit & Keamanan", Shield, "admin"],
] as const;
export function Portal({ base, path }: { base: string; path: string }) {
  const seller = base === "/seller";
  const router = useRouter();
  const [admin, setAdmin] = useDemo("admin", true);
  const [shop] = useDemo("seller-profile", [
    "K-OkkA Official",
    "Jakarta Barat",
    "Bolu pisang dan camilan",
  ]);
  const [section, id] = path.split("/");
  const title =
    section === "register"
      ? "Pendaftaran Toko"
      : section === "products" && id
        ? id === "create"
          ? "Tambah Produk Baru"
          : "Edit Produk"
        : section === "orders" && id
          ? "Pesanan #" + id
          : entries.find(([s]) => s === section)?.[1];
  const name = seller ? shop[0] : "Budi Santoso";
  if (section === "register")
    return (
      <main className="desk max-w-3xl">
        <div className="row">
          <Link href="/" className="line font-bold text-primary">
            <Store /> K-OkkA
          </Link>
          <Link href="/seller" className="outline-btn">
            Sudah punya toko?
          </Link>
        </div>
        <div className="rounded-2xl bg-primary p-7 text-white">
          <p className="text-xs font-bold tracking-widest text-mint">
            SELLER CENTER
          </p>
          <h1 className="mt-2 text-3xl font-extrabold">{title}</h1>
        </div>
        <Operations section={section} base={base} />
      </main>
    );
  if (!seller && !admin)
    return (
      <main className="desk">
        <div className="panel space-y-4">
          <h1 className="heading">403 · Akses admin berakhir</h1>
          <Link className="action" href="/admin/login">
            Masuk Admin
          </Link>
        </div>
      </main>
    );
  return (
    <div className="min-h-screen text-sm lg:grid lg:grid-cols-[275px_minmax(0,1fr)] [&_.symbol]:size-5">
      <aside className="bg-inverse p-5 text-[#eef0ff] print:hidden lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
        <Link href="/" className="line text-xl font-extrabold text-white">
          <Store /> K-OkkA{" "}
          <span className="rounded bg-brand px-2 text-xs">PRO</span>
        </Link>
        <p className="mb-5 pl-7 text-[10px] tracking-widest text-mint">
          {seller ? "SELLER CENTER" : "ADMIN PORTAL"}
        </p>
        <nav className="rail lg:block">
          {entries.map(([key, label, Icon, role]) =>
            role === (seller ? "admin" : "seller") ? null : (
              <div key={key}>
                {["", "products", "reviews", "reports", "settings"].includes(
                  key,
                ) && (
                  <h2 className="mt-5 mb-2 hidden text-[10px] font-bold tracking-wider text-surface-high lg:block">
                    {key === "products"
                      ? "KATALOG & OPERASIONAL"
                      : key === "reviews"
                        ? "LAYANAN"
                        : key === "reports"
                          ? "ANALISIS"
                          : key === "settings"
                            ? "SISTEM"
                            : "UTAMA"}
                  </h2>
                )}
                <Link
                  className={
                    "line gap-3 rounded-lg px-3 py-3 whitespace-nowrap hover:bg-teal-900 " +
                    (section === key ? "bg-brand text-white" : "")
                  }
                  aria-current={section === key ? "page" : undefined}
                  href={base + (key ? "/" + key : "")}
                >
                  <Icon />
                  {label}
                </Link>
              </div>
            ),
          )}
        </nav>
        <button
          className="line mt-5"
          onClick={() => {
            if (confirm("Keluar dari portal demo?")) {
              if (!seller) setAdmin(false);
              router.push(seller ? "/" : "/admin/login");
            }
          }}
        >
          <LogOut /> Keluar
        </button>
      </aside>
      <div className="min-w-0">
        <header className="row min-h-16 bg-white px-6 py-3 shadow-sm print:hidden">
          <b>
            {seller ? "Seller Center" : "Admin Portal"} / {title}
          </b>
          <span className="line text-xs">
            <Calendar /> Data simulasi
          </span>
          <div className="line gap-4">
            <Link aria-label="Pesan" href={seller ? "/seller/chat" : "/chat"}>
              <Mail />
            </Link>
            <Link aria-label="Pesanan masuk" href={base + "/orders"}>
              <Bell />
            </Link>
            <span className="rounded-full bg-mint/50 p-2 font-bold text-primary">
              {name.slice(0, 2).toUpperCase()}
            </span>
            <Link href={base + (seller ? "/profile" : "/settings")}>
              <b>{name}</b>
              <p className="text-xs">
                {seller ? "Pemilik toko" : "Super Admin"}
              </p>
            </Link>
          </div>
        </header>
        <main className="space-y-6 p-4 md:p-6">
          {path && <h1 className="text-2xl font-extrabold">{title}</h1>}
          {!path || section === "orders" || section === "reports" ? (
            <Dashboard base={base} path={path} name={name} />
          ) : section === "products" && id ? (
            <ProductEditor base={base} id={id} />
          ) : (
            <Operations base={base} section={section} />
          )}
        </main>
      </div>
    </div>
  );
}
