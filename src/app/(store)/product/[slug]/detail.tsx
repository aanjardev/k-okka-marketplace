"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  Star,
  ShoppingCart,
  Truck,
  ShieldCheck,
  MessageCircle,
} from "lucide-react";
import { products, rupiah } from "@/lib/catalog";
import { useShop } from "../../shop";
export default function Detail({ p }: { p: (typeof products)[number] }) {
  const [photo, setPhoto] = useState(p.image);
  const [qty, setQty] = useState(1);
  const { change, cart } = useShop();
  const [added, setAdded] = useState(false);
  const available = 99 - (cart[p.image] || 0);
  return (
    <main className="wrap space-y-6 py-6">
      <div className="muted">
        <Link href="/">Beranda</Link> / Bolu Pisang / {p.name}
      </div>
      <section className="panel grid gap-8 md:grid-cols-[40%_1fr]">
        <div>
          <Image
            src={`/images/${photo}.webp`}
            width={720}
            height={720}
            alt={p.name}
            className="w-full rounded-xl"
          />
          <div className="mt-3 grid grid-cols-6 gap-2">
            {products.map((q) => (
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
        </div>
        <div className="space-y-5">
          <b className="line text-primary">
            <ShieldCheck /> Official Store · K-OkkA
          </b>
          <h1 className="text-[26px] leading-[34px] tracking-[-0.02em] font-bold md:text-[32px] md:leading-10">
            {p.name}
          </h1>
          <a href="#reviews" className="line">
            <Star className="fill-amber-400 text-amber-400" />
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
          <b>Pilihan paket</b>
          <div className="mt-3 flex flex-wrap gap-2">
            {products.map((q, i) => (
              <Link
                href={`/product/${q.image}`}
                key={q.image}
                className={`rounded-lg border px-3 py-2 ${p.image === q.image ? "border-brand bg-white text-primary" : ""}`}
              >
                {[1, 2, 3, 5, 4, 10][i]} bungkus
              </Link>
            ))}
          </div>
          <div className="line">
            <Truck /> Dikirim dari Jakarta Barat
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
            <Link href="/chat" className="outline-btn">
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
              Tambah ke Keranjang
            </button>
            <Link href="/cart" className="action flex-1">
              Lihat Keranjang
            </Link>
          </div>
          <p role="status">
            {qty > available
              ? "Batas keranjang 99 per produk."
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
          <p>{t}</p>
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
