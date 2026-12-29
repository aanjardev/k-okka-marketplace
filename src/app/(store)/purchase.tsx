"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Truck, MapPin, Wallet, Trash2, ShieldCheck } from "lucide-react";
import { products, rupiah } from "@/lib/catalog";
import { useShop, type Order } from "./shop";

export function Summary({ order }: { order: Order }) {
  const subtotal = products.reduce(
    (sum, p) => sum + (order.items[p.image] || 0) * p.price,
    0,
  );
  return (
    <div className="space-y-4">
      <div className="row">
        Subtotal produk <b>{rupiah(subtotal)}</b>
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
    selected,
    setSelected,
    cart,
    change,
    coupon,
    setCoupon,
    show,
    address,
    setOrder,
    setCart,
  } = useShop();
  const [shipping, setShipping] = useState("Reguler");
  const [payment, setPayment] = useState("QRIS");
  const [error, setError] = useState("");
  const [excluded, setExcluded] = useState<string[]>([]);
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
    fee: subtotal && shipping === "Reguler" ? 12000 : subtotal ? 24000 : 0,
    shipping,
    address,
    payment,
    discount: coupon ? subtotal / 10 : 0,
  };
  function proceed() {
    if (!checkout) {
      setSelected(Object.keys(items));
      router.push("/checkout");
      return;
    }
    setOrder(order);
    setCart(
      Object.fromEntries(
        Object.entries(cart).filter(([id]) => !selected.includes(id)),
      ),
    );
    setCoupon(false);
    router.push("/orders/KO-1024");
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
          <div className="space-y-5">
            {checkout ? (
              <section className="panel space-y-4">
                <h2 className="line heading">
                  <MapPin />
                  Alamat Pengiriman
                </h2>
                <b>Alex W. · 0812 **** 1024</b>
                <p className="mt-2">{address}</p>
                <button
                  className="outline-btn"
                  onClick={() => show("Alamat pengiriman")}
                >
                  Pilih Alamat Lain
                </button>
              </section>
            ) : (
              <label className="panel line">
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
            )}
            <section className="panel space-y-4">
              <h2 className="line heading">
                <ShieldCheck className="text-primary" />
                {checkout ? "Paket Pengiriman · " : ""}K-OkkA Official
              </h2>
              {lines.map((p) => (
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
                    src={`/images/${p.image}.webp`}
                    alt={p.name}
                    className="w-16 rounded-lg md:w-28"
                  />
                  <div className="min-w-0 flex-1 space-y-3">
                    <Link className="font-bold" href={`/product/${p.image}`}>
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
                            aria-label="Hapus"
                            onClick={() => change(p.image, -99)}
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
                            disabled={cart[p.image] >= 99}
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
              {checkout && (
                <>
                  <label className="line font-bold">
                    <Truck />
                    Kurir
                    <select
                      className="field"
                      value={shipping}
                      onChange={(e) => setShipping(e.target.value)}
                    >
                      <option value="Reguler">Reguler · 2–3 hari</option>
                      <option value="Ekspres">Ekspres · 1 hari</option>
                    </select>
                  </label>
                </>
              )}
            </section>
            {checkout ? (
              <section className="panel space-y-4">
                <h2 className="line heading">
                  <Wallet />
                  Metode Pembayaran
                </h2>
                {[
                  "QRIS",
                  "BCA Virtual Account",
                  "Mandiri Virtual Account",
                  "GoPay",
                ].map((m) => (
                  <label key={m} className="line field">
                    <input
                      type="radio"
                      name="payment"
                      checked={payment === m}
                      onChange={() => setPayment(m)}
                    />
                    {m}
                  </label>
                ))}
              </section>
            ) : (
              <section className="panel space-y-3">
                <h2 className="heading">Sering Dibeli Bersama</h2>
                {products
                  .filter((p) => !cart[p.image])
                  .map((p) => (
                    <div className="row" key={p.image}>
                      {p.name}
                      <button
                        className="outline-btn"
                        onClick={() => change(p.image, 1)}
                      >
                        + Tambah
                      </button>
                    </div>
                  ))}
              </section>
            )}
          </div>
          <aside className="panel h-fit space-y-5 lg:sticky lg:top-24">
            <h2 className="heading">Ringkasan Belanja</h2>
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
            {error && <p role="alert">{error}</p>}
            <Summary order={order} />
            <button
              className="action w-full"
              disabled={!subtotal}
              onClick={proceed}
            >
              {checkout ? "Buat Pesanan Demo" : "Lanjut Checkout"}
            </button>
            <p className="muted">Simulasi tanpa pembayaran nyata.</p>
          </aside>
        </div>
      )}
    </main>
  );
}
