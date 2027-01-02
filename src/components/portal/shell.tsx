"use client";
import Link from "next/link";

import {
  ArrowLeft,
  User,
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
  Boxes,
  Star,
  Truck,
  LayoutGrid,
  Gift,
  Clipboard,
} from "@/components/icons";
import { useMarket, LoginRequired, logout } from "../market";
import { Dashboard } from "./dashboard";
import { Tickets } from "../tickets";
import { Operations, ProductEditor } from "./operations";
const entries = [
  ["", "Ringkasan", LayoutDashboard, "all"],
  ["profile", "Profil Toko", Store, "seller"],
  ["products", "Manajemen Produk", Package, "all"],
  ["categories", "Kategori", LayoutGrid, "admin"],
  ["inventory", "Stok Produk", Boxes, "all"],
  ["orders", "Pesanan Masuk", ShoppingCart, "all"],
  ["shipping", "Pengiriman", Truck, "all"],
  ["commissions", "Komisi Toko", Wallet, "admin"],
  ["disputes", "Sengketa", Shield, "admin"],
  ["performance", "Performa Toko", ChartColumn, "seller"],
  ["merchants", "Verifikasi Merchant", ShieldCheck, "admin"],
  ["customers", "Pelanggan", User, "admin"],
  ["reviews", "Ulasan", Star, "all"],
  ["refunds", "Retur & Refund", Clipboard, "admin"],
  ["chat", "Chat Pembeli", Mail, "seller"],
  ["promotions", "Kupon & Flash Sale", Tags, "admin"],
  ["banners", "Banner Beranda", Gift, "admin"],
  ["vouchers", "Voucher Toko", Tags, "seller"],
  ["complaints", "Pusat Resolusi", Clipboard, "seller"],
  ["notifications", "Notifikasi", Bell, "seller"],
  ["verification", "Verifikasi Toko", ShieldCheck, "seller"],
  ["withdrawals", "Pencairan Dana", Wallet, "all"],
  ["roles", "Hak Akses", Shield, "admin"],
  ["product-reports", "Laporan Produk", Clipboard, "admin"],
  ["store-reports", "Laporan Toko", Clipboard, "admin"],
  ["showcases", "Etalase", LayoutGrid, "seller"],
  ["bank-accounts", "Rekening", Wallet, "seller"],
  ["settings", "Pengaturan Toko", Settings, "seller"],
  ["payments", "Pembayaran", Wallet, "admin"],
  ["flash-sale", "Flash Sale", Tags, "all"],
  ["support", "Tiket Bantuan", Mail, "admin"],
  ["staff", "Staf Toko", User, "seller"],
  ["finance", "Keuangan", ChartColumn, "admin"],
  ["content", "Pusat Bantuan", Clipboard, "admin"],
  ["wallet", "Saldo & Penarikan", Wallet, "seller"],
  ["reports", "Laporan Penjualan", ChartColumn, "all"],
  ["settings", "Pengaturan Platform", Settings, "admin"],
  ["audit-logs", "Log Audit & Keamanan", Shield, "admin"],
] as const;
export function Portal({ base, path }: { base: string; path: string }) {
  const seller = base === "/seller";
  const { user, messages } = useMarket();
  if (!user) return <LoginRequired portal={seller ? "seller" : "admin"} />;
  if (seller && user.staff?.store.state === "ACTIVE")
    return (
      <main className="desk">
        <div className="row">
          <Link href="/">← Beranda</Link>
          <b>Staf · {user.staff.store.name}</b>
          <Link href="/seller/orders">Semua pesanan</Link>
        </div>
        <h1 className="heading">Pesanan toko</h1>
        <Dashboard
          base={base}
          path={path.startsWith("orders") ? path : "orders"}
        />
      </main>
    );
  const admin = user.admin;
  const shop = user.store;
  if (seller && !shop && path !== "register")
    return (
      <main className="desk">
        <section className="panel space-y-4">
          <h1 className="heading">Belum ada toko</h1>
          <Link className="action" href="/seller/register">
            Buka toko
          </Link>
        </section>
      </main>
    );
  if (seller && shop && shop.state !== "ACTIVE" && path !== "profile")
    return (
      <main className="desk">
        <Operations base={base} section="verification" />
      </main>
    );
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
          : (entries.find(
              ([s, , , role]) =>
                s === section && role !== (seller ? "admin" : "seller"),
            )?.[1] ??
            (
              {
                returns: "Retur",
                storefront: "Informasi Toko",
                promotions: "Promosi Toko",
              } as Record<string, string>
            )[section]);
  const chat = seller && section === "chat";
  const name = seller ? (shop?.name ?? user.name) : user.name;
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
          <h1 className="text-3xl font-extrabold">{title}</h1>
        </div>
        <Operations section={section} base={base} />
      </main>
    );
  if (!seller && !admin)
    return (
      <main className="desk">
        <div className="panel space-y-4">
          <h1 className="heading">403 · Akses terbatas untuk admin</h1>
          <Link className="action" href="/admin/login">
            Masuk Admin
          </Link>
        </div>
      </main>
    );
  return (
    <div className="min-h-screen text-sm lg:grid lg:grid-cols-[275px_minmax(0,1fr)] [&_.symbol]:size-5">
      <aside
        className={
          "bg-inverse p-5 text-[#eef0ff] print:hidden lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto " +
          (chat ? "max-lg:hidden" : "")
        }
      >
        <Link href="/" className="line text-xl font-extrabold text-white">
          <Store /> K-OkkA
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
        <button className="line mt-5" onClick={logout}>
          <LogOut /> Keluar
        </button>
      </aside>
      <div className="min-w-0">
        <header className="row min-h-16 bg-white px-6 py-3 shadow-sm print:hidden">
          <h1 className="heading line">
            {chat && (
              <Link
                href="/seller"
                aria-label="Kembali ke Seller Center"
                className="lg:hidden"
              >
                <ArrowLeft />
              </Link>
            )}
            {title}
          </h1>
          <div className={chat ? "line gap-4 max-lg:hidden" : "line gap-4"}>
            <Link
              className="relative"
              aria-label="Pesan"
              href={seller ? "/seller/chat" : "/chat"}
            >
              <Mail />
              {messages.some(
                (m) =>
                  !m.read &&
                  (seller
                    ? !m.fromStore && m.storeId === shop?.id
                    : m.fromStore && m.userId === user.id),
              ) && (
                <span className="absolute -top-1 -right-1 size-2.5 rounded-full bg-destructive" />
              )}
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
                {seller
                  ? "Pemilik toko"
                  : user.superAdmin
                    ? "Super Admin"
                    : "Admin"}
              </p>
            </Link>
          </div>
        </header>
        <main className={chat ? "md:p-6" : "space-y-6 p-4 md:p-6"}>
          {section === "product-reports" || section === "store-reports" ? (
            <Tickets
              admin
              prefix={section === "product-reports" ? "Produk" : "Toko"}
            />
          ) : section === "support" ? (
            <Tickets admin />
          ) : !path ||
            section === "orders" ||
            section === "reports" ||
            section === "performance" ? (
            <Dashboard base={base} path={path} />
          ) : section === "products" && id ? (
            <ProductEditor base={base} id={id} />
          ) : (
            <Operations base={base} section={section} detail={id} />
          )}
        </main>
      </div>
    </div>
  );
}
