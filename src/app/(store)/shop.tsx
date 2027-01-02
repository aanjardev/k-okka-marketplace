"use client";
import { unitPrice } from "@/lib/pricing";
import { createContext, useContext, useState, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Bell,
  Heart,
  Truck,
  MessagesSquare,
  Search,
  ShoppingBag,
  Store as StoreIcon,
  User,
  House,
  LayoutGrid,
  Lock,
  MapPin,
  X,
  ChevronDown,
} from "@/components/icons";
import { useMarket } from "@/components/market";
import { useDraft } from "@/lib/draft";
export type Basket = Record<string, number>;
function useShopState() {
  const {
    user,
    sold,
    now,
    products: all,
    stores,
    reviews,
    run,
    local,
  } = useMarket();
  const merchants = stores
    .filter((s) => s.state === "ACTIVE")
    .map((s) => ({
      ...s,
      line: s.description,
      initials: s.name.slice(0, 2).toUpperCase(),
      followers: String(s._count.followers),
    }));
  const products = all.flatMap((p) => {
    const store = merchants.find((m) => m.id === p.storeId);
    if (!p.active || p.blocked || !store || !p.variants.length) return [];
    const list = reviews.filter(
      (r) => !r.hidden && r.line.variant.productId === p.id,
    );
    const rating = list.length
      ? (list.reduce((n, r) => n + r.rating, 0) / list.length).toFixed(1)
      : "Baru";
    const sale =
      p.start &&
      p.end &&
      new Date(p.start).getTime() <= now &&
      new Date(p.end).getTime() > now
        ? p.sale
        : 0;
    const variants = p.variants.map((v) => {
      const price = unitPrice(v, sale, 1);
      return {
        ...v,
        price,
        wholesale: v.wholesale ? Math.min(v.wholesale, price) : null,
      };
    });
    return [
      {
        ...p,
        sale,
        variants,
        normal: p.variants[0].price,
        sold: p.variants.reduce(
          (n, v) => n + (sold.find((s) => s.variantId === v.id)?._sum.qty ?? 0),
          0,
        ),
        image: p.id,
        merchant: merchants.indexOf(store),
        store,
        price: variants[0].price,
        units: parseInt(p.variants[0].name) || 1,
        label: store.vacation
          ? "Toko libur"
          : sale
            ? "Diskon " + sale + "%"
            : p.variants[0].wholesale
              ? "Harga Grosir"
              : "Tersedia",
        rating,
        reviews: list,
      },
    ];
  });
  const stock = Object.fromEntries(
    products.flatMap((p) =>
      p.variants.map((v) => [
        v.id,
        p.store.vacation ||
        p.storeId === user?.store?.id ||
        p.storeId === user?.staff?.store.id
          ? 0
          : v.stock,
      ]),
    ),
  );
  const [guest, setGuest] = useDraft<Basket>("guest", {});
  const cart: Basket = user
    ? Object.fromEntries(user.carts.map((c) => [c.variantId, c.qty]))
    : guest;
  const favorites = user?.favorites.map((f) => f.productId) ?? [];
  const addresses = user?.addresses.map((a) => a.detail) ?? [];
  const address = addresses[0] ?? "Pilih alamat";
  function setAddress(detail: string) {
    if (user)
      void run("address", {
        id: user.addresses.find((a) => a.detail === detail)?.id,
        detail,
      });
  }
  const [chatProduct, setChatProduct] = useState<string>();
  const [query, setQuery] = useState("");
  const [coupon, setCoupon] = useDraft("voucher", "");
  const [panel, setPanel] = useState("");
  const modal = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  function login() {
    sessionStorage.setItem("next", location.pathname + location.search);
    router.push("/login");
  }
  function favorite(id: string) {
    if (!user) return login();
    void run("favorite", { id, remove: favorites.includes(id) });
  }
  function change(id: string, n: number) {
    const qty = Math.max(0, Math.min(stock[id] ?? 0, 99, (cart[id] || 0) + n));
    if (user)
      return run(
        "cart",
        { id, qty },
        qty ? "Keranjang diperbarui" : "Produk dihapus",
      );
    setGuest({ ...guest, [id]: qty });
  }
  function filter(value: string) {
    const store = merchants.find((m) => m.name === value);
    setQuery(store ? "" : value);
    router.push(
      store
        ? "/store/" + store.id
        : value
          ? "/search?q=" + encodeURIComponent(value)
          : "/products",
    );
  }
  function show(title: string) {
    const to: Record<string, string> = {
      Kategori: "/categories",
      Notifikasi: "/notifications",
      Wishlist: "/wishlist",
      Akun: "/account",
    };
    if (to[title]) return router.push(to[title]);
    setPanel(title);
    modal.current?.showModal();
  }
  return {
    local,
    products,
    merchants,
    cart,
    change,
    stock,
    addresses,
    address,
    setAddress,
    favorites,
    favorite,
    chatProduct,
    setChatProduct,
    coupon,
    setCoupon,
    query,
    setQuery,
    filter,
    show,
    panel,
    modal,
    login,
    signed: !!user,
    profile: user ?? { name: "" },
    read: !user?.notices.some((n) => !n.read),
  };
}
export type Listing = ReturnType<typeof useShopState>["products"][number];
const Shop = createContext<ReturnType<typeof useShopState> | null>(null);
export const useShop = () => useContext(Shop)!;

export function Address() {
  const { address, show } = useShop();
  return (
    <div className="line min-w-0 text-xs">
      <MapPin className="text-primary" />
      <span className="truncate">
        Dikirim ke: <b>{address}</b>
      </span>
      <button
        className="shrink-0 font-bold text-primary"
        onClick={() => show("Alamat pengiriman")}
      >
        Ubah Alamat
      </button>
    </div>
  );
}
export default function Store({ children }: { children: React.ReactNode }) {
  const shop = useShopState();
  const { cart, show, panel, modal, filter, setQuery } = shop;
  const path = usePathname();
  const secure = path === "/cart" || path === "/checkout";
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const account = () => show("Akun");
  const alerts = () => show("Notifikasi");
  if (
    [
      "/login",
      "/register",
      "/verify",
      "/forgot-password",
      "/reset-password",
      "/session-expired",
    ].includes(path)
  )
    return <Shop.Provider value={shop}>{children}</Shop.Provider>;
  return (
    <Shop.Provider value={shop}>
      <div className="store pb-16 md:pb-0">
        <header className="sticky top-0 z-30 bg-white/95 shadow-xs backdrop-blur-xl">
          <div
            className={`wrap line gap-2 md:h-20 md:gap-3 lg:gap-4 2xl:gap-6 ${!secure && !shop.signed ? "max-md:flex-wrap max-md:py-2.5" : "h-16"}`}
          >
            <Link href="/" onClick={() => setQuery("")} className="shrink-0">
              <Image
                width={126}
                height={54}
                alt="K-OkkA"
                src="/images/brand.webp"
                className="w-16 md:w-28"
              />
            </Link>
            {secure ? (
              <>
                <span className="line hidden text-xs text-primary lg:flex">
                  <Lock />
                  Checkout
                </span>
                <div className="line mx-auto text-xs font-semibold md:gap-4">
                  <Link href="/cart" className="text-primary">
                    1. Keranjang
                  </Link>
                  <span className="h-px w-5 bg-surface-high" />
                  <span
                    className={
                      path === "/checkout" ? "text-primary" : "text-subtle"
                    }
                  >
                    2. Pengiriman & Pembayaran
                  </span>
                  <span className="hidden text-subtle md:block">
                    — 3. Selesai
                  </span>
                </div>
                <button
                  className="line hidden text-xs md:flex"
                  onClick={() => (shop.signed ? account() : shop.login())}
                >
                  {shop.signed ? shop.profile.name : "Masuk"} <User />
                </button>
              </>
            ) : (
              <>
                <nav className="hidden gap-6 rounded-lg bg-surface-low px-4 py-2 text-[13px] leading-4 font-semibold xl:flex">
                  <Link
                    href="/"
                    aria-current={path === "/" ? "page" : undefined}
                    onClick={() => setQuery("")}
                  >
                    Discover
                  </Link>
                  <button onClick={() => filter("")}>Catalog</button>
                  <Link href="/flash-sale">Flash Deals</Link>
                  <Link
                    href="/chat"
                    aria-current={path === "/chat" ? "page" : undefined}
                  >
                    Support Chat
                  </Link>
                </nav>
                <form
                  className={`line min-w-0 flex-1 rounded-full bg-surface-low md:rounded-xl px-3 py-2.5 focus-within:ring-2 focus-within:ring-primary ${!shop.signed ? "max-md:order-last max-md:basis-full" : ""}`}
                  onSubmit={(e) => {
                    e.preventDefault();
                    filter(
                      String(new FormData(e.currentTarget).get("q") || ""),
                    );
                  }}
                >
                  <button aria-label="Cari">
                    <Search />
                  </button>
                  <input
                    key={shop.query}
                    className="min-w-0 flex-1 text-xs outline-none md:text-sm"
                    name="q"
                    type="search"
                    aria-label="Cari produk"
                    defaultValue={shop.query}
                    placeholder="Cari bolu pisang, paket hemat..."
                  />
                </form>
                <Link
                  className="relative hidden md:block after:absolute after:-top-1 after:-right-1 after:size-2 after:rounded-full after:bg-promo"
                  aria-label="Lacak pesanan"
                  href="/orders"
                >
                  <Truck />
                </Link>
                <Link
                  aria-label="Chat"
                  href="/chat"
                  className={shop.signed ? "" : "max-md:ml-auto"}
                >
                  <MessagesSquare />
                </Link>
                <button
                  className={
                    !shop.signed
                      ? "relative hidden md:block"
                      : shop.read
                        ? "relative"
                        : "relative after:absolute after:-top-1 after:-right-1 after:size-2 after:rounded-full after:bg-destructive"
                  }
                  aria-label="Notifikasi"
                  onClick={alerts}
                >
                  <Bell />
                </button>
                <Link
                  href="/cart"
                  aria-label={`Keranjang, ${count} barang`}
                  className={
                    shop.signed
                      ? "relative"
                      : "relative hidden min-[360px]:block"
                  }
                >
                  <ShoppingBag />
                  {count > 0 && (
                    <sup className="absolute -top-2 -right-2 rounded-full bg-promo ring-2 ring-white px-1 text-[10px] leading-4 text-white">
                      {count}
                    </sup>
                  )}
                </Link>
                <button
                  aria-label="Wishlist"
                  className="hidden md:block"
                  onClick={() => show("Wishlist")}
                >
                  <Heart
                    className={shop.favorites.length ? "text-destructive" : ""}
                  />
                </button>
                {!shop.signed ? (
                  <div className="line shrink-0 gap-1.5 whitespace-nowrap md:border-l md:border-surface-high md:pl-3">
                    <Link
                      className="outline-btn gap-1 border border-primary/25 bg-white px-2 text-[11px] md:px-3 md:text-xs"
                      href="/seller/login"
                    >
                      <StoreIcon className="hidden size-4! sm:inline-block" />
                      Masuk Seller
                    </Link>
                    <Link
                      className="action px-2.5 text-[11px] md:px-4 md:text-xs"
                      href="/login"
                      aria-label="Masuk Pelanggan"
                      onClick={() => sessionStorage.removeItem("next")}
                    >
                      <span>
                        Masuk
                        <span className="hidden min-[365px]:inline">
                          {" "}
                          Pelanggan
                        </span>
                      </span>
                    </Link>
                  </div>
                ) : (
                  <button
                    onClick={account}
                    className="line ml-1 md:border-l md:pl-4"
                    aria-label="Akun"
                  >
                    <span className="rounded-full bg-mint/30 p-1.5 text-primary ring-1 ring-mint">
                      <User />
                    </span>
                    <b className="hidden max-w-28 truncate lg:block">
                      {shop.profile.name}
                    </b>
                    <ChevronDown className="hidden lg:block" />
                  </button>
                )}
              </>
            )}
          </div>
        </header>
        {children}
        {secure ? (
          <footer className="bg-white py-8">
            <div className="wrap row muted">
              <span className="line">
                <Lock />
                {shop.local ? "Mode lokal · Pembayaran simulasi" : "K-OkkA"}
              </span>
              © 2026 K-OkkA Marketplace
            </div>
          </footer>
        ) : (
          <footer className="mt-10 bg-white py-10 shadow-sm">
            <div className="wrap grid grid-cols-2 gap-6 text-sm md:grid-cols-4">
              <div>
                <Image
                  src="/images/brand.webp"
                  width={135}
                  height={58}
                  alt="K-OkkA"
                />
                <p className="mt-3 muted">© 2026 K-OkkA Marketplace</p>
              </div>
              <div className="space-y-3">
                <b>CUSTOMER CARE</b>
                <Link className="block" href="/account">
                  Akun Saya
                </Link>
                <Link className="block" href="/help">
                  Pusat Bantuan
                </Link>
                <Link className="block" href="/contact">
                  Hubungi Kami
                </Link>
                <Link className="block" href="/chat">
                  Help Center & Chat
                </Link>
                <Link className="block" href="/orders">
                  Track Package
                </Link>
                <Link className="block" href="/cart">
                  Shopping Cart
                </Link>
              </div>
              <div className="space-y-3">
                <b>SHOP & DISCOVER</b>
                <Link className="block" href="/promos">
                  Promo & Voucher
                </Link>
                <Link className="block" href="/wishlist">
                  Wishlist
                </Link>
                <button className="block" onClick={() => show("Kategori")}>
                  All Categories
                </button>
                <Link className="block" href="/flash-sale">
                  Flash Deals
                </Link>
                <Link href="/#catalog" className="block">
                  Trending Now
                </Link>
              </div>
              <div className="space-y-3">
                <b>MERCHANT TOOLS</b>
                <Link className="block" href="/seller/register">
                  Buka Toko
                </Link>
                <Link className="block" href="/admin/login">
                  Masuk Admin
                </Link>
                <Link
                  className="block"
                  href={shop.signed ? "/seller" : "/seller/login"}
                >
                  {shop.signed ? "Seller Center" : "Masuk Seller"}
                </Link>
                <Link href="/chat" className="block">
                  Merchant Support
                </Link>
              </div>
            </div>
            <div className="wrap mt-8 border-t pt-5 text-xs text-subtle">
              <div className="row">
                {Object.entries({
                  about: "Tentang Kami",
                  "how-to-order": "Cara Belanja",
                  shipping: "Pengiriman",
                  "refund-policy": "Retur & Refund",
                  privacy: "Privasi",
                  terms: "Syarat & Ketentuan",
                }).map(([url, text]) => (
                  <Link key={url} href={"/" + url}>
                    {text}
                  </Link>
                ))}
              </div>
            </div>
          </footer>
        )}
        <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-around bg-white py-3 text-[10px] font-semibold text-ink shadow-[0_-2px_12px_#0001] md:hidden [&>*]:grid [&>*]:justify-items-center [&>*]:gap-1">
          <Link
            href="/"
            aria-current={path === "/" ? "page" : undefined}
            onClick={() => setQuery("")}
          >
            <House />
            Beranda
          </Link>
          <button onClick={() => show("Kategori")}>
            <LayoutGrid />
            Kategori
          </button>
          <button onClick={alerts}>
            <Bell />
            Notifikasi
          </button>
          <Link
            href="/cart"
            aria-current={path === "/cart" ? "page" : undefined}
          >
            <ShoppingBag />
            Keranjang ({count})
          </Link>
          <button onClick={shop.signed ? account : shop.login}>
            <User />
            Akun
          </button>
        </nav>
        <dialog ref={modal} aria-label={panel}>
          <div className="row mb-5 heading">
            {panel}
            <button aria-label="Tutup" onClick={() => modal.current?.close()}>
              <X />
            </button>
          </div>
          <div
            className="grid gap-3 [&>*]:rounded-lg [&>*]:bg-surface-low [&>*]:p-4 [&>*]:text-left"
            onClick={() => modal.current?.close()}
          >
            {shop.addresses.map((a) => (
              <button key={a} onClick={() => shop.setAddress(a)}>
                {a === shop.address ? "✓ " : ""}
                {a}
              </button>
            ))}
            <Link className="font-bold text-primary" href="/account/addresses">
              Kelola alamat
            </Link>
          </div>
        </dialog>
      </div>
    </Shop.Provider>
  );
}
