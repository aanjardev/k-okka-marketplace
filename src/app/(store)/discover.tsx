"use client";
import Link from "next/link";
import Image from "next/image";
import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Heart,
  Ticket,
  MessagesSquare,
  ChevronRight,
  Store,
  Search,
  Verified,
} from "@/components/icons";
import { useShop } from "./shop";
import { ProductCard } from "./product-card";
import { useMarket } from "@/components/market";
export function Voucher() {
  const { coupon, setCoupon } = useShop();
  const { vouchers } = useMarket();
  const v = vouchers.find((v) => v.active && !v.storeId && v.quota > 0);
  if (!v) return <p className="notice">Belum ada voucher platform aktif.</p>;
  return (
    <section className="row rounded-2xl bg-linear-to-br from-primary to-brand p-6 text-white">
      <div className="space-y-2">
        <b className="line text-mint">
          <Ticket /> {v.code}
        </b>
        <h2 className="text-2xl font-extrabold">
          Diskon {v.discount}% untuk semua paket
        </h2>
        <p>
          Minimum Rp {v.minimum.toLocaleString("id-ID")} · Satu voucher per toko
        </p>
      </div>
      {coupon ? (
        <Link href="/cart" className="outline-btn">
          Sudah dipakai · Lihat keranjang
        </Link>
      ) : (
        <button
          className="action bg-white text-primary"
          onClick={() => setCoupon(v.code)}
        >
          Pakai voucher
        </button>
      )}
    </section>
  );
}
export function Discover({ view, slug }: { view: string; slug?: string }) {
  return (
    <Suspense fallback={<p className="wrap py-8">Mencari produk…</p>}>
      <Results view={view} slug={slug} />
    </Suspense>
  );
}
function Results({ view, slug }: { view: string; slug?: string }) {
  const q = useSearchParams().get("q")?.trim() || "";
  const [sort, setSort] = useState("Rekomendasi");
  const [official, setOfficial] = useState(false);
  const { user, run, categories } = useMarket();
  const categoryNames = categories.map((c) => c.name);
  const follow = user?.follows.some((f) => f.storeId === slug);
  function setFollow(remove: boolean) {
    if (!user) return login();
    void run("follow", { id: slug, remove: !remove });
  }
  const { products, merchants, login, favorites, favorite, setChatProduct } =
    useShop();
  const [city, setCity] = useState("");
  const [low, min] = useState("");
  const [high, max] = useState("");
  const [term, find] = useState("");
  const [page, more] = useState(1);
  const shop = view === "store" && merchants.find((m) => m.id === slug);
  const cat =
    view === "store" ? -1 : categories.findIndex((c) => c.id === slug);
  const title =
    (shop && shop.name) ||
    categoryNames[cat] ||
    (
      {
        products: "Semua Produk",
        categories: "Jelajahi Kategori",
        stores: "Toko Pilihan",
        search: q ? "Hasil pencarian “" + q + "”" : "Cari Produk",
        wishlist: "Wishlist",
        promos: "Promo & Voucher",
        "flash-sale": "Flash Sale",
      } as Record<string, string>
    )[view];
  if (slug && !shop && cat < 0)
    return <main className="desk">Halaman tidak tersedia</main>;
  const sale = view === "flash-sale";
  const items = products.filter(
    (p) =>
      (!official || p.store.official) &&
      (!shop || p.store === shop) &&
      (cat < 0 || p.categoryId === slug) &&
      (!sale || !!p.sale) &&
      (!city || p.store.city === city) &&
      p.price >= Number(low) &&
      (!high || p.price <= Number(high)) &&
      (p.name + " " + p.showcase).toLowerCase().includes(term.toLowerCase()) &&
      (view !== "wishlist" || favorites.includes(p.image)) &&
      (view !== "search" ||
        q
          .toLowerCase()
          .split(/\s+/)
          .every((word) =>
            (p.name + " " + p.store.name + " " + p.store.city)
              .toLowerCase()
              .includes(word),
          )),
  );
  if (sort === "Terlaris") items.sort((a, b) => b.sold - a.sold);
  if (sort === "Harga terendah") items.sort((a, b) => a.price - b.price);
  if (sort === "Harga tertinggi") items.sort((a, b) => b.price - a.price);
  return (
    <main className="wrap min-h-[55vh] space-y-6 py-6">
      <nav className="line muted">
        <Link href="/">Beranda</Link>
        <ChevronRight />
        <Link href={shop ? "/stores" : "/categories"}>
          {shop ? "Toko" : "Kategori"}
        </Link>
      </nav>
      {shop && shop.banner && (
        <Image
          width={1100}
          height={240}
          src={"/images/" + shop.banner + ".webp"}
          alt={shop.name}
          className="h-48 w-full rounded-xl object-cover"
        />
      )}
      <div
        className={
          shop || sale ? "row rounded-2xl bg-inverse p-6 text-white" : "row"
        }
      >
        <div className="line min-w-0 gap-4">
          {shop && (
            <b className="grid shrink-0 size-16 place-items-center rounded-full bg-mint text-xl text-primary">
              {shop.logo ? (
                <Image
                  src={"/images/" + shop.logo + ".webp"}
                  width={64}
                  height={64}
                  className="rounded-full"
                  alt=""
                />
              ) : (
                shop.initials
              )}
            </b>
          )}
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold wrap-anywhere">{title}</h1>
            {shop && (
              <p className="mt-2">
                {shop.line} · {shop.hours} · {shop.city} · {shop.followers}{" "}
                pengikut
              </p>
            )}
            {sale && (
              <p className="mt-2 text-peach">Harga sudah termasuk diskon</p>
            )}
          </div>
        </div>
        {shop ? (
          <div className="line">
            <Link
              href={
                "/help/tickets?subject=" +
                encodeURIComponent("Toko · " + shop.id)
              }
            >
              Laporkan toko
            </Link>
            <button className="action" onClick={() => setFollow(!follow)}>
              {follow ? "Mengikuti" : "+ Ikuti toko"}
            </button>
            <Link
              className="outline-btn"
              href="/chat"
              onClick={() =>
                setChatProduct(products.find((p) => p.store === shop)?.image)
              }
            >
              <MessagesSquare />
              Chat
            </Link>
          </div>
        ) : (
          <Link
            className="line font-bold text-primary"
            href={sale ? "/promos" : "/stores"}
          >
            {sale ? (
              <span className="text-white">Voucher lainnya</span>
            ) : (
              <>
                <Store /> Semua toko
              </>
            )}
          </Link>
        )}
      </div>
      {view === "promos" && (
        <>
          <Voucher />
          <Link
            href="/flash-sale"
            className="row rounded-xl bg-peach p-5 font-bold text-secondary"
          >
            Flash Sale · Lihat promo aktif <ChevronRight />
          </Link>
        </>
      )}
      {view === "categories" && !slug ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categoryNames.map((c, i) => (
            <Link
              key={c}
              href={"/categories/" + categories[i].id}
              className="panel line gap-4 hover:ring-2 hover:ring-brand"
            >
              <Image
                src={
                  "/images/" +
                  (products.find((p) => p.categoryId === categories[i].id)
                    ?.photo ?? "original") +
                  ".webp"
                }
                width={90}
                height={90}
                alt=""
                className="rounded-xl"
              />
              <div>
                <b>{c}</b>
                <p className="muted">
                  {
                    products.filter((p) => p.categoryId === categories[i].id)
                      .length
                  }{" "}
                  produk
                </p>
              </div>
              <ChevronRight className="ml-auto" />
            </Link>
          ))}
        </div>
      ) : view === "stores" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {merchants.map((m) => (
            <Link
              key={m.name}
              href={"/store/" + m.id}
              className="panel line gap-4"
            >
              <b className="rounded-full bg-mint p-4 text-primary">
                {m.initials}
              </b>
              <div>
                <b className="line">
                  {m.name}
                  {m.official && <Verified className="text-brand" />}
                </b>
                <p className="muted">
                  {m.city} · {m.followers} pengikut
                </p>
              </div>
              <ChevronRight className="ml-auto" />
            </Link>
          ))}
        </div>
      ) : (
        <>
          {!shop && (
            <nav className="rail gap-2">
              <Link className="chip" href="/products">
                Semua
              </Link>
              {categoryNames.map((c, i) => (
                <Link
                  className="chip"
                  aria-current={cat === i ? "page" : undefined}
                  href={"/categories/" + categories[i].id}
                  key={c}
                >
                  {c}
                </Link>
              ))}
            </nav>
          )}
          <div className="row">
            <b>{items.length} produk</b>
            <label className="line ml-auto">
              <input
                type="checkbox"
                checked={official}
                onChange={() => setOfficial(!official)}
              />{" "}
              Official Store
            </label>
            <select
              className="field"
              aria-label="Urutkan"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              {[
                "Rekomendasi",
                "Terlaris",
                "Harga terendah",
                "Harga tertinggi",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
          <div className="grid gap-2 sm:grid-cols-4">
            <input
              className="field"
              placeholder="Nama atau etalase"
              onChange={(e) => find(e.target.value)}
            />
            <select
              aria-label="Lokasi"
              className="field"
              onChange={(e) => setCity(e.target.value)}
            >
              <option value="">Semua kota</option>
              {[...new Set(merchants.map((m) => m.city))].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <input
              type="number"
              min={0}
              className="field"
              placeholder="Harga minimum"
              onChange={(e) => min(e.target.value)}
            />
            <input
              type="number"
              min={0}
              className="field"
              placeholder="Harga maksimum"
              onChange={(e) => max(e.target.value)}
            />
          </div>
          {items.length > page * 20 && (
            <button className="outline-btn" onClick={() => more(page + 1)}>
              Tampilkan lebih banyak
            </button>
          )}
          {items.length ? (
            <div className="product-grid">
              {items.slice(0, page * 20).map((p) => (
                <div key={p.image} className="relative grid">
                  <ProductCard p={p} />
                  <button
                    className={
                      "absolute top-4 right-4 rounded-full p-2 shadow-sm " +
                      (favorites.includes(p.image)
                        ? "bg-destructive text-white"
                        : "bg-white text-primary")
                    }
                    aria-label={"Favorit " + p.name}
                    aria-pressed={favorites.includes(p.image)}
                    onClick={() => favorite(p.image)}
                  >
                    <Heart className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <section className="panel grid justify-items-center gap-4 py-12">
              <Search className="size-10 text-brand" />
              <h2 className="heading">
                {view === "wishlist" && !favorites.length
                  ? "Belum ada favorit"
                  : "Produk tidak ditemukan"}
              </h2>
              <Link className="action" href="/products">
                Jelajahi produk
              </Link>
            </section>
          )}
        </>
      )}
    </main>
  );
}
