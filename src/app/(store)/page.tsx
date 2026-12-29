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
  PackageOpen,
  Sparkle,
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
    <span className="flex items-center gap-1 text-sm font-bold tabular-nums text-orange-600">
      {[
        Math.floor(seconds / 3600),
        Math.floor(seconds / 60) % 60,
        seconds % 60,
      ].map((n, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && ":"}
          <span className="rounded-md bg-orange-600 px-1 py-1 text-white sm:px-2">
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
const tones = [
  "bg-teal-50 text-teal-700",
  "bg-amber-50 text-amber-800",
  "bg-orange-50 text-orange-700",
  "bg-sky-50 text-sky-700",
  "bg-rose-50 text-rose-700",
  "bg-emerald-50 text-emerald-700",
  "bg-orange-50 text-orange-700",
  "bg-slate-100 text-slate-700",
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
          <nav className="rail h-14 items-center gap-6 text-xs font-semibold whitespace-nowrap md:h-11">
            <button
              className="line hidden font-bold text-primary md:flex"
              onClick={() => show("Kategori")}
            >
              <Menu />
              Semua Kategori
            </button>
            {categories.slice(0, 7).map((Icon, i) => (
              <button
                key={i}
                className={`line max-md:rounded-full max-md:bg-slate-50 max-md:px-3 max-md:py-2 ${i === 6 ? "text-orange-700" : "hover:text-primary"}`}
                onClick={() => filter(products[i]?.name || "")}
              >
                <Icon
                  className={`rounded-full ${tones[i]} ${i === 6 ? "" : "md:hidden"}`}
                />
                {names[i]}
              </button>
            ))}
            <a className="line hidden text-primary md:flex" href="#official">
              <ShieldCheck />
              Official Store
            </a>
          </nav>
          <div className="grid h-10 items-center border-t md:h-8">
            <Address />
          </div>
        </div>
      </section>
      <main className="wrap space-y-8 pt-4 md:pt-6">
        <section className="grid gap-6 lg:grid-cols-10">
          <div className="promo relative isolate flex min-h-72 flex-col justify-between overflow-hidden rounded-xl bg-linear-to-r from-[#005c55] via-[#0f766e] to-[#005c52] p-6 text-white shadow-sm md:min-h-[352px] md:p-8 lg:col-span-7">
            <div className="pack" aria-hidden="true">
              <Sparkle className="absolute -left-6 top-10 fill-amber-200 text-amber-200" />
              <Image
                src="/images/bolu.webp"
                width={480}
                height={595}
                alt=""
                className="rotate-[9deg] drop-shadow-2xl"
              />
              <Sparkle className="absolute -right-2 bottom-8 fill-white" />
            </div>
            <div key={slug} className="banner space-y-4">
              <div className="line flex-wrap text-xs font-bold">
                <span className="line rounded-full bg-orange-100 px-3 py-1 text-orange-900">
                  <Zap className="fill-orange-500 stroke-orange-700" />
                  PEKAN PROMO
                </span>
                <span className="hidden rounded-full bg-white/15 px-3 py-1 md:inline">
                  Cashback s/d Rp 100.000
                </span>
                <span className="line hidden md:flex">
                  <Truck /> Gratis Ongkir Min. 0
                </span>
              </div>
              <h1 className="max-w-lg text-2xl leading-tight font-extrabold md:text-4xl">
                {title}
              </h1>
              <p className="leading-relaxed text-teal-50 max-md:hidden">
                {desc}
              </p>
              <div className="line pt-2">
                <Link
                  className="action bg-white text-primary hover:bg-teal-50"
                  href={`/product/${slug}`}
                >
                  Belanja Sekarang <ArrowRight />
                </Link>
                <a
                  className="action hidden border border-white/60 bg-transparent md:flex"
                  href="#sale"
                >
                  Cek Flash Sale
                </a>
              </div>
            </div>
            <div className="row pt-4">
              <div className="line">
                {slides.map(([t], i) => (
                  <button
                    key={t}
                    aria-label={t}
                    aria-pressed={slide === i}
                    className={`relative h-2 rounded-full before:absolute before:-inset-2 ${i === slide ? "w-7 bg-white" : "w-2 bg-white/40"}`}
                    onClick={() => setSlide(i)}
                  />
                ))}
              </div>
              <div className="line">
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
            {[Ticket, PackageOpen].map((Icon, i) => (
              <div
                key={i}
                className={`flex flex-col justify-between rounded-xl bg-linear-to-bl via-white via-40% to-white p-4 shadow-sm ${i ? "from-teal-50" : "from-orange-50"}`}
              >
                <div className="row">
                  <div>
                    <b
                      className={`text-xs ${i ? "text-primary" : "text-orange-800"}`}
                    >
                      {i ? "PANDUAN PRAKTIS" : "FLASH COUPON"}
                    </b>
                    <h2 className="heading">
                      {i ? "Paket Grosir Bolu" : "Diskon 10% Ekstra"}
                    </h2>
                  </div>
                  <span
                    className={`rounded-full p-2.5 ${i ? "bg-teal-100 text-primary" : "bg-orange-100 text-orange-900"}`}
                  >
                    <Icon />
                  </span>
                </div>
                <p className="my-2 text-xs leading-relaxed text-slate-600">
                  {i
                    ? "Sepuluh bungkus bolu untuk acara dan hampers."
                    : "Khusus transaksi Official Store hari ini."}
                </p>
                <div className="row text-xs font-bold text-primary">
                  <span
                    className={
                      i
                        ? ""
                        : "rounded-md border border-dashed border-orange-300 bg-orange-50 px-2 py-1 tracking-wide text-orange-900"
                    }
                  >
                    {i ? "Mulai Rp 200.000" : "KODE: HEMAT10"}
                  </span>
                  {i ? (
                    <Link className="line" href="/product/promo">
                      Pelajari <ArrowRight />
                    </Link>
                  ) : (
                    <button
                      onClick={() => setCoupon(true)}
                      className="rounded-md bg-primary px-3 py-2 text-white"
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
          <div className="grid grid-cols-8 gap-3">
            {categories.map((Icon, i) => (
              <button
                className="group relative grid h-[120px] place-content-center justify-items-center gap-3 rounded-xl bg-white px-1 text-xs font-bold shadow-sm hover:shadow-md"
                key={i}
                onClick={() => filter(products[i]?.name || "")}
              >
                <span
                  className={`rounded-full p-3 motion-safe:transition-transform group-hover:-translate-y-1 ${tones[i]}`}
                >
                  <Icon className="size-6! fill-current/15" />
                </span>
                {names[i]}
              </button>
            ))}
          </div>
        </section>
        <section
          id="sale"
          className="rounded-xl bg-linear-to-br from-white to-[#f1f3fc] p-4 shadow-md md:p-6"
        >
          <div className="row mb-4">
            <h2 className="line heading text-orange-700">
              <Flame className="fill-orange-400 stroke-orange-700" /> FLASH SALE{" "}
              <span className="hidden text-xs text-slate-600 md:inline">
                Berakhir dalam:
              </span>
              <Timer />
            </h2>
            <button
              className="line hidden text-xs font-bold text-primary md:flex"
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
                className="sale-item relative w-40 shrink-0 overflow-hidden rounded-xl bg-white shadow-xs md:w-auto md:flex-1"
              >
                <Image
                  src={`/images/${p.image}.webp`}
                  width={340}
                  height={340}
                  alt={p.name}
                  className="w-full"
                />
                <span className="absolute top-2 left-2 rounded-md bg-orange-700 px-2 py-1 shadow-sm text-xs font-bold text-white">
                  -20%
                </span>
                <div className="p-3">
                  <h3 className="min-h-10 font-semibold">{p.name}</h3>
                  <b className="block text-base text-orange-700">
                    {rupiah(p.price)}
                  </b>
                  <s className="text-xs text-slate-500">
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
                  <h3 className="min-h-14 p-3 pb-0 font-bold">{p.name}</h3>
                </Link>
                <div className="space-y-2 p-3">
                  <div className="row gap-1">
                    <b className="text-primary">{rupiah(p.price)}</b>
                    <button
                      aria-label={`Tambah ${p.name}`}
                      className="rounded-lg bg-teal-50 p-1 text-primary"
                      onClick={() => change(p.image, 1)}
                    >
                      <Plus />
                    </button>
                  </div>
                  <p className="line text-xs">
                    <Star className="fill-amber-400 text-amber-400" />
                    4.9 · {p.sold} terjual
                  </p>
                  <p className="line text-xs text-slate-600">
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
