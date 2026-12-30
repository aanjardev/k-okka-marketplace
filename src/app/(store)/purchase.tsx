"use client";
import { useHistory } from "./history";
import { useDemo } from "@/lib/demo";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Heart,
  HeartFilled,
  MessageCircle,
  Ticket,
  Lock,
  Truck,
  MapPin,
  Wallet,
  Trash2,
  ShieldCheck,
} from "@/components/icons";
import { ProductCard } from "./product-card";
import { products, rupiah, merchants } from "@/lib/catalog";
import { useShop, type Order } from "./shop";

export function Summary({ order }: { order: Order }) {
  const subtotal = products.reduce(
    (sum, p) => sum + (order.items[p.image] || 0) * p.price,
    0,
  );
  return (
    <div className="space-y-4">
      <div className="row">
        Subtotal produk <b>{rupiah(subtotal * 1.25)}</b>
      </div>
      <div className="row text-secondary">
        Diskon langsung <b>−{rupiah(subtotal * 0.25)}</b>
      </div>
      <div className="row">
        Ongkos kirim <b>{rupiah(order.fee)}</b>
      </div>
      <div className="row text-primary">
        Diskon voucher <b>−{rupiah(order.discount)}</b>
      </div>
      <div className="row rounded-xl bg-surface-low p-4 text-lg font-bold text-primary">
        Total{" "}
        <strong className="text-primary">
          {rupiah(subtotal + order.fee - order.discount)}
        </strong>
      </div>
    </div>
  );
}
export default function Purchase({ checkout = false }: { checkout?: boolean }) {
  const {
    setChatProduct,
    favorites,
    favorite,
    setFavorites,
    selected,
    setSelected,
    cart,
    change,
    coupon,
    setCoupon,
    show,
    address,
    stock,
    signed,
    profile,

    setCart,
  } = useShop();
  const [notes, setNotes] = useDemo<Record<string, string>>("notes", {});
  const methods = [
    ["Instant / QRIS", "QRIS"],
    ["Virtual Account Bank", "BCA Virtual Account", "Mandiri Virtual Account"],
    ["E-Wallet", "GoPay", "OVO"],
    ["Saldo Toko", "Saldo Toko"],
    ["COD", "Bayar di Tempat"],
  ];
  const [method, setMethod] = useDemo("method", 0);
  const [shipping, setShipping] = useDemo("delivery", "Reguler");
  const [payment, setPayment] = useDemo("methodName", "QRIS");
  const [error, setError] = useState("");
  const [excluded, setExcluded] = useState<string[]>([]);
  const [, setNext] = useDemo("continue", "/account");
  const { place } = useHistory();
  const router = useRouter();
  const lines = products.filter(
    (p) => cart[p.image] && (!checkout || selected.includes(p.image)),
  );
  const items = Object.fromEntries(
    lines
      .filter((p) => !excluded.includes(p.image))
      .map((p) => [p.image, cart[p.image]]),
  );
  const subtotal = lines.reduce(
    (sum, p) => sum + (items[p.image] || 0) * p.price,
    0,
  );
  const order = {
    items,
    notes,
    fee: subtotal && shipping === "Reguler" ? 12000 : subtotal ? 24000 : 0,
    shipping,
    address,
    payment,
    discount: coupon ? subtotal / 10 : 0,
  };
  const invalid = lines.some((p) => items[p.image] > (stock[p.image] ?? 99));
  function proceed() {
    if (!checkout) {
      setSelected(Object.keys(items));
      router.push("/checkout");
      return;
    }
    if (!signed) {
      setNext("/checkout");
      router.push("/login");
      return;
    }
    const id = place(order, profile.name);
    setNotes({});
    setCart(
      Object.fromEntries(
        Object.entries(cart).filter(([id]) => !selected.includes(id)),
      ),
    );
    setCoupon(false);
    router.push(
      (payment === "Bayar di Tempat" ? "/orders/" : "/payment/") + id,
    );
  }
  return (
    <main className="wrap py-6">
      <Link className="text-primary" href={checkout ? "/cart" : "/"}>
        ← Kembali ke {checkout ? "Keranjang" : "Beranda"}
      </Link>
      <h1 className="mt-4 text-[26px] leading-[34px] tracking-[-0.02em] font-bold md:text-[32px] md:leading-10">
        {checkout ? "Pengiriman dan Pembayaran" : "Keranjang Belanja"}
      </h1>
      {!lines.length ? (
        <div className="panel mt-6">
          Belum ada produk.{" "}
          <Link href="/" className="text-primary">
            Mulai belanja
          </Link>
        </div>
      ) : (
        <div className="steps">
          <div className="min-w-0 space-y-5">
            {checkout ? (
              <section className="panel space-y-4">
                <h2 className="line heading">
                  <MapPin />
                  Alamat Pengiriman
                </h2>
                <b>
                  {profile.name} · {profile.phone}
                </b>
                <p className="mt-2">{address}</p>
                <button
                  className="outline-btn"
                  onClick={() => show("Alamat pengiriman")}
                >
                  Pilih Alamat Lain
                </button>
              </section>
            ) : (
              <div className="panel row">
                <label className="line">
                  <input
                    type="checkbox"
                    checked={lines.every((p) => items[p.image])}
                    onChange={(e) =>
                      setExcluded(
                        e.target.checked ? [] : lines.map((p) => p.image),
                      )
                    }
                  />
                  Pilih Semua ({lines.length} barang)
                </label>
                <div className="line flex-wrap text-xs">
                  <button
                    className="line text-destructive"
                    disabled={!subtotal || invalid}
                    onClick={() =>
                      setCart(
                        Object.fromEntries(
                          Object.entries(cart).filter(([k]) => !items[k]),
                        ),
                      )
                    }
                  >
                    <Trash2 /> Hapus pilihan
                  </button>
                  <button
                    className="line text-primary"
                    disabled={!subtotal || invalid}
                    onClick={() => {
                      setFavorites([
                        ...new Set([...favorites, ...Object.keys(items)]),
                      ]);
                      setCart(
                        Object.fromEntries(
                          Object.entries(cart).filter(([k]) => !items[k]),
                        ),
                      );
                      show("Wishlist");
                    }}
                  >
                    <Heart /> Pindahkan ke Wishlist
                  </button>
                </div>
              </div>
            )}
            {merchants.map((merchant, index) => {
              const group = lines.filter((p) => p.merchant === index);
              if (!group.length) return null;
              return (
                <section
                  key={merchant.name}
                  className="panel overflow-hidden space-y-4"
                >
                  <div className="row -mx-4 -mt-4 bg-surface-low p-4 md:-mx-6 md:-mt-6 md:px-6">
                    <div>
                      <h2 className="line flex-wrap font-bold">
                        <ShieldCheck className="text-primary" />
                        {merchant.name}
                        {merchant.official && (
                          <span className="mini bg-primary text-white">
                            Official Store
                          </span>
                        )}
                      </h2>
                      <p className="muted mt-1">
                        {merchant.city} · {group.length} produk
                      </p>
                    </div>
                    <Link
                      className="chip bg-white text-primary"
                      href="/chat"
                      onClick={() => setChatProduct(group[0].image)}
                    >
                      <MessageCircle />
                      Chat Penjual
                    </Link>
                  </div>
                  {group.map((p) => (
                    <div
                      key={p.image}
                      className="flex items-start gap-3 border-t py-5"
                    >
                      {!checkout && (
                        <input
                          aria-label={p.name}
                          type="checkbox"
                          checked={!!items[p.image]}
                          onChange={(e) =>
                            setExcluded(
                              e.target.checked
                                ? excluded.filter((id) => id !== p.image)
                                : [...excluded, p.image],
                            )
                          }
                        />
                      )}
                      <Image
                        width={112}
                        height={112}
                        src={`/images/${p.photo}.webp`}
                        alt={p.name}
                        className="w-16 rounded-lg md:w-28"
                      />
                      <div className="min-w-0 flex-1 space-y-3">
                        <Link
                          className="font-bold"
                          href={`/product/${p.image}`}
                        >
                          {p.name}
                        </Link>
                        <p className="muted">
                          Pisang cokelat · {cart[p.image]} paket
                        </p>
                        <div className="row">
                          <b className="text-base text-primary">
                            {rupiah(cart[p.image] * p.price)}
                          </b>
                          {!checkout && (
                            <div className="line">
                              <button
                                aria-label="Favorit"
                                className="text-primary"
                                aria-pressed={favorites.includes(p.image)}
                                onClick={() => favorite(p.image)}
                              >
                                {favorites.includes(p.image) ? (
                                  <HeartFilled />
                                ) : (
                                  <Heart />
                                )}
                              </button>
                              <button
                                aria-label="Hapus"
                                onClick={() => {
                                  if (confirm("Hapus produk dari keranjang?"))
                                    change(p.image, -99);
                                }}
                              >
                                <Trash2 />
                              </button>
                              <button
                                className="field"
                                disabled={cart[p.image] === 1}
                                onClick={() => change(p.image, -1)}
                              >
                                −
                              </button>
                              {cart[p.image]}
                              <button
                                className="field"
                                disabled={
                                  cart[p.image] >= (stock[p.image] ?? 99)
                                }
                                onClick={() => change(p.image, 1)}
                              >
                                +
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  <button
                    className="row w-full rounded-lg bg-mint/25 p-3 text-xs font-semibold text-primary"
                    onClick={() => setCoupon(!coupon)}
                  >
                    <span className="line">
                      <Ticket />
                      Voucher HEMAT10 · Diskon 10%
                    </span>
                    {coupon ? "Lepas voucher" : "Gunakan voucher"}
                  </button>
                  {checkout && (
                    <label className="grid gap-2 rounded-lg bg-surface-low p-3 text-xs font-bold">
                      Catatan untuk penjual
                      <input
                        maxLength={180}
                        className="field bg-white font-normal"
                        value={notes[merchant.name] || ""}
                        onChange={(e) =>
                          setNotes({
                            ...notes,
                            [merchant.name]: e.target.value,
                          })
                        }
                        placeholder="Tuliskan catatan (opsional)"
                      />
                    </label>
                  )}
                </section>
              );
            })}
            {checkout ? (
              <>
                <section className="panel space-y-4">
                  <h2 className="line heading">
                    <Truck />
                    Pengiriman
                  </h2>
                  <p className="muted">Satu tarif demo untuk semua paket</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {["Reguler", "Ekspres"].map((m, i) => (
                      <label
                        key={m}
                        className="field line cursor-pointer has-checked:border-primary has-checked:bg-white"
                      >
                        <input
                          type="radio"
                          name="shipping"
                          checked={m === shipping}
                          onChange={() => setShipping(m)}
                        />
                        <span>
                          {m}
                          <small className="block">
                            {i ? "1 hari" : "2–3 hari"}
                          </small>
                        </span>
                        <b className="ml-auto text-primary">
                          {rupiah(i ? 24000 : 12000)}
                        </b>
                      </label>
                    ))}
                  </div>
                </section>
                <section className="panel space-y-4">
                  <h2 className="line heading">
                    <Wallet />
                    Metode Pembayaran
                  </h2>
                  <div className="rail max-w-full gap-2">
                    {methods.map(([name, first], i) => (
                      <button
                        className="chip"
                        key={name}
                        aria-pressed={method === i}
                        onClick={() => {
                          setMethod(i);
                          setPayment(first);
                        }}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                  {methods[method].slice(1).map((m) => (
                    <label
                      key={m}
                      className="line field cursor-pointer has-checked:border-primary"
                    >
                      <input
                        type="radio"
                        name="payment"
                        checked={payment === m}
                        onChange={() => setPayment(m)}
                      />
                      {m}
                    </label>
                  ))}
                  <p className="muted">
                    Pilihan hanya untuk simulasi. Tidak ada dana yang ditagih.
                  </p>
                </section>
              </>
            ) : (
              <section className="space-y-3">
                <h2 className="heading">Sering Dibeli Bersama</h2>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                  {products
                    .filter((p) => !cart[p.image])
                    .slice(0, 3)
                    .map((p) => (
                      <ProductCard key={p.image} p={p} />
                    ))}
                </div>
              </section>
            )}
          </div>
          <aside className="panel h-fit space-y-5 lg:sticky lg:top-24">
            <h2 className="heading">
              {checkout ? "Ringkasan Pembayaran" : "Ringkasan Belanja"}
            </h2>
            {coupon ? (
              <button onClick={() => setCoupon(false)} className="text-primary">
                HEMAT10 diterapkan ×
              </button>
            ) : (
              <form
                className="line"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (
                    String(new FormData(e.currentTarget).get("code"))
                      .trim()
                      .toUpperCase() === "HEMAT10"
                  ) {
                    setCoupon(true);
                    setError("");
                  } else setError("Kode tidak berlaku");
                }}
              >
                <input
                  aria-label="Voucher"
                  className="field flex-1"
                  placeholder="HEMAT10"
                  name="code"
                />
                <button className="outline-btn">Pakai</button>
              </form>
            )}
            {!coupon && error && <p role="alert">{error}</p>}
            <Summary order={order} />
            {invalid && (
              <p role="alert" className="text-destructive">
                Stok tidak cukup. Perbarui keranjang.
              </p>
            )}
            <button
              className="action w-full"
              disabled={!subtotal || invalid}
              onClick={proceed}
            >
              {checkout
                ? signed
                  ? "Buat Pesanan Demo"
                  : "Masuk untuk memesan"
                : "Lanjut Checkout"}
            </button>
            <p className="muted">
              <Lock className="size-4" /> Simulasi tanpa pembayaran nyata.
            </p>
          </aside>
        </div>
      )}
    </main>
  );
}
