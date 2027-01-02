"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import {
  CartAdd,
  Plus,
  Star,
  Store,
  Verified,
  CheckCircle2,
} from "@/components/icons";
import { rupiah } from "@/lib/catalog";
import { useShop, type Listing as Product } from "./shop";

export function FlashCard({ p, percent }: { p: Product; percent: number }) {
  return (
    <Link
      href={`/product/${p.image}`}
      className="sale-item relative w-40 shrink-0 rounded-2xl bg-white p-2 shadow-sm md:w-auto md:min-w-36 md:flex-1 md:rounded-xl md:p-3"
    >
      <div className="product-photo">
        <Image
          src={`/images/${p.photo}.webp`}
          width={340}
          height={340}
          alt=""
        />
        {p.sale > 0 && (
          <span className="mini absolute top-2 left-2 bg-destructive text-white md:bg-promo">
            -{p.sale}%
          </span>
        )}
      </div>
      <h3>{p.name}</h3>
      <div className="mt-1 flex flex-col">
        <b className="text-base leading-5 text-secondary md:text-promo">
          {rupiah(p.price)}
        </b>
        {!!p.sale && (
          <s className="-order-1 text-[11px] leading-4 text-subtle md:order-1">
            {rupiah(p.normal)}
          </s>
        )}
      </div>
      <progress
        aria-label="Terjual"
        className="mt-2 mb-1 block h-2 w-full"
        value={percent}
        max={100}
      />
      <p
        className={`text-[11px] leading-[14px] ${percent > 75 ? "font-semibold text-secondary" : "text-ink"}`}
      >
        Terjual {percent}% {percent > 75 && "(Segera Habis)"}
      </p>
    </Link>
  );
}

export function ProductCard({ p }: { p: Product }) {
  const { change, cart, stock } = useShop();
  const [added, setAdded] = useState(false);
  const max = stock[p.variants[0].id] ?? 99;
  const full = (cart[p.variants[0].id] || 0) >= max;
  const badge = p.label.startsWith("Diskon")
    ? "bg-promo text-white"
    : p.label.startsWith("Cashback")
      ? "bg-peach text-secondary"
      : "bg-mint text-primary";
  return (
    <article className="product">
      <Link href={`/product/${p.image}`}>
        <div className="product-photo">
          <Image
            src={`/images/${p.photo}.webp`}
            width={480}
            height={480}
            alt=""
          />
          <div className="absolute top-2 left-2 flex flex-col items-start gap-1">
            {p.store.official && (
              <span className="mini rounded-full bg-primary text-white">
                <Verified className="size-3" />
                Official<span className="md:hidden"> Store</span>
              </span>
            )}
            {p.label !== "Tersedia" && (
              <span
                className={`mini hidden md:flex ${p.label === "Bebas Ongkir" ? "bg-white/95 text-primary" : badge}`}
              >
                {p.label}
              </span>
            )}
          </div>
        </div>
        <h3>
          {p.name}
          {stock[p.variants[0].id] === 0 ? " · Habis" : ""}
        </h3>
        <div className="mt-1 flex flex-wrap items-center gap-2 md:mt-2">
          <b className="text-base leading-5 text-primary md:text-foreground">
            {rupiah(p.price)}
          </b>
          {p.label.startsWith("Diskon") && (
            <s className="text-[11px] text-subtle">{rupiah(p.normal)}</s>
          )}
        </div>
        {p.label !== "Tersedia" && (
          <span className={`mini mt-1 md:hidden ${badge}`}>{p.label}</span>
        )}
      </Link>
      <div className="mt-2 flex items-center justify-between md:mt-1 md:block">
        <div>
          <div className="meta">
            <Star className="text-promo" />
            <b className="text-foreground">{p.rating}</b> • {p.sold} terjual
          </div>
          <div className="meta mt-1">
            <Store className="md:hidden" />
            {p.store.city}
          </div>
        </div>
        <button
          className="product-add size-7 md:mt-4 md:h-8 md:w-full"
          disabled={full}
          aria-label={`Tambah ${p.name}`}
          onClick={() => {
            change(p.variants[0].id, 1);
            setAdded(true);
          }}
          onBlur={() => setAdded(false)}
        >
          {added ? (
            <CheckCircle2 className="size-4" />
          ) : (
            <>
              <CartAdd className="hidden size-4 md:inline-block" />
              <Plus className="size-4 md:hidden" />
            </>
          )}
          <span aria-live="polite" className="hidden md:inline">
            {full
              ? max
                ? "Batas stok"
                : "Habis"
              : added
                ? "Ditambahkan"
                : "+ Keranjang"}
          </span>
        </button>
      </div>
    </article>
  );
}
