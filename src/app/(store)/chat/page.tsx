"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Send,
  ArrowLeft,
  Verified,
  Paperclip,
  Search,
} from "@/components/icons";
import { products, merchants, rupiah } from "@/lib/catalog";
import { useShop } from "../shop";

const prompts = [
  "Apakah stok masih ada?",
  "Bisa kirim hari ini?",
  "Minta foto asli produk",
  "Kapan pesanan saya sampai?",
  "Apakah ada diskon grosir?",
];
export default function Chat() {
  const { filter, chatProduct } = useShop();
  const initial = products.find((p) => p.image === chatProduct);
  const [index, select] = useState(initial?.merchant ?? 0);
  const [mobile, setMobile] = useState(!!initial);
  const [search, setSearch] = useState("");
  const [mode, setMode] = useState("Semua");
  const [unread, setUnread] = useState(
    [1, 2].filter((id) => id !== initial?.merchant),
  );
  const [messages, setMessages] = useState<string[][]>(
    merchants.map((_, i) =>
      i === 0 ? ["Halo, apakah bolu pisang tersedia?"] : [],
    ),
  );
  const [draft, setDraft] = useState("");
  const [file, setFile] = useState("");
  const shop = merchants[index];
  const product =
    initial?.merchant === index
      ? initial
      : products.find((p) => p.store === shop)!;
  const contacts = merchants
    .map((m, id) => ({ ...m, id }))
    .filter(
      (m) =>
        m.name.toLowerCase().includes(search.toLowerCase()) &&
        (mode === "Semua" ||
          (mode === "Official Store" ? m.official : unread.includes(m.id))),
    );
  return (
    <main className="wrap py-6">
      <div className="row mb-4 muted">
        <span>
          <Link href="/">Beranda</Link> / Live Chat{" "}
          <b className="mini bg-mint/40 text-primary">Simulasi lokal</b>
        </span>
        <Link className="text-primary" href="/orders/KO-1024">
          Lacak pesanan
        </Link>
      </div>
      <div className="flex h-[max(490px,calc(100dvh-224px))] overflow-hidden rounded-xl bg-white shadow-sm">
        <aside
          className={`w-full overflow-auto bg-surface-low md:block md:w-[380px] ${mobile ? "hidden" : ""}`}
        >
          <div className="space-y-4 bg-white p-4">
            <div className="line">
              <h1 className="heading">Chat & Pesan</h1>
              {!!unread.length && (
                <span className="mini bg-promo text-white">
                  {unread.length} Baru
                </span>
              )}
            </div>
            <label className="line field">
              <Search />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari percakapan atau toko..."
                className="w-full"
                aria-label="Cari percakapan"
              />
            </label>
            <div className="rail gap-1">
              {["Semua", "Belum Dibaca", "Official Store"].map((m) => (
                <button
                  className="chip px-2 text-[11px]"
                  aria-pressed={mode === m}
                  key={m}
                  onClick={() => setMode(m)}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
          {contacts.map(({ name, initials, id, official }) => (
            <button
              key={id}
              className={`line w-full gap-3 border-l-4 p-4 text-left ${id === index ? "border-brand bg-white" : "border-transparent"}`}
              onClick={() => {
                select(id);
                setMobile(true);
                setDraft("");
                setFile("");
                setUnread(unread.filter((n) => n !== id));
              }}
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-mint/40 font-bold text-primary">
                {initials}
              </span>
              <span className="min-w-0 flex-1">
                <b className="line">
                  {name}
                  {official && <Verified className="size-4 text-primary" />}
                </b>
                <span className="muted block truncate">
                  {messages[id].at(-1) || "Ada yang bisa kami bantu?"}
                </span>
              </span>
              {unread.includes(id) && (
                <span className="mini bg-primary text-white">1</span>
              )}
            </button>
          ))}
          {!contacts.length && (
            <p className="p-5 muted">Tidak ada percakapan.</p>
          )}
        </aside>
        <section
          className={`min-w-0 flex-1 flex-col md:flex ${mobile ? "flex" : "hidden"}`}
        >
          <div className="line border-b p-4">
            <button
              className="md:hidden"
              aria-label="Kembali"
              onClick={() => setMobile(false)}
            >
              <ArrowLeft />
            </button>
            <span className="grid size-10 place-items-center rounded-full bg-surface-mid font-bold">
              {shop.initials}
            </span>
            <div>
              <b>{shop.name}</b>
              <p className="text-[11px] text-primary">● Online · {shop.city}</p>
            </div>
            <button className="chip ml-auto" onClick={() => filter(shop.name)}>
              Kunjungi Toko
            </button>
          </div>
          <div className="line bg-surface-low p-3">
            <Image
              src={`/images/${product.photo}.webp`}
              alt=""
              width={52}
              height={52}
              className="rounded-lg"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold">{product.name}</p>
              <b className="text-secondary">{rupiah(product.price)}</b>
            </div>
            <Link
              className="action bg-promo"
              href={`/product/${product.image}`}
            >
              Beli Sekarang
            </Link>
          </div>
          <div className="flex flex-1 flex-col-reverse gap-4 overflow-auto bg-background p-4">
            {messages[index]
              .slice()
              .reverse()
              .map((m, i) => (
                <p
                  key={i}
                  className="ml-auto max-w-[80%] rounded-xl rounded-br-none bg-primary p-4 wrap-anywhere text-white"
                >
                  {m}
                </p>
              ))}
            <div className="mr-auto rounded-xl rounded-bl-none bg-white p-4 shadow-xs">
              <p className="text-xs font-bold text-primary">{shop.name}</p>Halo!
              Ada yang bisa kami bantu?
            </div>
          </div>
          <div className="rail gap-2 p-3">
            {prompts.map((p) => (
              <button
                className="chip text-primary"
                key={p}
                onClick={() => setDraft(p)}
              >
                {p}
              </button>
            ))}
          </div>
          {file && (
            <button className="truncate text-xs" onClick={() => setFile("")}>
              Lampiran demo · {file} ×
            </button>
          )}
          <form
            key={index}
            className="line border-t p-3"
            onSubmit={(e) => {
              e.preventDefault();
              const m = [draft.trim(), file ? "📎 " + file : ""]
                .filter(Boolean)
                .join(" ");
              if (m) {
                setMessages(
                  messages.map((a, i) => (i === index ? [...a, m] : a)),
                );
                setDraft("");
                setFile("");
              }
            }}
          >
            <label className="cursor-pointer">
              <Paperclip />
              <input
                aria-label="Lampiran demo"
                type="file"
                className="sr-only"
                onChange={(e) => {
                  setFile(e.target.files?.[0]?.name || "");
                  e.target.value = "";
                }}
              />
            </label>
            <input
              maxLength={1000}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="field flex-1"
              placeholder="Tulis pesan..."
              aria-label="Pesan"
            />
            <button
              className="action"
              disabled={!draft.trim() && !file}
              aria-label="Kirim"
            >
              <Send />
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
