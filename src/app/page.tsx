"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Bell,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Minus,
  Plus,
  Search,
  ShoppingCart,
  Star,
  X,
  Zap,
  Tag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { products, rupiah } from "@/lib/catalog";

const slides = [
  [
    "sarapan",
    "Bolu Pisang",
    "Cokelat",
    "Bolu lembut dengan taburan cokelat di setiap gigitan.",
  ],
  [
    "piknik",
    "Paket",
    "Keluarga",
    "Bawa lima bungkus bolu untuk piknik bersama.",
  ],
  ["cokelat", "Paket", "Duo", "Dua bungkus bolu untuk teman minum kopi."],
];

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

export default function Home() {
  const [slide, setSlide] = useState(0);
  const [photo, title, accent, caption] = slides[slide];
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("Populer");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [panel, setPanel] = useState("Keranjang");
  const dialog = useRef<HTMLDialogElement>(null);
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const visible = products.filter((p) =>
    p.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  if (sort === "Termurah") visible.sort((a, b) => a.price - b.price);
  if (sort === "Termahal") visible.sort((a, b) => b.price - a.price);

  function show(name: string) {
    setPanel(name);
    dialog.current?.showModal();
  }
  function change(key: string, delta: number) {
    setCart((prev) => ({
      ...prev,
      [key]: Math.max(0, (prev[key] || 0) + delta),
    }));
  }
  function catalog(value: string) {
    setQuery(value);
    document.getElementById("produk")?.scrollIntoView();
  }
  return (
    <>
      <header className="sticky top-0 z-10 border-b bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-5 px-5 py-3 md:gap-8">
          <Image
            src="/images/brand.webp"
            width={140}
            height={60}
            alt="K-OkkA"
            className="mr-auto w-28 md:w-36"
          />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              catalog(query);
            }}
            className="order-last flex w-full items-center rounded-xl border bg-slate-50 p-1 focus-within:border-teal-700 md:order-none md:flex-1"
          >
            <input
              type="search"
              aria-label="Cari produk"
              placeholder="Cari bolu pisang, paket hemat..."
              className="min-w-0 flex-1 px-3 text-sm outline-none"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <Button aria-label="Cari" size="lg">
              <Search />
            </Button>
          </form>
          <button aria-label="Notifikasi" onClick={() => show("Notifikasi")}>
            <Bell size={21} />
          </button>
          <button
            className="relative"
            aria-label={`Keranjang, ${count} barang`}
            onClick={() => show("Keranjang")}
          >
            <ShoppingCart size={22} />
            <span
              aria-live="polite"
              className="absolute -right-2 -top-2 rounded-full bg-orange-600 px-1.5 text-xs font-bold text-white"
            >
              {count}
            </span>
          </button>
          <Link
            href="/admin"
            className="flex items-center gap-2 border-l pl-5 text-sm font-bold text-primary"
          >
            <LayoutDashboard size={18} />
            Admin
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-5 pb-16">
        <nav
          aria-label="Kategori"
          className="flex gap-6 overflow-auto [scrollbar-width:none] py-5 text-sm font-semibold whitespace-nowrap text-slate-600"
        >
          {[
            "Semua Produk",
            "Bolu Pisang",
            "Paket Hemat",
            "Paket Keluarga",
            "Grosir",
          ].map((name, i) => (
            <button
              key={name}
              onClick={() => catalog(i ? name : "")}
              className={
                query === (i ? name : "")
                  ? "text-primary font-extrabold"
                  : "hover:text-primary"
              }
            >
              {name}
            </button>
          ))}
        </nav>
        {!query && (
          <section className="relative isolate overflow-hidden rounded-3xl bg-[#fff1dc]">
            <Image
              key={photo}
              src={`/images/${photo}.webp`}
              alt=""
              preload
              width={1024}
              height={1024}
              className="banner absolute right-0 -z-20 h-full w-[62%] object-cover object-[50%_45%] max-md:w-full max-md:translate-x-[20%]"
            />
            <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#fff1dc] from-30% via-[#fff1dc]/95 via-40% to-transparent to-67% max-md:from-20% max-md:via-48% max-md:to-95%" />
            <div className="px-6 pt-9 pb-16 md:px-16 md:pt-12">
              <p className="flex items-center gap-2 text-xs font-extrabold tracking-widest text-orange-800">
                <Tag size={16} /> PROMO SPESIAL
              </p>
              <h1 className="mt-4 text-4xl leading-[1.07] font-extrabold tracking-tight text-teal-950 md:text-6xl">
                {title}
                <br />
                <span className="text-orange-600">{accent}</span>
              </h1>
              <p className="my-5 max-w-[60%] text-sm leading-relaxed font-medium md:max-w-sm md:text-base">
                {caption}
              </p>
              <Button
                size="lg"
                className="h-11 px-5 font-bold"
                onClick={() => catalog(["", "Keluarga", "Duo"][slide])}
              >
                Belanja Sekarang <ArrowRight />
              </Button>
            </div>
            <div className="absolute bottom-6 left-6 flex gap-2 md:left-16">
              {slides.map(([key], i) => (
                <button
                  key={key}
                  aria-label={`Promo ${i + 1}`}
                  aria-pressed={i === slide}
                  className={`h-2 rounded-full ${i === slide ? "w-7 bg-primary" : "w-2 bg-teal-900/25"}`}
                  onClick={() => setSlide(i)}
                />
              ))}
            </div>
            <div className="absolute right-5 bottom-5 flex gap-2">
              {[ChevronLeft, ChevronRight].map((Icon, i) => (
                <button
                  key={i}
                  aria-label={i ? "Berikutnya" : "Sebelumnya"}
                  className="rounded-full bg-white/95 p-2 shadow hover:bg-teal-50"
                  onClick={() => setSlide((slide + (i ? 1 : 2)) % 3)}
                >
                  <Icon size={18} />
                </button>
              ))}
            </div>
          </section>
        )}
        <section id="produk">
          <div className="my-6 flex flex-wrap items-center gap-2 sm:gap-3">
            <h2 className="flex items-center gap-1 text-base font-extrabold md:text-2xl">
              {query ? (
                "Hasil pencarian"
              ) : (
                <>
                  <Zap className="fill-orange-500 text-orange-500" />
                  Flash Sale
                </>
              )}
            </h2>
            {!query && (
              <>
                <span className="hidden text-sm text-slate-500 sm:inline">
                  Berakhir dalam
                </span>
                <Timer />
              </>
            )}
            <select
              aria-label="Urutkan produk"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="ml-auto rounded-lg border bg-white p-2 text-sm font-semibold"
            >
              <option>Populer</option>
              <option>Termurah</option>
              <option>Termahal</option>
            </select>
          </div>
          {!visible.length && (
            <p>
              Produk tidak ditemukan.{" "}
              <button
                className="text-primary underline"
                onClick={() => catalog("")}
              >
                Lihat semua produk
              </button>
            </p>
          )}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {visible.map((p) => (
              <article
                key={p.image}
                className="relative overflow-hidden rounded-2xl border bg-white shadow-xs transition-shadow hover:shadow-md"
              >
                <Image
                  src={`/images/${p.image}.webp`}
                  alt={p.name}
                  width={480}
                  height={480}
                  className="w-full"
                />
                <span className="absolute top-3 left-3 rounded-lg bg-orange-600 px-2 py-1 text-xs font-bold text-white">
                  -20%
                </span>
                <div className="p-3 md:p-5">
                  <h3 className="min-h-10 text-sm font-semibold">{p.name}</h3>
                  <s className="text-xs text-slate-500">
                    {rupiah(p.price * 1.25)}
                  </s>
                  <div className="flex items-center justify-between font-extrabold text-primary md:text-xl">
                    {rupiah(p.price)}
                    <Button
                      size="icon"
                      aria-label={`Tambah ${p.name}`}
                      onClick={() => change(p.image, 1)}
                    >
                      <Plus />
                    </Button>
                  </div>
                  <p className="mt-3 flex items-center gap-1 text-xs text-slate-600">
                    <Star size={14} className="fill-amber-400 text-amber-400" />
                    4.9 · {p.sold} terjual
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
      <dialog
        ref={dialog}
        aria-label={panel}
        className="m-auto w-full max-w-md rounded-2xl p-6 backdrop:bg-black/40"
      >
        <div className="mb-5 flex justify-between text-xl font-bold">
          {panel}
          <button aria-label="Tutup" onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        {panel === "Notifikasi" ? (
          "Belum ada notifikasi."
        ) : !count ? (
          "Keranjang masih kosong."
        ) : (
          <>
            {products
              .filter((p) => cart[p.image])
              .map((p) => (
                <div
                  key={p.image}
                  className="flex items-center gap-3 border-b py-3 text-sm"
                >
                  <span className="mr-auto">{p.name}</span>
                  <button
                    aria-label={`Kurangi ${p.name}`}
                    onClick={() => change(p.image, -1)}
                  >
                    <Minus size={16} />
                  </button>
                  {cart[p.image]}
                  <button
                    aria-label={`Tambah ${p.name}`}
                    onClick={() => change(p.image, 1)}
                  >
                    <Plus size={16} />
                  </button>
                </div>
              ))}
            <p className="mt-5 font-bold">
              Subtotal{" "}
              {rupiah(
                products.reduce(
                  (sum, p) => sum + p.price * (cart[p.image] || 0),
                  0,
                ),
              )}
            </p>
          </>
        )}
      </dialog>
    </>
  );
}
