"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import {
  Menu,
  Flame,
  ShieldCheck,
  Truck,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Zap,
  Ticket,
  GraduationCap,
  Waves,
  LayoutGrid,
  CakeSlice,
  Coffee,
  Users,
  Boxes,
  Gift,
  Cookie,
  Tags,
  Star,
  Plus,
  Store,
  MessagesSquare,
} from "lucide-react";
import { products, rupiah } from "@/lib/catalog";
import { Address, useShop } from "./shop";
function Timer() {
  const [seconds, setSeconds] = useState(9900);
  useEffect(() => {
    const end = Date.now() + 9900000;
    const id = setInterval(() => {
      const remaining = Math.ceil((end - Date.now()) / 1000);
      setSeconds(Math.max(0, remaining));
      if (remaining <= 0) clearInterval(id);
    }, 1000);
    return () => clearInterval(id);
  }, []);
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
  [
    "Promo Spesial Bolu Pisang: Diskon s/d 20%",
    "Nikmati bolu pisang lembut dengan taburan cokelat. Pilih paket favoritmu untuk teman ngopi atau bekal bersama keluarga.",
    "original",
  ],
  [
    "Paket Keluarga: 5 Bungkus Bolu Pisang",
    "Bawa camilan untuk piknik bersama keluarga. Satu paket berisi lima bungkus bolu pisang cokelat.",
    "piknik",
  ],
  [
    "Paket Grosir: Lebih Hemat",
    "Pesan sepuluh bungkus sekaligus untuk dibagikan ke teman kantor atau acara keluarga.",
    "promo",
  ],
];
export default function Home() {
  const { filter, query, change, show, setCoupon, coupon } = useShop();
  const [slide, setSlide] = useState(0);
  const [sort, setSort] = useState("Populer");
  const [title, desc, slug] = slides[slide];
  const list = products.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase().trim()),
  );
  if (sort === "Harga Terendah") list.sort((a, b) => a.price - b.price);
  if (sort === "Terbaru") list.reverse();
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
                onClick={() => filter(products[i]?.name || "")}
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
          <div className="promo relative isolate flex min-h-64 flex-col justify-between overflow-hidden rounded-xl p-5 text-white shadow-sm md:min-h-[352px] md:p-8 lg:col-span-7">
            <div key={slug} className="banner space-y-3">
              <div className="line flex-wrap text-[11px] leading-[14px] font-bold [&_svg]:size-3.5">
                <span className="line rounded-full bg-mint px-3 py-1 text-primary md:bg-promo md:text-white">
                  <Zap className="fill-current" />
                  PEKAN PROMO
                </span>
                <span className="hidden rounded-full bg-white/15 px-3 py-1 md:inline">
                  Cashback s/d Rp 100.000
                </span>
                <span className="line hidden rounded-full bg-white/15 px-3 py-1 md:flex">
                  <Truck /> Gratis Ongkir Min. 0
                </span>
              </div>
              <h1 className="max-w-[80%] text-[26px] leading-[34px] font-extrabold md:max-w-xl md:text-4xl md:leading-[45px]">
                {title}
              </h1>
              <p className="text-[13px] leading-[18px] text-white/90 md:text-sm md:leading-[22px]">
                {desc}
              </p>
              <div className="line pt-2">
                <Link
                  className="action bg-white px-6 text-primary shadow-md hover:brightness-105 md:bg-promo md:text-white md:hover:bg-promo"
                  href={`/product/${slug}`}
                >
                  Belanja Sekarang <ArrowRight />
                </Link>
                <a
                  className="action hidden bg-white/15 hover:bg-white/25 md:flex"
                  href="#sale"
                >
                  Cek Flash Sale
                </a>
              </div>
            </div>
            <Waves className="absolute right-4 bottom-10 -z-10 size-20! text-white/15 md:hidden" />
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
                  <div>
                    <b
                      className={`rounded-sm px-2 py-0.5 text-[11px] ${i ? "bg-surface-high text-primary" : "bg-peach text-[#341100]"}`}
                    >
                      {i ? "PANDUAN PRAKTIS" : "FLASH COUPON"}
                    </b>
                    <h2 className="heading">
                      {i ? "Paket Grosir Bolu" : "Diskon 10% Ekstra"}
                    </h2>
                  </div>
                  <span
                    className={`rounded-full p-2.5 ${i ? "bg-primary/10 text-primary" : "bg-peach/50 text-secondary"}`}
                  >
                    <Icon />
                  </span>
                </div>
                <p className="mb-auto mt-1 text-[13px] leading-[18px] text-ink">
                  {i
                    ? "Sepuluh bungkus bolu untuk acara dan hampers."
                    : "Khusus transaksi Official Store hari ini."}
                </p>
                <div className="row text-xs font-bold text-primary">
                  <span className={i ? "" : "font-medium text-ink"}>
                    {i ? "Mulai Rp 200.000" : "KODE: HEMAT10"}
                  </span>
                  {i ? (
                    <Link
                      className="rounded-lg bg-white px-3 py-1"
                      href="/product/promo"
                    >
                      Pelajari
                    </Link>
                  ) : (
                    <button
                      onClick={() => setCoupon(true)}
                      className="rounded-md bg-primary px-3 py-1 text-white"
                    >
                      {coupon ? "Diklaim" : "Klaim Kupon"}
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
              Jelajahi Semua Kategori <ChevronRight />
            </button>
          </div>
          <div className="grid grid-cols-8 gap-4">
            {categories.map((Icon, i) => (
              <button
                className="group relative grid h-[120px] place-content-center justify-items-center gap-2 rounded-xl bg-white px-1 text-[13px] leading-4 font-semibold shadow-xs last:bg-surface-low hover:shadow-md"
                key={i}
                onClick={() => filter(products[i]?.name || "")}
              >
                <span
                  className={`relative rounded-2xl p-4 motion-safe:transition-transform group-hover:-translate-y-1 ${i === 7 ? "bg-surface-high" : "bg-surface-low text-primary"}`}
                >
                  <Icon className="size-6!" />
                  {i < 2 && (
                    <span
                      className={`absolute -top-1 -right-1 rounded-full px-1 text-[9px] leading-3 font-bold text-white ${i ? "bg-primary" : "bg-promo"}`}
                    >
                      {i ? "PREMIUM" : "POPULER"}
                    </span>
                  )}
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
            <h2 className="line flex-wrap text-white md:text-ink">
              <span className="line text-lg font-extrabold md:rounded-lg md:bg-promo md:px-3 md:py-1.5 md:text-[13px] md:leading-4 md:text-white">
                <Flame className="md:size-4!" /> FLASH SALE
              </span>
              <span className="hidden text-xs text-ink md:inline">
                Berakhir dalam:
              </span>
              <Timer />
            </h2>
            <button
              className="line hidden text-[13px] font-bold text-secondary md:flex"
              onClick={() => filter("")}
            >
              Lihat Semua Promo Kilat <ArrowRight />
            </button>
          </div>
          <div className="rail gap-4">
            {products.map((p, i) => (
              <Link
                href={`/product/${p.image}`}
                key={p.image}
                className="sale-item relative w-40 p-2 md:p-3 shrink-0 overflow-hidden rounded-xl bg-white shadow-xs md:w-auto md:flex-1"
              >
                <Image
                  src={`/images/${p.image}.webp`}
                  width={340}
                  height={340}
                  alt={p.name}
                  className="w-full rounded-lg"
                />
                <span className="absolute top-4 left-4 rounded-sm bg-destructive md:bg-promo px-1.5 py-0.5 shadow-sm text-[11px] leading-[14px] font-bold text-white">
                  -20%
                </span>
                <div className="pt-2">
                  <h3 className="min-h-10 text-sm font-medium">{p.name}</h3>
                  <b className="mt-1 block text-base leading-5 text-secondary md:text-promo">
                    {rupiah(p.price)}
                  </b>
                  <s className="text-xs text-subtle">
                    {rupiah(p.price * 1.25)}
                  </s>
                  <progress
                    className="mt-2 mb-1 block h-1.5 w-full"
                    value={78 - i * 6}
                    max={100}
                  />
                  <small>Terjual {78 - i * 6}%</small>
                </div>
              </Link>
            ))}
          </div>
        </section>
        <section id="official" className="hidden space-y-4 md:block">
          <h2 className="line heading">
            <ShieldCheck className="text-primary" />
            Official Store Pilihan
          </h2>
          <div className="grid grid-cols-3 gap-4">
            {["K-OkkA Official", "Bolu Pisang Bali", "K-OkkA Grosir"].map(
              (name, i) => (
                <div key={name} className="panel space-y-4">
                  <div className="line">
                    <Store className="text-primary" />
                    <b>{name}</b>
                    <ShieldCheck className="text-primary" />
                  </div>
                  <p className="muted">Jakarta Barat · 99% Positif</p>
                  <button
                    className="outline-btn w-full"
                    onClick={() => filter(["", "Bolu", "Grosir"][i])}
                  >
                    Kunjungi Toko
                  </button>
                </div>
              ),
            )}
          </div>
        </section>
        <section id="catalog" className="space-y-5">
          <div className="row">
            <h2 className="heading md:text-2xl">
              {query ? "Hasil pencarian" : "Rekomendasi Untuk Anda"}
            </h2>
            <div className="rail gap-2">
              {["Populer", "Terbaru", "Harga Terendah"].map((s) => (
                <button
                  key={s}
                  className={`rounded-full px-4 py-2 text-xs font-bold whitespace-nowrap ${s === sort ? "bg-primary text-white" : "bg-white"}`}
                  onClick={() => setSort(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          {query && (
            <button className="text-primary" onClick={() => filter("")}>
              Hapus filter “{query}” ×
            </button>
          )}
          {!list.length && <p>Produk tidak ditemukan.</p>}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
            {list.map((p) => (
              <article
                key={p.image}
                className="overflow-hidden rounded-xl bg-white shadow-sm hover:shadow-md"
              >
                <Link href={`/product/${p.image}`}>
                  <Image
                    width={480}
                    height={480}
                    src={`/images/${p.image}.webp`}
                    alt={p.name}
                    className="w-full"
                  />
                  <h3 className="min-h-14 p-3 pb-0 font-medium">{p.name}</h3>
                </Link>
                <div className="space-y-2 p-3">
                  <div className="row gap-1">
                    <b className="text-base text-primary">{rupiah(p.price)}</b>
                    <button
                      aria-label={`Tambah ${p.name}`}
                      className="rounded-lg bg-mint/30 p-1 text-primary"
                      onClick={() => change(p.image, 1)}
                    >
                      <Plus />
                    </button>
                  </div>
                  <p className="line text-xs">
                    <Star className="fill-amber-400 text-amber-400" />
                    4.9 · {p.sold} terjual
                  </p>
                  <p className="line text-xs text-ink">
                    <Store /> Jakarta Barat
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
        <div className="panel row font-bold">
          <span className="line">
            <ShieldCheck />
            Produk Original
          </span>
          <span className="line">
            <Truck />
            Pengiriman Terlacak
          </span>
          <Link className="line" href="/chat">
            <MessagesSquare />
            Layanan Pelanggan
          </Link>
        </div>
      </main>
    </>
  );
}
