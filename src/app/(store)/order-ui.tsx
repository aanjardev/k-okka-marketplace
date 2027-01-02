"use client";
import Link from "next/link";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import { useMarket, states, type MarketData } from "@/components/market";
import {
  Store,
  Verified,
  CheckCircle2,
  ShoppingBag,
  Package,
  Wallet,
  Truck,
  Boxes,
  ReturnBox,
  Search,
  Copy,
  MessageCircle,
  MapPin,
  Clipboard,
  ChevronDown,
  ChevronRight,
  Calendar,
  Printer,
  History,
  X,
} from "@/components/icons";
import { rupiah } from "@/lib/catalog";
import { totals } from "@/lib/settlement";

type Purchase = MarketData["purchases"][number];
type Order = Purchase["orders"][number];
type Props = { checkout: Purchase; order: Order };
const date = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});
const when = (d: Date) => date.format(new Date(d)) + " WIB";
const panel = "rounded-2xl bg-white border border-slate-200/80 shadow-xs";
const stages = [
  { id: "bayar", label: "Belum Bayar", icon: Wallet, states: ["WAITING"] },
  {
    id: "diproses",
    label: "Diproses",
    icon: Package,
    states: ["NEW", "PROCESSING", "PACKED"],
  },
  { id: "dikirim", label: "Dikirim", icon: Truck, states: ["SHIPPED"] },
  { id: "diterima", label: "Diterima", icon: Boxes, states: ["DELIVERED"] },
  { id: "selesai", label: "Selesai", icon: CheckCircle2, states: ["DONE"] },
  {
    id: "batal",
    label: "Batal & Refund",
    icon: ReturnBox,
    states: ["CANCELLED", "REFUNDED"],
  },
];
export function orderGroups(purchases: Purchase[]) {
  const all = purchases.flatMap((checkout) =>
    checkout.orders.map((order) => ({ checkout, order })),
  );
  return [
    { id: "", label: "Semua", icon: ShoppingBag, items: all },
    ...stages.map((stage) => ({
      ...stage,
      items: all.filter(
        ({ order }) =>
          stage.states.includes(order.status) ||
          (stage.id === "batal" && !!order.issue?.refund),
      ),
    })),
  ];
}
function displayStatus({ order, checkout }: Props) {
  if (order.issue?.status === "OPEN")
    return {
      label: "Dalam tinjauan",
      icon: History,
      tone: "bg-amber-50 text-amber-900",
    };
  const label =
    checkout.status === "EXPIRED"
      ? "Kedaluwarsa"
      : order.status === "WAITING"
        ? "Belum bayar"
        : states[order.status];
  const stage = stages.find((s) => s.states.includes(order.status))!;
  const closed = stage.id === "batal" || checkout.status === "EXPIRED";
  return {
    label,
    icon: closed ? X : stage.icon,
    tone: closed
      ? "bg-rose-50 text-rose-800"
      : stage.id === "bayar"
        ? "bg-amber-50 text-amber-900"
        : ["diproses", "dikirim"].includes(stage.id)
          ? "bg-sky-50 text-sky-800"
          : "bg-mint/30 text-primary",
  };
}
function ShopName({ order }: { order: Order }) {
  const { stores } = useMarket();
  const shop = stores.find((s) => s.id === order.storeId);
  return shop ? (
    <Link href={"/store/" + shop.id} className="line min-w-0 font-bold">
      <Store className="size-[18px] text-primary" />
      <span className="truncate">{shop.name}</span>
      {shop.official && <Verified className="size-4 text-brand" />}
    </Link>
  ) : (
    <b>{order.storeId}</b>
  );
}
function Chat({ order }: { order: Order }) {
  return (
    <Link
      href={
        "/chat?" +
        new URLSearchParams({ store: order.storeId, order: order.id })
      }
      className="line text-xs font-bold text-primary"
    >
      <MessageCircle className="size-[18px]" />
      Chat penjual
    </Link>
  );
}
function Lines({
  order,
  compact = false,
}: {
  order: Order;
  compact?: boolean;
}) {
  const { products } = useMarket();
  return (
    <div className="space-y-4">
      {(compact ? order.lines.slice(0, 1) : order.lines).map((line) => {
        const p = products.find((p) =>
          p.variants.some((v) => v.id === line.variantId),
        );
        const [name, ...variant] = line.title.split(" · ");
        return (
          <div key={line.id} className="flex items-center gap-3 sm:gap-4">
            {p ? (
              <Image
                className="size-16 shrink-0 rounded-xl object-cover sm:size-20"
                src={"/images/" + p.photo + ".webp"}
                alt=""
                width={88}
                height={88}
                unoptimized
              />
            ) : (
              <span className="grid size-16 shrink-0 place-items-center rounded-xl bg-surface-low">
                <Package />
              </span>
            )}
            <div className="min-w-0 flex-1">
              {p?.active && !p.blocked ? (
                <Link
                  className="font-bold leading-5 wrap-anywhere"
                  href={"/product/" + p.id}
                >
                  {name}
                </Link>
              ) : (
                <b>{name}</b>
              )}
              <p className="mt-0.5 text-xs leading-5 text-ink">
                {variant.join(" · ")}
              </p>
              <p className="mt-1 text-xs text-ink">
                {line.qty} × {rupiah(line.price)}
              </p>
            </div>
            {!compact && (
              <b className="text-xs sm:text-sm">
                {rupiah(line.qty * line.price)}
              </b>
            )}
          </div>
        );
      })}
      {compact && order.lines.length > 1 && (
        <p className="text-xs font-semibold text-primary">
          +{order.lines.length - 1} produk lainnya
        </p>
      )}
    </div>
  );
}
function Card({
  order,
  checkout,
  showPay = true,
}: Props & { showPay?: boolean }) {
  const { tone, label, icon: Icon } = displayStatus({ order, checkout });
  const pay = showPay && ["FAILED", "PENDING"].includes(checkout.status);
  const refund = checkout.status !== "EXPIRED" && totals(order).refund;
  return (
    <article className={panel + " overflow-hidden"}>
      <div className="row border-b border-slate-100 px-4 py-3 sm:px-5">
        <ShopName order={order} />
        <span
          className={
            "line rounded-full px-2.5 py-1 text-[11px] font-bold " + tone
          }
        >
          <Icon className="size-4" />
          {label}
        </span>
      </div>
      <div className="space-y-4 p-4 sm:px-5">
        <Link
          href={"/orders/" + order.id}
          className="line flex-wrap gap-y-1 text-xs text-ink"
        >
          <Calendar className="size-4" />
          {when(order.createdAt)}
          <span className="text-slate-300">·</span>
          {order.id}
        </Link>
        <div className="grid items-center gap-3 lg:grid-cols-[1fr_auto]">
          <Lines order={order} compact />
          <div className="row lg:block lg:min-w-36 lg:border-l lg:border-slate-200 lg:pl-6">
            <span className="text-xs text-ink">Total pesanan</span>
            <b className="block text-base font-extrabold">
              {rupiah(order.amount)}
            </b>
          </div>
        </div>
      </div>
      <div className="row border-t border-slate-100 bg-slate-50/60 px-4 py-3 sm:px-5">
        {refund ? (
          <span className="line text-xs font-bold text-primary">
            <ReturnBox className="size-4" />
            Refund {rupiah(refund)}
          </span>
        ) : order.tracking ? (
          <span className="line text-xs wrap-anywhere">
            <Truck className="size-4" />
            {order.tracking}
          </span>
        ) : (
          <Chat order={order} />
        )}
        <div className="line ml-auto flex-wrap">
          <Link
            className={pay ? "outline-btn" : "action"}
            href={"/orders/" + order.id}
          >
            Detail pesanan
            <ChevronRight className="size-4" />
          </Link>
          {pay && (
            <Link href={"/payment/" + checkout.id} className="action">
              {checkout.orders.length > 1 ? "Bayar semua" : "Bayar"}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
export function OrderCard({
  checkout,
  showPay = true,
}: {
  checkout: Purchase;
  showPay?: boolean;
}) {
  return (
    <div className="space-y-4">
      {checkout.orders.map((order) => (
        <Card
          key={order.id}
          order={order}
          checkout={checkout}
          showPay={showPay}
        />
      ))}
    </div>
  );
}
export function OrderList({
  groups,
  status,
}: {
  groups: ReturnType<typeof orderGroups>;
  status?: string;
}) {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("new");
  const { stores } = useMarket();
  const active = groups.find((g) => g.id === status) ?? groups[0];
  const query = q.toLowerCase().trim();
  const items = active.items.filter(
    ({ checkout, order: o }) =>
      !query ||
      [
        o.id,
        checkout.id,
        o.tracking,
        stores.find((s) => s.id === o.storeId)?.name,
        ...o.lines.map((l) => l.title),
      ].some((v) => v?.toLowerCase().includes(query)),
  );
  if (sort === "old") items.reverse();
  if (sort === "price") items.sort((a, b) => b.order.amount - a.order.amount);
  return (
    <>
      <div className={panel + " space-y-3 p-3 sm:p-4"}>
        <div className="flex flex-wrap gap-2">
          <label className="line min-w-0 flex-1 rounded-xl bg-surface-low px-3 focus-within:ring-1 focus-within:ring-primary">
            <Search className="size-5 text-subtle" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="min-w-0 flex-1 py-3 outline-none"
              placeholder="Cari pesanan"
              title="Nama produk, toko, nomor pesanan atau resi"
              aria-label="Cari pesanan"
            />
          </label>
          <select
            aria-label="Urutkan pesanan"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="max-w-[42%] rounded-xl border border-slate-200 px-2 text-xs font-semibold"
          >
            <option value="new">Terbaru</option>
            <option value="old">Terlama</option>
            <option value="price">Total tertinggi</option>
          </select>
        </div>
        <nav aria-label="Status pesanan" className="flex flex-wrap gap-1.5">
          {groups.map((g) => (
            <Link
              className={
                "chip px-2.5! " +
                (active !== g ? "bg-transparent! hover:bg-surface-low!" : "")
              }
              key={g.id}
              aria-current={g === active ? "page" : undefined}
              href={g.id ? "/orders?status=" + g.id : "/orders"}
            >
              {g.label}
              {g.items.length > 0 && (
                <span className="text-[11px] opacity-80">{g.items.length}</span>
              )}
            </Link>
          ))}
        </nav>
      </div>
      {items.map((p) => (
        <Card key={p.order.id} {...p} />
      ))}
      {!items.length && (
        <div
          className={
            panel + " grid justify-items-center gap-4 px-4 py-12 text-center"
          }
        >
          <span className="grid size-16 place-items-center rounded-full bg-mint/30 text-primary">
            <ShoppingBag className="size-8" />
          </span>
          <b>
            {query
              ? "Pesanan tidak ditemukan"
              : active.id
                ? "Tidak ada pesanan dengan status ini"
                : "Belum ada pesanan"}
          </b>
          {query ? (
            <button className="outline-btn" onClick={() => setQ("")}>
              Hapus pencarian
            </button>
          ) : active.id ? (
            <Link className="outline-btn" href="/orders">
              Semua pesanan
            </Link>
          ) : (
            <Link className="action" href="/products">
              Mulai belanja
            </Link>
          )}
        </div>
      )}
    </>
  );
}

function CopyValue({ value, label }: { value: string; label: string }) {
  const { say } = useMarket();
  return (
    <button
      type="button"
      title={"Salin " + label}
      aria-label={"Salin " + label}
      className="no-print rounded-lg p-1.5 text-primary hover:bg-mint/30"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          say("Berhasil disalin");
        } catch {
          say("Pilih nomor untuk menyalin secara manual.");
        }
      }}
    >
      <Copy className="size-4" />
    </button>
  );
}
function Block({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Store;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      className={panel + " space-y-4 p-4 sm:p-5 print:break-inside-avoid"}
    >
      <h2 className="line text-base font-extrabold">
        <Icon className="text-primary" />
        {title}
      </h2>
      {children}
    </section>
  );
}
function Journey({ order, checkout }: Props) {
  const { label, icon: Icon, tone } = displayStatus({ order, checkout });
  const steps = stages.slice(0, 5);
  const current = steps.findIndex((s) => s.states.includes(order.status));
  return (
    <section className={panel + " overflow-hidden"}>
      <div className={"line gap-3 p-4 sm:p-5 " + tone}>
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/80">
          <Icon className="size-6" />
        </span>
        <div>
          <h2 className="text-lg font-extrabold">{label}</h2>
          <p className="text-xs">
            {when(
              order.issue?.status === "OPEN"
                ? order.updatedAt
                : (order.events[0]?.createdAt ?? order.createdAt),
            )}
          </p>
        </div>
      </div>
      {current >= 0 && (
        <ol className="flex px-1 py-5 sm:px-4">
          {steps.map(({ icon: Symbol, id, label }, i) => (
            <li
              key={id}
              aria-current={current === i ? "step" : undefined}
              className={
                "relative flex min-w-0 flex-1 flex-col items-center gap-2 text-center text-[10px] leading-4 font-semibold sm:text-xs " +
                (i <= current ? "text-primary" : "text-subtle")
              }
            >
              {i > 0 && (
                <span
                  className={
                    "absolute top-4 right-1/2 h-0.5 w-full " +
                    (i <= current ? "bg-brand" : "bg-slate-200")
                  }
                />
              )}
              <span
                className={
                  "relative z-10 grid size-8 place-items-center rounded-full ring-4 ring-white " +
                  (current === i
                    ? "bg-primary text-white"
                    : i < current
                      ? "bg-mint"
                      : "bg-slate-100")
                }
              >
                <Symbol className="size-[18px]" />
              </span>
              {i === 0 ? "Bayar" : label}
            </li>
          ))}
        </ol>
      )}
      <details
        className="group border-t border-slate-100 px-4 sm:px-5"
        open={current < 0}
      >
        <summary className="line cursor-pointer list-none py-4 text-[13px] font-bold text-primary">
          <History className="size-4" />
          Riwayat pesanan
          <ChevronDown className="ml-auto size-4 group-open:rotate-180" />
        </summary>
        <ol className="ml-2 pb-2">
          {order.events.map((event, i) => (
            <li
              key={event.id}
              className="relative flex flex-wrap justify-between gap-1 border-l border-slate-200 pb-4 pl-5 text-xs last:border-transparent"
            >
              <span
                className={
                  "absolute top-1 -left-[5px] size-2.5 rounded-full ring-2 ring-white " +
                  (i ? "bg-slate-300" : "bg-brand")
                }
              />
              <b>
                {checkout.status === "EXPIRED" && event.status === "CANCELLED"
                  ? "Pembayaran kedaluwarsa"
                  : states[event.status]}
              </b>
              <span className="text-ink">{when(event.createdAt)}</span>
            </li>
          ))}
        </ol>
      </details>
    </section>
  );
}
export function OrderDetail({
  order,
  checkout,
  invoice,
  children,
}: { invoice: boolean; children: ReactNode } & Props) {
  const base = "/orders/" + order.id;
  const { refund, retained, shipping } = totals(order);
  const expired = checkout.status === "EXPIRED";
  const pay = ["FAILED", "PENDING"].includes(checkout.status);
  const sub = order.lines.reduce((s, l) => s + l.price * l.qty, 0);
  return (
    <main className="desk space-y-5!">
      <Link
        href={invoice ? base : "/orders"}
        className="line no-print w-fit text-xs font-bold text-primary"
      >
        <ChevronRight className="size-4 rotate-180" />
        {invoice ? "Detail Pesanan" : "Pesanan Saya"}
      </Link>
      <div className="grid grid-cols-[1fr_auto] items-center gap-x-2 gap-y-1">
        <h1 className="text-xl font-extrabold tracking-tight sm:text-3xl">
          {invoice ? "Invoice" : "Detail Pesanan"}
        </h1>
        {invoice ? (
          <button className="action no-print" onClick={() => window.print()}>
            <Printer />
            Cetak / PDF
          </button>
        ) : (
          <Link
            className="outline-btn border border-slate-200 bg-white max-sm:px-2"
            href={base + "/invoice"}
          >
            <Clipboard className="size-4" />
            Invoice
          </Link>
        )}
        <div className="line col-span-2 flex-wrap gap-x-1 gap-y-0 text-xs text-ink">
          <span className="font-semibold">{order.id}</span>
          <CopyValue label="nomor pesanan" value={order.id} />
          <span>{when(order.createdAt)}</span>
        </div>
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_350px] print:block print:space-y-4">
        <div className="min-w-0 space-y-4">
          {!invoice && <Journey order={order} checkout={checkout} />}
          <section className={panel + " space-y-4 p-4 sm:p-5"}>
            <div className="row border-b border-slate-100 pb-4">
              <ShopName order={order} />
              {!invoice && <Chat order={order} />}
            </div>
            <Lines order={order} />
            {order.notes && (
              <div className="rounded-xl bg-slate-50 p-3 text-xs leading-5 wrap-anywhere">
                <b className="block">Catatan untuk penjual</b>
                {order.notes}
              </div>
            )}
          </section>
          <Block icon={Truck} title="Pengiriman">
            <div className="row">
              <b>{order.shipping}</b>
              {order.tracking && (
                <span className="line text-xs wrap-anywhere">
                  Resi {order.tracking}
                  <CopyValue value={order.tracking} label="nomor resi" />
                </span>
              )}
            </div>
            <div className="flex gap-3 border-t border-slate-100 pt-4">
              <MapPin className="mt-0.5 text-primary" />
              <div>
                <b className="block text-xs">Alamat pengiriman</b>
                <p className="mt-1 text-[13px] leading-6 wrap-anywhere text-ink">
                  {checkout.address}
                </p>
              </div>
            </div>
          </Block>
        </div>
        <div className="min-w-0 space-y-4">
          <Block icon={Wallet} title="Ringkasan pembayaran">
            <div className="row text-xs">
              <span className="text-ink">Status pembayaran</span>
              <b>
                {checkout.status === "PARTIAL"
                  ? refund === 0
                    ? "Lunas"
                    : retained === 0
                      ? "Dana dikembalikan"
                      : "Refund sebagian"
                  : states[checkout.status]}
              </b>
            </div>
            <dl className="space-y-3 border-y border-slate-100 py-4 text-[13px] text-ink">
              <div className="row">
                <dt>Subtotal produk</dt>
                <dd>{rupiah(sub)}</dd>
              </div>
              <div className="row">
                <dt>Ongkos kirim</dt>
                <dd>{rupiah(order.fee)}</dd>
              </div>
              {!!order.discount && (
                <div className="row text-primary">
                  <dt>Voucher {order.voucher}</dt>
                  <dd>−{rupiah(order.discount)}</dd>
                </div>
              )}
            </dl>
            <div className="row font-bold">
              Total pesanan
              <b className="text-xl font-extrabold text-primary">
                {rupiah(order.amount)}
              </b>
            </div>
            {refund > 0 && !expired && (
              <div className="space-y-2 rounded-xl bg-mint/20 p-3 text-xs text-primary">
                <div className="row">
                  Pengembalian dana<b>−{rupiah(refund)}</b>
                </div>
                {order.fee > shipping && (
                  <p>Termasuk ongkir {rupiah(order.fee - shipping)}</p>
                )}
                <div className="row border-t border-brand/20 pt-2 font-bold">
                  Setelah refund<span>{rupiah(retained)}</span>
                </div>
              </div>
            )}
            {pay && !invoice && (
              <Link href={"/payment/" + checkout.id} className="action w-full">
                Lanjutkan pembayaran · {rupiah(checkout.total)}
              </Link>
            )}
            <Link
              className="line justify-between text-xs font-semibold text-primary"
              href={"/checkout/" + checkout.id}
            >
              {checkout.orders.length > 1
                ? "Lihat transaksi " + checkout.orders.length + " toko"
                : "Lihat transaksi"}
              <ChevronRight className="size-4" />
            </Link>
          </Block>
          {children}
        </div>
      </div>
    </main>
  );
}
