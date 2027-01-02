"use client";
import { complete } from "@/lib/address";
import { AddressBook, AddressSummary, useDestination } from "./addresses";
import Link from "next/link";
import Image from "next/image";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useMarket } from "@/components/market";
import { rupiah } from "@/lib/catalog";
import { useShop } from "./shop";
import {
  Store,
  Trash2,
  Truck,
  MapPin,
  Heart,
  Ticket,
} from "@/components/icons";
import { useDraft } from "@/lib/draft";
type Delivery = { shipping: string; voucher: string; notes: string };
export default function Purchase({
  checkout = false,
  direct,
}: {
  checkout?: boolean;
  direct?: { id: string; qty: number };
}) {
  const { user, run, vouchers, local, sandbox, say } = useMarket();
  const {
    cart: savedCart,
    products,
    merchants,
    login,
    change,
    coupon,
    favorite,
    favorites,
  } = useShop();
  const cart = direct ? { [direct.id]: direct.qty } : savedCart;
  const router = useRouter();
  const [excluded, setExcluded] = useDraft<string[]>("excluded", []);
  const [choices, choose] = useDraft<Record<string, Delivery>>(
    "delivery-v2",
    {},
  );
  const [busy, setBusy] = useState(false);
  const { address } = useDestination();
  const ready = !!address && complete(address);
  const request = useRef("");
  type Quotes = Record<string, { shipping: string; fee: number }[]>;
  const [result, setResult] = useState<{ key: string; options: Quotes }>();
  const [loading, setLoading] = useState(false);
  const rows = products.flatMap((p) =>
    p.variants
      .filter((v) => cart[v.id])
      .map((v) => ({
        p,
        v,
        qty: cart[v.id],
        price: cart[v.id] >= 10 && v.wholesale ? v.wholesale : v.price,
      })),
  );
  const invalid = Object.keys(cart).filter(
    (id) => cart[id] && !rows.find((r) => r.v.id === id),
  );
  const selected = rows.filter((r) => direct || !excluded.includes(r.v.id));
  const quoteKey = JSON.stringify([
    address?.id,
    address?.version,
    selected.map((r) => [r.v.id, r.qty, r.p.weight]),
  ]);
  const quotes: Quotes = result?.key === quoteKey ? result.options : {};
  async function quote() {
    if (loading || !ready) return;
    setLoading(true);
    try {
      const res = await fetch("/api/rates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: selected.map((r) => r.v.id),
          directQty: direct?.qty,
          address: address.id,
        }),
      });
      if (!res.ok) throw Error();
      const options: Quotes = await res.json();
      setResult({ key: quoteKey, options });
      if (groups.some(({ m }) => !options[m.id]?.length))
        say("Kurir tidak tersedia untuk sebagian toko.");
    } catch {
      say("Periksa kode pos toko dan penerima.");
    } finally {
      setLoading(false);
    }
  }
  const delivery: Record<string, Delivery> = {};
  const groups = merchants.flatMap((m) => {
    const lines = (checkout ? selected : rows).filter(
      (r) => r.p.storeId === m.id,
    );
    if (!lines.length) return [];
    const items = selected.filter((r) => r.p.storeId === m.id);
    const subtotal = items.reduce((n, r) => n + r.price * r.qty, 0);
    const weight = items.reduce((n, r) => n + r.p.weight * r.qty, 0);
    const options = vouchers.filter(
      (v) =>
        v.active &&
        v.quota > 0 &&
        (!v.storeId || v.storeId === m.id) &&
        v.minimum <= subtotal,
    );
    const saved = choices[m.id] ?? {
      shipping: "Reguler",
      voucher: coupon,
      notes: "",
    };
    const available = quotes[m.id] ?? [];
    const d =
      sandbox && !available.some((q) => q.shipping === saved.shipping)
        ? { ...saved, shipping: available[0]?.shipping ?? "" }
        : saved;
    const voucher = options.find((v) => v.code === d.voucher);
    delivery[m.id] = { ...d, voucher: voucher?.code ?? "" };
    const fee = sandbox
      ? (quotes[m.id]?.find((q) => q.shipping === d.shipping)?.fee ?? 0)
      : Math.ceil(weight / 1000) * (d.shipping === "Reguler" ? 12000 : 24000);
    return [
      {
        m,
        lines,
        d,
        options,
        subtotal,
        fee,
        discount: Math.floor((subtotal * (voucher?.discount ?? 0)) / 100),
      },
    ];
  });
  const subtotal = groups.reduce((n, g) => n + g.subtotal, 0);
  const fee = groups.reduce((n, g) => n + g.fee, 0);
  const discount = groups.reduce((n, g) => n + g.discount, 0);
  const expected = subtotal + fee - discount;
  const missingQuote = sandbox && groups.some((g) => !g.fee);
  const invalidStock = selected.some(
    (r) => r.qty > r.v.stock || r.p.store.vacation,
  );
  function select(ids: string[], yes: boolean) {
    setExcluded(
      yes
        ? excluded.filter((x) => !ids.includes(x))
        : [...new Set([...excluded, ...ids])],
    );
  }
  async function proceed() {
    if (!user) return login();
    if (!checkout) return router.push("/checkout");
    if (!ready) return;
    setBusy(true);
    request.current ||= crypto.randomUUID();
    const id = await run(
      "checkout",
      {
        items: selected.map((r) => r.v.id),
        directQty: direct?.qty,
        address: address.id,
        addressVersion: address.version,
        delivery,
        expected,
        requestKey: request.current,
      },
      "Pesanan dibuat",
    );
    if (id) {
      if (!direct) setExcluded([]);
      choose({});
      router.push("/payment/" + id);
    } else setBusy(false);
  }
  return (
    <main className="wrap py-6">
      <Link className="text-primary" href={checkout ? "/cart" : "/products"}>
        ← {checkout ? "Kembali ke keranjang" : "Lanjut belanja"}
      </Link>
      <h1 className="mt-4 text-2xl font-extrabold md:text-3xl">
        {checkout ? "Pengiriman dan Pembayaran" : "Keranjang Belanja"}
      </h1>
      {direct && <p className="notice">Isi keranjang tetap tersimpan.</p>}
      {direct && invalid.length > 0 && <p>Produk tidak tersedia.</p>}
      {!direct &&
        invalid.map((id) => (
          <button
            key={id}
            className="outline-btn mt-4"
            onClick={() => change(id, -99)}
          >
            Produk tidak tersedia · Hapus
          </button>
        ))}
      {!groups.length ? (
        <div className="panel mt-5">
          Belum ada produk dipilih.{" "}
          <Link className="text-primary" href="/products">
            Jelajahi produk
          </Link>
        </div>
      ) : (
        <div className="steps">
          <div className="min-w-0 space-y-5">
            {checkout ? (
              <section className="panel space-y-3">
                <h2 className="heading line">
                  <MapPin /> Alamat pengiriman
                </h2>
                {address && <AddressSummary entry={address} />}
                <AddressBook disabled={busy}>
                  {address ? "Ubah Alamat" : "Tambah alamat"}
                </AddressBook>
              </section>
            ) : (
              <label className="panel line">
                <input
                  type="checkbox"
                  checked={selected.length === rows.length}
                  onChange={(e) =>
                    select(
                      rows.map((r) => r.v.id),
                      e.target.checked,
                    )
                  }
                />
                Pilih semua ({rows.length})
              </label>
            )}
            {groups.map(({ m, lines, d, options, subtotal, fee, discount }) => {
              const edit = (patch: Partial<Delivery>) =>
                choose({ ...choices, [m.id]: { ...d, ...patch } });
              return (
                <section key={m.id} className="panel space-y-4">
                  <div className="row">
                    <div className="line">
                      {!checkout && (
                        <input
                          aria-label={"Pilih " + m.name}
                          type="checkbox"
                          checked={lines.every(
                            (r) => !excluded.includes(r.v.id),
                          )}
                          onChange={(e) =>
                            select(
                              lines.map((r) => r.v.id),
                              e.target.checked,
                            )
                          }
                        />
                      )}
                      <Store />
                      <Link className="font-bold" href={"/store/" + m.id}>
                        {m.name}
                      </Link>
                    </div>
                    <span className="muted">{m.city}</span>
                  </div>
                  {lines.map(({ v, p, qty, price }) => (
                    <div className="line border-t pt-4" key={v.id}>
                      {!checkout && (
                        <input
                          aria-label={p.name}
                          type="checkbox"
                          checked={!excluded.includes(v.id)}
                          onChange={(e) => select([v.id], e.target.checked)}
                        />
                      )}
                      <Image
                        src={"/images/" + p.photo + ".webp"}
                        width={74}
                        height={74}
                        className="rounded-lg"
                        alt=""
                      />
                      <div className="flex-1 space-y-2">
                        <Link href={"/product/" + p.id} className="font-bold">
                          {p.name}
                        </Link>
                        <p className="muted">
                          {v.name} · {rupiah(price)} × {qty}
                        </p>
                        <div className="row">
                          <b className="text-primary">{rupiah(qty * price)}</b>
                          {!checkout && (
                            <div className="line">
                              <button
                                aria-label="Favorit"
                                className={
                                  favorites.includes(p.id)
                                    ? "text-destructive"
                                    : ""
                                }
                                onClick={() => favorite(p.id)}
                              >
                                <Heart />
                              </button>
                              <button
                                aria-label="Hapus"
                                onClick={() => {
                                  if (confirm("Hapus dari keranjang?"))
                                    change(v.id, -99);
                                }}
                              >
                                <Trash2 />
                              </button>
                              <button
                                className="chip"
                                disabled={qty <= 1}
                                onClick={() => change(v.id, -1)}
                              >
                                −
                              </button>
                              {qty}
                              <button
                                className="chip"
                                disabled={qty >= v.stock || qty >= 99}
                                onClick={() => change(v.id, 1)}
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
                    <div className="form-stack">
                      <label>
                        <span className="line">
                          <Truck /> Pengiriman dari {m.city}
                        </span>
                        <select
                          className="field"
                          disabled={sandbox && !quotes[m.id]?.length}
                          value={d.shipping}
                          onChange={(e) => edit({ shipping: e.target.value })}
                        >
                          {sandbox ? (
                            !quotes[m.id]?.length ? (
                              <option value="">
                                Cek ongkir terlebih dahulu
                              </option>
                            ) : (
                              quotes[m.id]?.map((q) => (
                                <option key={q.shipping} value={q.shipping}>
                                  {q.shipping} · {rupiah(q.fee)}
                                </option>
                              ))
                            )
                          ) : (
                            <>
                              <option>Reguler</option>
                              <option>Ekspres</option>
                            </>
                          )}
                        </select>
                      </label>
                      <label>
                        Catatan untuk penjual
                        <input
                          className="field"
                          value={d.notes}
                          maxLength={180}
                          onChange={(e) => edit({ notes: e.target.value })}
                        />
                      </label>
                    </div>
                  )}
                  <label className="line rounded-xl bg-mint/20 p-3">
                    <Ticket />
                    Voucher
                    <select
                      className="field ml-auto bg-white"
                      value={delivery[m.id].voucher}
                      onChange={(e) => edit({ voucher: e.target.value })}
                    >
                      <option value="">Tanpa voucher</option>
                      {options.map((v) => (
                        <option key={v.code} value={v.code}>
                          {v.code} · {v.discount}%
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="row text-xs">
                    <span>Ongkir {sandbox && !fee ? "—" : rupiah(fee)}</span>
                    <b>
                      Total toko{" "}
                      {sandbox && !fee
                        ? "—"
                        : rupiah(subtotal + fee - discount)}
                    </b>
                  </div>
                </section>
              );
            })}
          </div>
          <section className="panel space-y-5 md:sticky md:top-24">
            <h2 className="heading">Ringkasan belanja</h2>
            <div className="row">
              Subtotal produk<b>{rupiah(subtotal)}</b>
            </div>
            <div className="row">
              Ongkos kirim<b>{missingQuote ? "—" : rupiah(fee)}</b>
            </div>
            <div className="row">
              Diskon voucher<b>−{rupiah(discount)}</b>
            </div>
            <div className="row border-t pt-4 font-bold">
              Total pembayaran
              <b className="text-xl text-primary">
                {missingQuote ? "—" : rupiah(expected)}
              </b>
            </div>
            {sandbox && checkout && ready && (
              <button
                className="outline-btn"
                disabled={loading}
                onClick={quote}
              >
                {loading ? "Memeriksa…" : "Cek ongkir"}
              </button>
            )}
            {invalidStock && (
              <p role="alert">Stok kurang atau toko sedang libur.</p>
            )}
            <button
              disabled={
                (checkout && !!user && !ready) ||
                loading ||
                !subtotal ||
                busy ||
                invalidStock ||
                !!(sandbox && checkout && address && groups.some((g) => !g.fee))
              }
              className="action w-full"
              onClick={proceed}
            >
              {!user
                ? "Masuk untuk checkout"
                : !checkout
                  ? "Lanjut Checkout"
                  : !ready
                    ? "Lengkapi alamat"
                    : "Buat pesanan"}
            </button>
            {local && (
              <p className="muted">Simulasi lokal · Tanpa pembayaran nyata</p>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
