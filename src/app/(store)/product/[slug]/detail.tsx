"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, useRef } from "react";
import {
  Star,
  Zoom,
  Heart,
  HeartFilled,
  Share,
  X,
  Store,
  Tags,
  ShoppingCart,
  Truck,
  ShieldCheck,
  MessageCircle,
} from "@/components/icons";
import { products, rupiah } from "@/lib/catalog";
import { useShop } from "../../shop";
export default function Detail({ p }: { p: (typeof products)[number] }) {
  const [photo, setPhoto] = useState(p.photo);
  const [qty, setQty] = useState(1);
  const zoom = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState("");
  const { setChatProduct, change, stock, cart, favorite, favorites, filter } =
    useShop();
  const [added, setAdded] = useState(false);
  const available = (stock[p.image] ?? 99) - (cart[p.image] || 0);
  return (
    <main className="wrap space-y-6 py-6">
      <div className="row muted">
        <div>
          <Link href="/">Beranda</Link> / Bolu Pisang / {p.name}
        </div>
        <div className="line">
          <button
            className="chip"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(location.href);
                setCopied("Tersalin");
              } catch {
                setCopied("Salin URL browser");
              }
            }}
          >
            <Share className="size-4" />
            {copied || "Bagikan"}
          </button>
          <button
            className="chip"
            aria-pressed={favorites.includes(p.image)}
            onClick={() => favorite(p.image)}
          >
            {favorites.includes(p.image) ? <HeartFilled /> : <Heart />}Favorit
          </button>
        </div>
      </div>
      <section className="panel grid gap-8 md:grid-cols-[40%_1fr]">
        <div className="min-w-0">
          <button
            className="relative w-full"
            aria-label="Perbesar foto"
            onClick={() => zoom.current?.showModal()}
          >
            <span className="mini absolute top-3 left-3 bg-secondary text-white">
              HEMAT 20%
            </span>
            <Zoom className="absolute right-4 bottom-4 size-10 rounded-full bg-white p-2" />
            <Image
              src={`/images/${photo}.webp`}
              width={720}
              height={720}
              alt={p.name}
              className="w-full rounded-xl"
            />
          </button>
          <dialog className="w-[min(90vw,720px)]" ref={zoom}>
            <button
              className="absolute right-5 top-5 rounded-full bg-white p-2"
              aria-label="Tutup"
              onClick={() => zoom.current?.close()}
            >
              <X />
            </button>
            <Image
              src={`/images/${photo}.webp`}
              width={900}
              height={900}
              alt={p.name}
            />
          </dialog>
          <div className="mt-3 grid grid-cols-6 gap-2">
            {products.slice(0, 6).map((q) => (
              <button
                key={q.image}
                onClick={() => setPhoto(q.image)}
                className={
                  photo === q.image ? "rounded-lg ring-2 ring-primary" : ""
                }
              >
                <Image
                  className="rounded-lg"
                  src={`/images/${q.image}.webp`}
                  width={100}
                  height={100}
                  alt={q.image}
                />
              </button>
            ))}
          </div>
          <div className="row mt-5 rounded-xl bg-surface-low p-4">
            <button
              onClick={() => filter(p.store.name)}
              className="line font-bold"
            >
              <Store />
              {p.store.name}
            </button>
            <Link
              href="/chat"
              onClick={() => setChatProduct(p.image)}
              className="outline-btn bg-white"
            >
              Chat Penjual
            </Link>
          </div>
        </div>
        <div className="space-y-5">
          <b className="line text-primary">
            <span className="mini bg-primary text-white">
              <ShieldCheck className="size-4" />
              {p.store.official ? "OFFICIAL STORE" : "MITRA"}
            </span>
            <span className="mini bg-surface-low">
              SKU · KO-{p.image.toUpperCase()}
            </span>
          </b>
          <h1 className="text-[26px] leading-[34px] tracking-[-0.02em] font-bold md:text-[32px] md:leading-10">
            {p.name}
          </h1>
          <a href="#reviews" className="line">
            <Star className="size-4 text-promo" />
            4.9 | 2 ulasan | {p.sold} terjual
          </a>
          <div className="panel bg-surface-low">
            <div className="row">
              <b className="text-[32px] leading-10 text-primary">
                {rupiah(p.price)}
              </b>
              <span className="text-secondary">
                -20% <s>{rupiah(p.price * 1.25)}</s>
              </span>
            </div>
            <p className="mt-3">
              Harga grosir mulai 10 bungkus ·{" "}
              <Link href="/product/promo" className="font-bold text-primary">
                Lihat paket
              </Link>
            </p>
          </div>
          <div>
            <h2 className="line mb-2 font-bold">
              <Tags className="text-secondary" />
              Harga Grosir
            </h2>
            <div className="grid grid-cols-3 gap-2">
              {products
                .filter((q) => [5, 10, 20].includes(q.units))
                .map((q) => (
                  <Link
                    key={q.image}
                    className="grid rounded-lg bg-surface-mid p-3 text-xs"
                    href={`/product/${q.image}`}
                  >
                    {q.units} bungkus
                    <b className="mt-1 text-primary">
                      {rupiah(q.price / q.units)}
                    </b>
                    per bungkus
                  </Link>
                ))}
            </div>
          </div>
          <b>Pilihan paket</b>
          <div className="mt-3 flex flex-wrap gap-2">
            {products.map((q) => (
              <Link
                href={`/product/${q.image}`}
                key={q.image}
                className={`rounded-lg border px-3 py-2 ${p.image === q.image ? "border-brand bg-white text-primary ring-1 ring-brand" : "border-transparent bg-surface-mid"}`}
              >
                {q.units} bungkus
              </Link>
            ))}
          </div>
          <div className="line">
            <Truck /> Dikirim dari {p.store.city}
          </div>
          <div className="row">
            <div className="line">
              <button
                className="outline-btn"
                disabled={qty === 1}
                onClick={() => setQty(qty - 1)}
              >
                −
              </button>
              {qty}
              <button
                className="outline-btn"
                disabled={qty >= available}
                onClick={() => setQty(qty + 1)}
              >
                +
              </button>
            </div>
            <b>Subtotal {rupiah(qty * p.price)}</b>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/chat"
              onClick={() => setChatProduct(p.image)}
              className="outline-btn"
            >
              <MessageCircle />
              Chat
            </Link>
            <button
              className="outline-btn flex-1 border border-primary"
              disabled={qty > available}
              onClick={() => {
                change(p.image, qty);
                setAdded(true);
              }}
            >
              <ShoppingCart />
              {stock[p.image] === 0 ? "Stok habis" : "Tambah ke Keranjang"}
            </button>
            <Link href="/cart" className="action flex-1">
              Lihat Keranjang
            </Link>
          </div>
          <p role="status">
            {qty > available
              ? "Stok tidak mencukupi."
              : added
                ? "Produk ditambahkan ke keranjang."
                : ""}
          </p>
        </div>
      </section>
      <section className="panel space-y-4">
        <h2 className="heading">Deskripsi Produk</h2>
        <p>
          Bolu pisang lembut dengan taburan cokelat. Nikmati bersama teh atau
          kopi, untuk sarapan maupun camilan sore.
        </p>
        <Image
          src="/images/piknik.webp"
          alt="Bolu pisang untuk piknik"
          width={800}
          height={800}
          className="h-64 w-full rounded-xl object-cover"
        />
      </section>
      {[
        [
          "Spesifikasi Detail Produk",
          "Rasa pisang dan cokelat · Kemasan individual · Kategori kue dan bolu",
        ],
        ["Metode Pengiriman & Ekspedisi", "Reguler 2–3 hari · Ekspres 1 hari"],
        ["Ulasan & Penilaian Pembeli", "★ 4.9 / 5"],
      ].map(([h, t], i) => (
        <section
          key={h}
          id={i === 2 ? "reviews" : undefined}
          className="panel space-y-4"
        >
          <h2 className="heading">{h}</h2>
          {i === 0 ? (
            <dl className="grid grid-cols-2 gap-3 rounded-xl bg-surface-low p-4">
              <dt>Produk</dt>
              <dd>{p.name}</dd>
              <dt>Isi paket</dt>
              <dd>{p.units} bungkus</dd>
              <dt>Rasa</dt>
              <dd>Pisang cokelat</dd>
              <dt>Penjual</dt>
              <dd>{p.store.name}</dd>
            </dl>
          ) : i === 1 ? (
            <div className="row rounded-xl bg-surface-low p-4">
              <Truck />
              {t}
              <Link
                href="/chat"
                onClick={() => setChatProduct(p.image)}
                className="text-primary"
              >
                Tanya penjual
              </Link>
            </div>
          ) : (
            <div className="rounded-xl bg-surface-low p-5 text-2xl font-bold text-primary">
              {t}
            </div>
          )}
          {i === 2 &&
            [
              "Tekstur lembut, pas untuk sarapan.",
              "Anak-anak suka taburan cokelatnya.",
            ].map((r, n) => (
              <div key={r} className="space-y-2 border-t pt-4">
                <b>{n ? "Dewi" : "Rina"} · ★★★★★</b>
                <p>{r}</p>
                <Image
                  width={100}
                  height={100}
                  alt="Foto ulasan"
                  src={n ? "/images/sarapan.webp" : "/images/cokelat.webp"}
                  className="rounded-lg"
                />
              </div>
            ))}
        </section>
      ))}
    </main>
  );
}
