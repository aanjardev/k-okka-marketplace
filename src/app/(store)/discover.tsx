"use client";
import Link from "next/link";
import Image from "next/image";
import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  products,
  merchants,
  categoryNames,
  inCategory,
  slugify,
} from "@/lib/catalog";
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
import { useDemo } from "@/lib/demo";
export function Voucher() {
  const { coupon, setCoupon } = useShop();
  return (
    <section className="row rounded-2xl bg-linear-to-br from-primary to-brand p-6 text-white">
      <div className="space-y-2">
        <b className="line text-mint">
          <Ticket /> HEMAT10
        </b>
        <h2 className="text-2xl font-extrabold">
          Diskon 10% untuk semua paket
        </h2>
        <p>Tanpa minimum belanja · Satu voucher per pesanan</p>
      </div>
      {coupon ? (
        <Link href="/cart" className="outline-btn">
          Sudah dipakai · Lihat keranjang
        </Link>
      ) : (
        <button
          className="action bg-white text-primary"
          onClick={() => setCoupon(true)}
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
  const [follow, setFollow] = useDemo("follow-" + slug, false);
  const { favorites, favorite, setChatProduct } = useShop();
  const shop = merchants.find((m) => slugify(m.name) === slug);
  const cat = categoryNames.findIndex((c) => slugify(c) === slug);
  const title =
    shop?.name ||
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
  const sale = view === "flash-sale";
  const items = products.filter(
    (p, i) =>
      (!official || p.store.official) &&
      (!shop || p.store === shop) &&
      (cat < 0 || inCategory(p, cat)) &&
      (!sale || i < 6) &&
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
      <div
        className={
          shop || sale ? "row rounded-2xl bg-inverse p-6 text-white" : "row"
        }
      >
        <div className="line min-w-0 gap-4">
          {shop && (
            <b className="grid shrink-0 size-16 place-items-center rounded-full bg-mint text-xl text-primary">
              {shop.initials}
            </b>
          )}
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold wrap-anywhere">{title}</h1>
            {shop && (
              <p className="mt-2">
                {shop.line} · {shop.city} · {shop.followers} pengikut
              </p>
            )}
            {sale && (
              <p className="mt-2 text-peach">
                Hemat 20% · Harga sudah termasuk diskon
              </p>
            )}
          </div>
        </div>
        {shop ? (
          <div className="line">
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
            Flash Sale · Lihat paket diskon 20% <ChevronRight />
          </Link>
        </>
      )}
      {view === "categories" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categoryNames.map((c, i) => (
            <Link
              key={c}
              href={"/categories/" + slugify(c)}
              className="panel line gap-4 hover:ring-2 hover:ring-brand"
            >
              <Image
                src={"/images/" + products[i].photo + ".webp"}
                width={90}
                height={90}
                alt=""
                className="rounded-xl"
              />
              <div>
                <b>{c}</b>
                <p className="muted">
                  {products.filter((p) => inCategory(p, i)).length} produk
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
              href={"/store/" + slugify(m.name)}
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
                  href={"/categories/" + slugify(c)}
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
          {items.length ? (
            <div className="product-grid">
              {items.map((p) => (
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
