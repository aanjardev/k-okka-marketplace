"use client";
import { Photo } from "@/components/photo";
import { useRouter } from "next/navigation";
import { useMarket } from "@/components/market";
import Image from "next/image";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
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
import { rupiah } from "@/lib/catalog";
import { useShop, type Listing } from "../../shop";
export default function Detail({ slug }: { slug: string }) {
  const { products } = useShop();
  const p = products.find((p) => p.id === slug);
  return p ? (
    <Item p={p} />
  ) : (
    <main className="desk">
      <Link href="/products">Produk tidak tersedia · Kembali ke katalog</Link>
    </main>
  );
}
function Item({ p }: { p: Listing }) {
  const router = useRouter();
  const { user } = useMarket();
  useEffect(() => {
    if (user?.id)
      void fetch("/api/market", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "view", id: p.id }),
      });
  }, [p.id, user?.id]);
  const [choice, pick] = useState(0);
  const v = p.variants[choice] ?? p.variants[0];
  const price = v.price;

  const [photo, setPhoto] = useState(p.photo);
  const [qty, setQty] = useState(1);
  const zoom = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState("");
  const { change, stock, cart, favorite, favorites, filter } = useShop();
  const [added, setAdded] = useState(false);
  const available = Math.min(99, stock[v.id] ?? 0);
  const canAdd = qty + (cart[v.id] || 0) <= available;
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
              {p.label}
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
            {[...new Set([p.photo, ...p.photos])]
              .map((photo) => ({ photo }))
              .map((q) => (
                <button
                  key={q.photo}
                  onClick={() => setPhoto(q.photo)}
                  className={
                    photo === q.photo ? "rounded-lg ring-2 ring-primary" : ""
                  }
                >
                  <Image
                    className="rounded-lg"
                    src={`/images/${q.photo}.webp`}
                    width={100}
                    height={100}
                    alt={q.photo}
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
              href={
                "/chat?" +
                new URLSearchParams({ store: p.storeId, product: p.id })
              }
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
            {p.rating} | {p.reviews.length} ulasan | {p.sold} terjual
          </a>
          <div className="panel bg-surface-low">
            <div className="row">
              <b className="text-[32px] leading-10 text-primary">
                {rupiah(price)}
              </b>
              <span className="text-secondary">Stok {stock[v.id]}</span>
            </div>
          </div>
          {v.wholesale && (
            <div>
              <h2 className="line mb-2 font-bold">
                <Tags />
                Harga Grosir
              </h2>
              {rupiah(v.wholesale)} per paket mulai 10 paket
            </div>
          )}
          <div className="line flex-wrap">
            {p.variants.map((variant, i) => (
              <button
                key={variant.id}
                className="chip"
                aria-pressed={choice === i}
                onClick={() => {
                  pick(i);
                  setQty(1);
                }}
              >
                {variant.name}
              </button>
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
            <b>
              Subtotal{" "}
              {rupiah(qty * (qty >= 10 && v.wholesale ? v.wholesale : price))}
            </b>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={
                "/chat?" +
                new URLSearchParams({ store: p.storeId, product: p.id })
              }
              className="outline-btn"
            >
              <MessageCircle />
              Chat
            </Link>
            <button
              className="outline-btn flex-1 border border-primary"
              disabled={!canAdd}
              onClick={async () => {
                setAdded((await change(v.id, qty)) !== false);
              }}
            >
              <ShoppingCart />
              {stock[v.id] === 0 ? "Stok habis" : "Tambah ke Keranjang"}
            </button>
            <button
              className="action flex-1"
              disabled={qty > available}
              onClick={() => {
                const target =
                  "/checkout?buy=" + encodeURIComponent(v.id) + "&qty=" + qty;
                if (!user) {
                  sessionStorage.setItem("next", target);
                  router.push("/login");
                  return;
                }
                router.push(target);
              }}
            >
              Beli langsung
            </button>
            <Link href="/cart" className="outline-btn flex-1">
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
        <p>{p.description}</p>
        <Link
          href={
            "/help/tickets?subject=" + encodeURIComponent("Produk · " + p.id)
          }
        >
          Laporkan produk
        </Link>
        <p>
          {p.weight} gram · {p.store.name}
        </p>
      </section>
      <section className="panel space-y-4" id="reviews">
        <h2 className="heading">Ulasan pembeli</h2>
        {!p.reviews.length && <p>Belum ada ulasan</p>}
        {p.reviews.map((r) => (
          <div key={r.id} className="border-t pt-3">
            <b className="text-promo">{"★".repeat(r.rating)}</b>
            <p>{r.text}</p>
            <Photo id={r.photo} />
            {r.reply && <p className="notice">{r.reply}</p>}
          </div>
        ))}
      </section>
    </main>
  );
}
