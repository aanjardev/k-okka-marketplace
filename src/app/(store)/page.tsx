"use client";
import { ProductCard, FlashCard } from "./product-card";
import Link from "next/link";
import { useState, useEffect } from "react";
import {
  Menu,
  Flame,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Ticket,
  GraduationCap,
  LayoutGrid,
  CakeSlice,
  Coffee,
  Users,
  Boxes,
  Gift,
  Cookie,
  Tags,
  Verified,
} from "@/components/icons";
import { useRouter } from "next/navigation";
import { useMarket } from "@/components/market";
import { rupiah, slugify } from "@/lib/catalog";
import { Address, useShop } from "./shop";
function Timer({ until }: { until: Date }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const end = new Date(until).getTime();
    const id = setInterval(() => {
      const remaining = Math.ceil((end - Date.now()) / 1000);
      setSeconds(Math.max(0, remaining));
      if (remaining <= 0) clearInterval(id);
    }, 1000);
    return () => clearInterval(id);
  }, [until]);
  return (
    <span className="flex items-center gap-1 text-[11px] leading-[14px] font-bold tabular-nums">
      {[
        Math.floor(seconds / 3600),
        Math.floor(seconds / 60) % 60,
        seconds % 60,
      ].map((n, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && ":"}
          <span className="rounded-sm bg-inverse px-2 py-1 text-white">
            {String(n).padStart(2, "0")}
          </span>
        </span>
      ))}
    </span>
  );
}
const categories = [
  CakeSlice,
  Cookie,
  Coffee,
  Users,
  Gift,
  Boxes,
  Tags,
  LayoutGrid,
];
const names = [
  "Bolu Pisang",
  "Paket Duo",
  "Paket Sarapan",
  "Paket Keluarga",
  "Paket Hemat",
  "Grosir",
  "Promo Spesial",
  "Lihat Semua",
];
const slides = [
  ["Bolu Pisang Cokelat Pilihan", "original"],
  ["Paket Keluarga · 5 Bungkus", "piknik"],
  ["Paket Grosir · 10 Bungkus", "promo"],
];
export default function Home() {
  const { content, vouchers } = useMarket();
  const offer = vouchers.find((v) => !v.storeId && v.active && v.quota > 0);
  const { products, merchants, filter, show, setCoupon, coupon } = useShop();
  const sale = products.filter((p) => p.sale && p.end);
  const [slide, setSlide] = useState(0);
  const [sort, setSort] = useState("Untuk Anda");
  const banner = content.filter((c) => c.kind === "banner" && c.active)[slide];
  const [title, slug] = banner
    ? [banner.title, products[slide]?.id]
    : slides[slide];
  const wholesale = products.find((p) => p.id === "promo");
  const [expanded, setExpanded] = useState(false);
  const tabs = [
    "Untuk Anda",
    "Paling Laris",
    "Official Store",
    "Diskon Terbesar",
    "Paket Keluarga",
    "Grosir",
  ];
  const list = products.filter((p) => {
    if (sort === "Official Store") return p.store.official;
    if (sort === "Paket Keluarga") return p.units >= 4 && p.units < 10;
    if (sort === "Grosir") return p.units >= 10;
    return true;
  });
  if (sort === "Paling Laris") list.sort((a, b) => b.sold - a.sold);
  if (sort === "Diskon Terbesar") list.sort((a, b) => b.sale - a.sale);
  const router = useRouter();
  function category(i: number) {
    router.push(
      i === 6
        ? "/promos"
        : i === 7
          ? "/categories"
          : "/categories/" + slugify(names[i]),
    );
  }
  return (
    <>
      <section className="bg-white shadow-sm">
        <div className="wrap flex flex-col-reverse md:flex-col">
          <nav className="rail items-center gap-4 py-3 text-[13px] font-semibold whitespace-nowrap max-md:-mx-4 max-md:bg-background max-md:px-4 md:h-11 md:py-0">
            <button
              className="line hidden rounded-lg bg-surface-low px-3 py-1 font-semibold text-primary md:flex"
              onClick={() => show("Kategori")}
            >
              <Menu />
              Semua Kategori
            </button>
            {categories.slice(0, 7).map((Icon, i) => (
              <button
                key={i}
                className={`line max-md:flex-col max-md:text-[11px] ${i === 6 ? "text-secondary" : "hover:text-primary"}`}
                onClick={() => category(i)}
              >
                <span
                  className={`max-md:rounded-2xl max-md:bg-white max-md:p-4 max-md:shadow-xs ${i === 6 ? "" : "text-primary md:hidden"}`}
                >
                  {i === 6 ? <Flame /> : <Icon />}
                </span>
                {names[i]}
              </button>
            ))}
            <a className="line hidden text-primary md:flex" href="#official">
              <ShieldCheck />
              Official Store
            </a>
          </nav>
          <div className="grid h-10 items-center max-md:-mx-4 max-md:bg-surface-low max-md:px-4 md:h-8">
            <Address />
          </div>
        </div>
      </section>
      <main className="wrap space-y-6 md:space-y-8 md:pt-6">
        <section className="grid gap-6 lg:grid-cols-10">
          <div className="promo relative isolate flex min-h-52 flex-col justify-between overflow-hidden rounded-xl p-5 text-white shadow-sm md:min-h-[272px] md:p-8 lg:col-span-7">
            <div key={slug} className="banner my-auto space-y-3">
              <h1 className="max-w-[80%] text-[26px] leading-[34px] font-extrabold md:max-w-xl md:text-4xl md:leading-[45px]">
                {title}
              </h1>
              {banner?.body && (
                <p className="text-sm text-white/90">{banner.body}</p>
              )}
              <div className="line pt-2">
                <Link
                  className="action bg-white px-6 text-primary shadow-md hover:brightness-105 md:bg-promo md:text-white md:hover:bg-promo"
                  href={
                    products.some((p) => p.id === slug)
                      ? `/product/${slug}`
                      : "/products"
                  }
                >
                  Belanja Sekarang <ArrowRight />
                </Link>
                <a
                  className="action hidden bg-white/15 hover:bg-white/25 md:flex"
                  href="#sale"
                >
                  {sale.length ? "Cek Flash Sale" : "Cek Produk Pilihan"}
                </a>
              </div>
            </div>
            <div className="row pt-4 max-md:justify-end">
              <div className="line">
                {slides.map(([t], i) => (
                  <button
                    key={t}
                    aria-label={t}
                    aria-pressed={slide === i}
                    className={`relative h-2 rounded-full before:absolute before:-inset-2 ${i === slide ? "w-7 bg-white md:bg-promo" : "w-2 bg-white/40"}`}
                    onClick={() => setSlide(i)}
                  />
                ))}
              </div>
              <div className="line hidden md:flex">
                {[ChevronLeft, ChevronRight].map((Icon, i) => (
                  <button
                    key={i}
                    className="rounded-full bg-white/15 p-1.5 hover:bg-white/30"
                    aria-label={i ? "Selanjutnya" : "Sebelumnya"}
                    onClick={() => setSlide((slide + (i ? 1 : 2)) % 3)}
                  >
                    <Icon />
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="hidden gap-3 lg:col-span-3 lg:grid">
            {[Ticket, GraduationCap].map((Icon, i) => (
              <div
                key={i}
                className={`flex flex-col justify-between rounded-xl p-4 shadow-xs ${i ? "bg-surface-low" : "bg-white"}`}
              >
                <div className="row">
                  <h2 className="heading">
                    {i
                      ? "Paket Grosir Bolu"
                      : offer
                        ? "Diskon " + offer.discount + "%"
                        : "Promo Toko"}
                  </h2>
                  <span
                    className={`rounded-full p-2.5 ${i ? "bg-primary/10 text-primary" : "bg-peach/50 text-secondary"}`}
                  >
                    <Icon />
                  </span>
                </div>
                {!i && offer && offer.minimum > 0 && (
                  <p className="text-sm">
                    Min. belanja {rupiah(offer.minimum)}
                  </p>
                )}
                <div className="row text-xs font-bold text-primary">
                  <span className={i ? "" : "font-medium text-ink"}>
                    {i
                      ? wholesale
                        ? rupiah(wholesale.price)
                        : null
                      : offer?.code}
                  </span>
                  {i ? (
                    <Link
                      className="rounded-lg bg-white px-3 py-1"
                      href={wholesale ? "/product/promo" : "/products"}
                    >
                      Lihat produk
                    </Link>
                  ) : (
                    <button
                      onClick={() =>
                        offer ? setCoupon(offer.code) : router.push("/promos")
                      }
                      className="rounded-md bg-primary px-3 py-1 text-white"
                    >
                      {!offer
                        ? "Lihat promo"
                        : coupon === offer.code
                          ? "Diklaim"
                          : "Klaim Kupon"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="hidden space-y-3 md:block">
          <div className="row">
            <h2 className="line heading">
              <LayoutGrid className="text-primary" />
              Kategori Unggulan
            </h2>
            <button
              className="line text-xs font-bold text-primary"
              onClick={() => show("Kategori")}
            >
              Semua kategori <ChevronRight />
            </button>
          </div>
          <div className="grid grid-cols-8 gap-4">
            {categories.map((Icon, i) => (
              <button
                className="group grid h-[120px] place-content-center justify-items-center gap-2 rounded-xl bg-white px-1 text-[13px] leading-4 font-semibold shadow-xs last:bg-surface-low hover:shadow-md"
                key={i}
                onClick={() => category(i)}
              >
                <span
                  className={`rounded-2xl p-4 motion-safe:transition-transform group-hover:-translate-y-1 ${i === 7 ? "bg-surface-high" : "bg-surface-low text-primary"}`}
                >
                  <Icon className="size-6!" />
                </span>
                {names[i]}
              </button>
            ))}
          </div>
        </section>
        <section
          id="sale"
          className="rounded-xl md:bg-linear-to-br md:from-white md:to-surface-low md:shadow-md md:p-6"
        >
          <div className="row mb-3 max-md:rounded-2xl max-md:bg-linear-to-r max-md:from-promo max-md:via-secondary max-md:to-promo max-md:p-3 md:mb-4">
            <h2 className="line flex-wrap text-white max-md:flex-col max-md:items-start md:text-ink">
              <span className="line text-lg font-extrabold md:rounded-lg md:bg-promo md:px-3 md:py-1.5 md:text-[13px] md:leading-4 md:text-white">
                <Flame className="md:size-4!" />{" "}
                {sale.length ? "FLASH SALE" : "PRODUK PILIHAN"}
              </span>
              {sale.length > 0 && (
                <span className="hidden text-xs text-ink md:inline">
                  Berakhir dalam
                </span>
              )}
              {sale[0]?.end && <Timer until={sale[0].end} />}
            </h2>
            <button
              className="line text-xs font-bold text-white md:text-promo"
              onClick={() =>
                router.push(sale.length ? "/flash-sale" : "/products")
              }
            >
              Lihat Semua
              <span className="hidden md:inline">
                {sale.length ? "Promo Kilat" : "Produk"}
              </span>{" "}
              <ArrowRight />
            </button>
          </div>

          <div className="rail gap-3 pb-1 md:gap-4">
            {(sale.length ? sale : products).slice(0, 6).map((p) => (
              <FlashCard
                key={p.image}
                p={p}
                percent={Math.round(
                  (p.sold * 100) / Math.max(1, p.sold + p.variants[0].stock),
                )}
              />
            ))}
          </div>
        </section>
        <section id="official" className="hidden space-y-4 md:block">
          <div className="row">
            <div>
              <h2 className="line heading">
                <ShieldCheck className="text-primary" />
                Toko Pilihan
              </h2>
            </div>
            <button
              className="line text-xs font-semibold text-primary"
              onClick={() => {
                router.push("/stores");
              }}
            >
              Lihat semua toko <ChevronRight />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {merchants.slice(0, 4).map((m, i) => (
              <div key={m.name} className="panel flex flex-col gap-4 md:p-4">
                <div className="line">
                  <span
                    className={`grid size-12 shrink-0 place-items-center rounded-full font-extrabold text-primary ${["bg-primary/10", "bg-surface-high", "bg-mint/50", "bg-peach/50"][i]}`}
                  >
                    {m.initials}
                  </span>
                  <div>
                    <h3 className="line font-bold">
                      {m.name}
                      {m.official && (
                        <Verified className="size-4 text-primary" />
                      )}
                    </h3>
                    <p className="muted">{m.line}</p>
                  </div>
                </div>
                <p className="text-xs text-ink">{m.followers} Pengikut</p>
                <button
                  className="outline-btn mt-auto"
                  onClick={() => filter(m.name)}
                >
                  Kunjungi Toko
                </button>
              </div>
            ))}
          </div>
        </section>
        <section id="catalog" className="space-y-3 md:space-y-4">
          <div className="row">
            <div>
              <h2 className="heading md:text-2xl">Rekomendasi</h2>
            </div>
            <div className="rail max-w-full gap-2">
              {tabs.map((s, i) => (
                <button
                  key={s}
                  aria-pressed={s === sort}
                  className={`chip ${i > 3 ? "hidden md:flex" : ""}`}
                  onClick={() => {
                    setSort(s);
                    setExpanded(false);
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          {!list.length && <p>Produk tidak ditemukan.</p>}
          <div className="product-grid">
            {list.map((p, i) => (
              <div
                className={`min-w-0 [&>article]:h-full ${i >= 6 && !expanded ? "hidden md:block" : ""}`}
                key={p.image}
              >
                <ProductCard p={p} />
              </div>
            ))}
          </div>
          {list.length > 6 && !expanded && (
            <button
              className="outline-btn w-full md:hidden"
              onClick={() => setExpanded(true)}
            >
              Muat Produk Lainnya
            </button>
          )}
        </section>
      </main>
    </>
  );
}
