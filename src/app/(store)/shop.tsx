"use client";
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
  User,
  House,
  LayoutGrid,
  Lock,
  MapPin,
  X,
  ChevronDown,
} from "@/components/icons";
import { products } from "@/lib/catalog";

export type Basket = Record<string, number>;
export type Order = {
  items: Basket;
  fee: number;
  discount: number;
  payment: string;
  address: string;
  shipping: string;
  notes?: Record<string, string>;
};
const addresses = [
  "Rumah - Jl. Kebon Jeruk No. 14, Jakarta Barat",
  "Kantor - Jl. Sudirman No. 12, Jakarta Selatan",
];
function useShopState() {
  const [cart, setCart] = useState<Basket>({
    original: 1,
    cokelat: 1,
    pisang: 1,
  });
  const [selected, setSelected] = useState(products.map((p) => p.image));
  const [chatProduct, setChatProduct] = useState<string>();
  const [favorites, setFavorites] = useState<string[]>([]);
  function favorite(id: string) {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }
  const [query, setQuery] = useState("");
  const [address, setAddress] = useState(addresses[0]);
  const [coupon, setCoupon] = useState(false);
  const [order, setOrder] = useState<Order>();
  const [panel, setPanel] = useState("");
  const modal = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  function show(title: string) {
    setPanel(title);
    modal.current?.showModal();
  }
  function change(id: string, n: number) {
    setCart((old) => ({
      ...old,
      [id]: Math.max(0, Math.min(99, (old[id] || 0) + n)),
    }));
  }
  function filter(value: string) {
    setQuery(value);
    router.push("/#catalog");
  }
  return {
    chatProduct,
    setChatProduct,
    favorites,
    setFavorites,
    favorite,
    selected,
    setSelected,
    cart,
    setCart,
    change,
    query,
    setQuery,
    filter,
    address,
    setAddress,
    coupon,
    setCoupon,
    order,
    setOrder,
    panel,
    show,
    modal,
  };
}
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
  return (
    <Shop.Provider value={shop}>
      <div className="store pb-16 md:pb-0">
        <header className="sticky top-0 z-30 bg-white/95 shadow-xs backdrop-blur-xl">
          <div className="wrap line h-16 gap-2 md:h-20 md:gap-6">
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
                  Simulasi Checkout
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
                  onClick={account}
                >
                  Alex W. <User />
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
                  <Link href="/#sale">Flash Deals</Link>
                  <Link
                    href="/chat"
                    aria-current={path === "/chat" ? "page" : undefined}
                  >
                    Support Chat
                  </Link>
                </nav>
                <form
                  className="line min-w-0 flex-1 rounded-full bg-surface-low md:rounded-xl px-3 py-2.5 focus-within:ring-2 focus-within:ring-primary"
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
                  href="/orders/KO-1024"
                >
                  <Truck />
                </Link>
                <Link aria-label="Chat" href="/chat">
                  <MessagesSquare />
                </Link>
                <button
                  className="relative after:absolute after:-top-1 after:-right-1 after:size-2 after:rounded-full after:bg-destructive"
                  aria-label="Notifikasi"
                  onClick={alerts}
                >
                  <Bell />
                </button>
                <Link
                  href="/cart"
                  aria-label={`Keranjang, ${count} barang`}
                  className="relative"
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
                <button
                  onClick={account}
                  className="line ml-1 md:border-l md:pl-4"
                  aria-label="Akun"
                >
                  <span className="rounded-full bg-mint/30 p-1.5 text-primary ring-1 ring-mint">
                    <User />
                  </span>
                  <b className="hidden lg:block">Alex W.</b>
                  <ChevronDown className="hidden lg:block" />
                </button>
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
                Simulasi tanpa transaksi nyata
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
                <Link className="block" href="/chat">
                  Help Center & Chat
                </Link>
                <Link className="block" href="/orders/KO-1024">
                  Track Package
                </Link>
                <Link className="block" href="/cart">
                  Shopping Cart
                </Link>
              </div>
              <div className="space-y-3">
                <b>SHOP & DISCOVER</b>
                <button className="block" onClick={() => filter("")}>
                  All Categories
                </button>
                <Link className="block" href="/#sale">
                  Flash Deals
                </Link>
                <Link href="/#catalog" className="block">
                  Trending Now
                </Link>
              </div>
              <div className="space-y-3">
                <b>MERCHANT TOOLS</b>
                <Link className="block" href="/admin">
                  Merchant Dashboard
                </Link>
                <Link href="/chat" className="block">
                  Merchant Support
                </Link>
              </div>
            </div>
            <div className="wrap mt-8 border-t pt-5 text-xs text-subtle">
              K-OkkA Marketplace · Jakarta, Indonesia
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
          <button onClick={account}>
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
            {panel === "Wishlist" ? (
              shop.favorites.length ? (
                products
                  .filter((p) => shop.favorites.includes(p.image))
                  .map((p) => (
                    <Link href={`/product/${p.image}`} key={p.image}>
                      {p.name}
                    </Link>
                  ))
              ) : (
                <p>Belum ada produk favorit.</p>
              )
            ) : panel === "Kategori" ? (
              products.map((p) => (
                <button key={p.image} onClick={() => filter(p.name)}>
                  {p.name}
                </button>
              ))
            ) : panel === "Alamat pengiriman" ? (
              addresses.map((a) => (
                <button key={a} onClick={() => shop.setAddress(a)}>
                  {a}
                </button>
              ))
            ) : panel === "Notifikasi" ? (
              <Link href="/orders/KO-1024">
                Lihat perkembangan pesanan #KO-1024
              </Link>
            ) : (
              <>
                <Link href="/orders/KO-1024">Pesanan Saya</Link>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    show("Wishlist");
                  }}
                >
                  Wishlist
                </button>
                <Link href="/admin">Dashboard Admin</Link>
                <Link href="/chat">Chat & Pesan</Link>
              </>
            )}
          </div>
        </dialog>
      </div>
    </Shop.Provider>
  );
}
