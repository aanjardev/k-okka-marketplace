"use client";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useRef, useLayoutEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useMarket, LoginRequired, type MarketData } from "./market";
import {
  ArrowLeft,
  ArrowDown,
  Checks,
  Copy,
  MessageCircle,
  MessagesSquare,
  Paperclip,
  Plus,
  Reply,
  Search,
  Send,
  Verified,
  X,
  ChevronRight,
  Package,
} from "./icons";

type Message = MarketData["messages"][number];
type Thread = {
  id: string;
  name: string;
  logo?: string | null;
  official?: boolean;
  city?: string;
  messages: Message[];
  unread: number;
  disabled?: boolean;
};
type Draft = {
  body: string;
  file?: File;
  photo?: string;
  reply?: Message;
  productId?: string;
  orderId?: string;
  key?: string;
};
const hour = new Intl.DateTimeFormat("id-ID", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});
const day = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});
function stamp(m: Message) {
  return day.format(new Date(m.createdAt));
}
function time(m: Message) {
  return hour.format(new Date(m.createdAt));
}
function summary(m: Message) {
  return m.body || "Gambar";
}
function Avatar({ t }: { t: Thread }) {
  return t.logo ? (
    <Image
      unoptimized
      width={44}
      height={44}
      className="size-11 shrink-0 rounded-full border object-cover"
      src={"/images/" + t.logo + ".webp"}
      alt=""
    />
  ) : (
    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-mint/40 text-sm font-extrabold text-primary">
      {t.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase()}
    </span>
  );
}
function Name({ t }: { t: Thread }) {
  return (
    <span className="line gap-1 min-w-0">
      <b className="truncate">{t.name}</b>
      {t.official && <Verified className="size-4 text-brand" />}
    </span>
  );
}
const control =
  "inline-grid size-10 shrink-0 place-items-center rounded-full text-primary hover:bg-mint/40 disabled:opacity-40";
function NewChat({
  threads,
  onSelect,
}: {
  threads: Thread[];
  onSelect: (id: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const stores = threads.filter((t) => !t.disabled);
  const terms = query.trim().toLowerCase().split(/\s+/);
  const matches = stores.filter((t) =>
    terms.every((term) =>
      (t.name + " " + (t.city ?? "")).toLowerCase().includes(term),
    ),
  );
  return (
    <>
      <button
        type="button"
        className="line rounded-full bg-primary px-3 py-2 text-xs font-bold text-white hover:bg-brand"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <Plus className="size-4" />
        Chat baru
      </button>
      <dialog
        ref={dialog}
        aria-label="Chat baru"
        onClose={() => setQuery("")}
        className="m-auto max-h-[85dvh] w-[min(94vw,460px)] max-w-none overflow-hidden rounded-2xl bg-white p-0 text-ink shadow-xl backdrop:bg-black/40 max-sm:mb-0 max-sm:w-full max-sm:rounded-b-none"
      >
        <div className="flex max-h-[85dvh] flex-col">
          <div className="space-y-3 border-b border-surface-high p-4">
            <div className="row">
              <h2 className="heading">Pilih toko</h2>
              <button
                type="button"
                className={control}
                aria-label="Tutup"
                onClick={() => dialog.current?.close()}
              >
                <X />
              </button>
            </div>
            <label className="line rounded-xl bg-surface-low px-3 focus-within:ring-1 focus-within:ring-brand">
              <Search className="size-4 text-subtle" />
              <input
                autoFocus
                type="search"
                aria-label="Cari nama toko atau kota"
                placeholder="Cari nama toko atau kota"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="min-w-0 flex-1 py-3 text-sm outline-none"
              />
            </label>
          </div>
          <div className="min-h-0 overflow-y-auto overscroll-contain p-2">
            {!matches.length && (
              <p role="status" className="p-5 text-center text-sm text-subtle">
                {stores.length
                  ? "Toko tidak ditemukan"
                  : "Belum ada toko yang bisa dihubungi"}
              </p>
            )}
            {matches.map((t) => (
              <button
                type="button"
                key={t.id}
                className="line w-full gap-3 rounded-xl p-3 text-left hover:bg-mint/30 focus-visible:bg-mint/30"
                onClick={() => {
                  dialog.current?.close();
                  onSelect(t.id);
                }}
              >
                <Avatar t={t} />
                <span className="min-w-0 flex-1">
                  <Name t={t} />
                  <span className="block truncate text-xs text-subtle">
                    {t.city}
                  </span>
                </span>
                {t.messages.length > 0 && (
                  <span className="text-xs font-semibold text-primary">
                    Lanjutkan
                  </span>
                )}
                <ChevronRight className="size-4 text-primary" />
              </button>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}
export function Conversations({ seller = false }: { seller?: boolean }) {
  const { user, messages, stores, products, purchases } = useMarket();
  const params = useSearchParams(),
    router = useRouter();
  const [q, search] = useState("");
  const [tab, select] = useState("Semua");
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  if (!user) return <LoginRequired />;
  const mine = user.store?.id;
  const threads = new Map<string, Thread>();
  if (!seller)
    for (const store of stores)
      if (
        store.state === "ACTIVE" &&
        store.id !== mine &&
        store.id !== user.staff?.store.id
      )
        threads.set(store.id, { ...store, messages: [], unread: 0 });
  for (const m of messages) {
    if (seller ? m.storeId !== mine : m.userId !== user.id) continue;
    const id = seller ? m.userId : m.storeId;
    const thread: Thread = threads.get(id) ?? {
      id,
      name: seller ? m.user.name : m.store.name,
      messages: [],
      unread: 0,
      disabled: !seller,
    };
    thread.messages.push(m);
    if (!m.read && m.fromStore !== seller) thread.unread++;
    threads.set(id, thread);
  }
  const selected = params.get(seller ? "buyer" : "store");
  const target = selected ? threads.get(selected) : undefined;
  const product =
    !seller &&
    products.find(
      (p) =>
        p.id === params.get("product") &&
        p.storeId === selected &&
        p.active &&
        !p.blocked,
    );
  const order =
    !seller &&
    purchases
      .flatMap((c) => c.orders)
      .find((o) => o.id === params.get("order") && o.storeId === selected);
  const context = product
    ? { productId: product.id }
    : order
      ? { orderId: order.id }
      : {};
  const base = seller ? "/seller/chat" : "/chat";
  const list = [...threads.values()].sort(
    (a, b) =>
      Date.parse(String(b.messages.at(-1)?.createdAt ?? "1970")) -
      Date.parse(String(a.messages.at(-1)?.createdAt ?? "1970")),
  );
  const unread = list.reduce((sum, t) => sum + t.unread, 0);
  const query = q.trim().toLowerCase();
  const shown = list.filter(
    (t) =>
      (t.messages.length > 0 || t.id === selected) &&
      (tab !== "Belum dibaca" || t.unread || t.id === selected) &&
      (t.name.toLowerCase().includes(query) ||
        t.messages.some((m) => m.body.toLowerCase().includes(query))),
  );
  const key = selected + ":" + JSON.stringify(context);
  const draft = drafts[key] ?? { body: "", ...context };
  return (
    <section
      aria-label="Percakapan"
      className={
        "grid grid-rows-1 min-h-0 min-w-0 overflow-hidden border-surface-high bg-white text-sm md:grid-cols-[minmax(265px,32%)_minmax(0,1fr)] md:rounded-2xl md:border md:shadow-sm " +
        (seller
          ? "h-[calc(100dvh-4rem)] md:h-[calc(100dvh-7.5rem)]"
          : "h-[calc(100dvh-8rem)] md:h-[calc(100dvh-7.5rem)]")
      }
    >
      <aside
        className={
          "min-h-0 min-w-0 flex-col border-surface-high md:flex md:border-r " +
          (selected ? "hidden" : "flex")
        }
      >
        <div className="space-y-3 border-b border-surface-high p-4">
          <div className="row">
            <h2 className="heading">
              Pesan{" "}
              {unread > 0 && (
                <span className="rounded-full bg-primary px-2 py-0.5 align-middle text-xs text-white">
                  {unread}
                </span>
              )}
            </h2>
            {!seller && (
              <NewChat
                threads={list}
                onSelect={(id) => {
                  select("Semua");
                  search("");
                  router.push("/chat?" + new URLSearchParams({ store: id }), {
                    scroll: false,
                  });
                }}
              />
            )}
          </div>
          <label className="line rounded-xl bg-surface-low px-3 text-subtle focus-within:ring-1 focus-within:ring-brand">
            <Search className="size-4" />
            <input
              type="search"
              aria-label="Cari percakapan"
              value={q}
              onChange={(e) => search(e.target.value)}
              placeholder={
                seller ? "Cari pembeli atau pesan" : "Cari toko atau pesan"
              }
              className="min-w-0 flex-1 py-3 text-sm text-ink outline-none"
            />
          </label>
          <div className="flex flex-wrap gap-1">
            {["Semua", "Belum dibaca"].map((label) => (
              <button
                key={label}
                className="chip px-2!"
                aria-pressed={tab === label}
                onClick={() => select(label)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <nav
          aria-label="Daftar percakapan"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2"
        >
          {!shown.length && (
            <p className="p-5 text-center text-subtle">
              {query
                ? "Tidak ada hasil"
                : tab === "Belum dibaca"
                  ? "Semua pesan sudah dibaca"
                  : "Belum ada percakapan"}
            </p>
          )}
          {shown.map((t) => {
            const last = t.messages.at(-1);
            const match =
              query && !t.name.toLowerCase().includes(query)
                ? t.messages.findLast((m) =>
                    m.body.toLowerCase().includes(query),
                  )
                : last;
            const href =
              base +
              "?" +
              new URLSearchParams({ [seller ? "buyer" : "store"]: t.id });
            return (
              <Link
                scroll={false}
                href={href}
                key={t.id}
                aria-current={t.id === selected ? "page" : undefined}
                className="line gap-3 rounded-xl p-3 hover:bg-surface-low aria-[current=page]:bg-mint/30"
              >
                <Avatar t={t} />
                <span className="min-w-0 flex-1 space-y-1">
                  <span className="line justify-between">
                    <Name t={t} />
                    {last && (
                      <span className="shrink-0 text-[10px] text-subtle">
                        {stamp(last) === day.format(new Date())
                          ? time(last)
                          : stamp(last).split(" ").slice(0, 2).join(" ")}
                      </span>
                    )}
                  </span>
                  <span className="line justify-between">
                    <span
                      className={
                        "truncate text-xs " +
                        (t.unread ? "font-bold text-primary" : "text-subtle")
                      }
                    >
                      {match
                        ? (match.fromStore === seller ? "Anda: " : "") +
                          summary(match)
                        : t.city}
                    </span>
                    {t.unread > 0 && (
                      <b className="rounded-full bg-primary px-1.5 text-[11px] text-white">
                        {t.unread}
                      </b>
                    )}
                  </span>
                </span>
              </Link>
            );
          })}
        </nav>
      </aside>
      {target ? (
        <Room
          key={key}
          t={target}
          seller={seller}
          storeId={seller ? mine! : target.id}
          back={() => router.push(base, { scroll: false })}
          draft={draft}
          save={(value) => setDrafts((prev) => ({ ...prev, [key]: value }))}
        />
      ) : (
        <div
          className={
            "flex-col items-center justify-center gap-4 bg-surface-low/50 p-6 text-center md:flex " +
            (selected ? "flex" : "hidden")
          }
        >
          <span className="grid size-20 place-items-center rounded-full bg-mint/40 text-primary">
            <MessagesSquare className="size-10" />
          </span>
          <h2 className="heading">
            {selected
              ? "Percakapan tidak tersedia"
              : list.some((t) => t.messages.length)
                ? "Pilih percakapan"
                : "Belum ada percakapan"}
          </h2>
          {selected && (
            <Link href={base} className="outline-btn">
              Kembali ke pesan
            </Link>
          )}
        </div>
      )}
    </section>
  );
}

function Preview({ file }: { file: File }) {
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(file);
    if (image.current) image.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return (
    <span className="line min-w-0">
      <span className="size-12 shrink-0 overflow-hidden rounded-lg">
        {/* eslint-disable-next-line @next/next/no-img-element -- Temporary local file preview. */}
        <img
          ref={image}
          alt="Pratinjau lampiran"
          className="size-full object-cover"
        />
      </span>
      <span className="truncate">{file.name}</span>
    </span>
  );
}
function Room({
  t,
  seller,
  storeId,
  back,
  draft,
  save,
}: {
  t: Thread;
  seller: boolean;
  storeId: string;
  back: () => void;
  draft: Draft;
  save: (value: Draft) => void;
}) {
  const { products, run, refresh, say } = useMarket();
  const [busy, start] = useState(false);
  const [error, fail] = useState("");
  const [query, search] = useState<string | null>(null);
  const [away, setAway] = useState(false);
  const log = useRef<HTMLDivElement>(null),
    input = useRef<HTMLTextAreaElement>(null),
    file = useRef<HTMLInputElement>(null);
  const pinned = useRef(true);
  const last = t.messages.at(-1)?.id;
  const entries = query
    ? t.messages.filter((m) =>
        m.body.toLowerCase().includes(query.trim().toLowerCase()),
      )
    : t.messages;
  const byId = new Map(t.messages.map((m) => [m.id, m]));
  const product = products.find((p) => p.id === draft.productId);
  const unreadIds = entries
    .filter((m) => m.fromStore !== seller && !m.read)
    .map((m) => m.id)
    .join(",");
  useLayoutEffect(() => {
    const el = log.current;
    if (el && pinned.current) el.scrollTop = el.scrollHeight;
  }, [last, query]);
  useEffect(() => {
    const el = log.current;
    if (!el || !unreadIds) return;
    const pending = new Set<string>();
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    const flush = () => {
      if (document.hidden || !pending.size) return;
      const ids = [...pending].slice(0, 100);
      for (const id of ids) pending.delete(id);
      void fetch("/api/market", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "seen", seller, id: t.id, ids }),
      })
        .then((r) => {
          if (r.ok) return refresh();
          if (!stopped && r.status >= 500) retry(ids);
        })
        .catch(() => {
          if (!stopped) retry(ids);
        });
    };
    const retry = (ids: string[]) => {
      retryTimer = setTimeout(() => {
        for (const id of ids) {
          const node = el.querySelector(
            '[data-message="' + CSS.escape(id) + '"]',
          );
          if (node) {
            observer.unobserve(node);
            observer.observe(node);
          }
        }
      }, 4000);
    };
    let retryTimer: ReturnType<typeof setTimeout>;
    const observer = new IntersectionObserver(
      (records) => {
        for (const record of records) {
          const id = (record.target as HTMLElement).dataset.message!;
          if (record.isIntersecting) pending.add(id);
          else pending.delete(id);
        }
        clearTimeout(timer);
        timer = setTimeout(flush, 300);
      },
      { root: el },
    );
    el.querySelectorAll("[data-message]").forEach((node) =>
      observer.observe(node),
    );
    document.addEventListener("visibilitychange", flush);
    return () => {
      clearTimeout(timer);
      stopped = true;
      clearTimeout(retryTimer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", flush);
    };
  }, [unreadIds, t.id, seller, refresh]);
  function change(fields: Partial<Draft>) {
    fail("");
    save({ ...draft, ...fields, key: undefined });
  }
  function attach(f?: File) {
    if (!f || busy) return;
    if (
      f.size > 4194304 ||
      !["image/jpeg", "image/png", "image/webp"].includes(f.type)
    ) {
      fail("Pilih JPG, PNG, atau WebP maksimal 4 MB.");
      return;
    }
    change({ file: f, photo: undefined });
  }
  async function send() {
    if (busy || (!draft.body.trim() && !draft.file)) return;
    start(true);
    fail("");
    try {
      let photo = draft.photo;
      if (draft.file && !photo) {
        const r = await fetch("/api/photo", {
          method: "POST",
          body: draft.file,
        });
        if (!r.ok)
          throw Error("Gambar gagal diunggah. Periksa ukuran dan formatnya.");
        photo = (await r.json()).id;
      }
      const requestKey = draft.key ?? crypto.randomUUID();
      save({ ...draft, key: requestKey, photo });
      const sent = await run(
        "message",
        {
          requestKey,
          storeId,
          recipient: seller ? t.id : undefined,
          body: draft.body,
          photo,
          replyToId: draft.reply?.id,
          productId: draft.productId,
          orderId: draft.orderId,
        },
        "",
        (message) =>
          fail(
            message === "Failed to fetch"
              ? "Koneksi terputus. Coba kirim lagi."
              : message,
          ),
      );
      if (sent) {
        save({ body: "" });
        search(null);
        pinned.current = true;
        setAway(false);
        if (log.current) log.current.scrollTop = log.current.scrollHeight;
      }
    } catch (e) {
      fail(
        e instanceof Error && e.message !== "Failed to fetch"
          ? e.message
          : "Koneksi terputus. Coba kirim lagi.",
      );
    } finally {
      start(false);
    }
  }
  return (
    <div className="flex min-h-0 min-w-0 flex-col">
      <header className="line border-b border-surface-high px-3 py-3 md:px-5">
        <button
          className={control + " md:hidden"}
          aria-label="Kembali ke percakapan"
          onClick={back}
        >
          <ArrowLeft />
        </button>
        <Avatar t={t} />
        <div className="min-w-0 flex-1">
          <Name t={t} />
          {!seller && !t.disabled && (
            <Link
              href={"/store/" + t.id}
              className="line text-xs font-semibold text-primary"
            >
              Lihat toko
              <ChevronRight className="size-3" />
            </Link>
          )}
        </div>
        <button
          aria-label="Cari dalam chat"
          aria-expanded={query !== null}
          className={control}
          onClick={() => search(query === null ? "" : null)}
        >
          {query === null ? <Search /> : <X />}
        </button>
      </header>
      {query !== null && (
        <label className="line border-b px-4 text-xs">
          <Search />
          <input
            autoFocus
            type="search"
            aria-label="Cari isi pesan"
            className="min-w-0 flex-1 py-3 text-sm outline-none"
            placeholder="Cari isi pesan"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          {entries.length} pesan
        </label>
      )}
      <div className="relative min-h-0 flex-1 bg-surface-low/50">
        <div
          role="log"
          aria-label="Riwayat pesan"
          ref={log}
          className="h-full space-y-3 overflow-y-auto overscroll-contain p-4 md:p-6"
          onScroll={(e) => {
            const l = e.currentTarget;
            pinned.current = l.scrollHeight - l.scrollTop - l.clientHeight < 60;
            setAway(!pinned.current);
          }}
        >
          {!entries.length && (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-subtle">
              <MessageCircle className="size-9 text-primary" />
              {query ? "Pesan tidak ditemukan" : "Mulai percakapan"}
            </div>
          )}
          {entries.map((m, i) => {
            const mine = m.fromStore === seller;
            const quote = m.replyToId && byId.get(m.replyToId);
            const p = m.productId && products.find((p) => p.id === m.productId);
            return (
              <div key={m.id}>
                {(!i || stamp(m) !== stamp(entries[i - 1])) && (
                  <div className="mb-4 text-center">
                    <span className="rounded-full border border-surface-high bg-white px-3 py-1 text-[11px] text-subtle">
                      {stamp(m)}
                    </span>
                  </div>
                )}
                <div
                  className={
                    "group flex items-center gap-1 " +
                    (mine ? "flex-row-reverse" : "")
                  }
                >
                  <div
                    data-message={!mine && !m.read ? m.id : undefined}
                    className={
                      "min-w-0 max-w-[78%] rounded-2xl px-3.5 py-2.5 shadow-xs " +
                      (mine
                        ? "rounded-tr-sm bg-primary text-white"
                        : "rounded-tl-sm bg-white")
                    }
                  >
                    {quote && (
                      <div className="mb-2 truncate rounded-md border-l-2 bg-black/10 p-2 text-xs">
                        <b className="block">
                          {quote.fromStore === seller ? "Anda" : t.name}
                        </b>
                        {summary(quote)}
                      </div>
                    )}
                    {p && (
                      <Link
                        href={"/product/" + p.id}
                        className="line mb-2 rounded-lg bg-black/10 p-2 text-xs font-bold"
                      >
                        <Image
                          unoptimized
                          src={"/images/" + p.photo + ".webp"}
                          width={40}
                          height={40}
                          alt=""
                          className="rounded-lg"
                        />
                        {p.name}
                      </Link>
                    )}
                    {m.orderId && (
                      <Link
                        href={
                          (seller ? "/seller" : "") + "/orders/" + m.orderId
                        }
                        className="line mb-2 rounded-lg bg-black/10 p-2 text-xs font-bold wrap-anywhere"
                      >
                        <Package />
                        {m.orderId}
                      </Link>
                    )}
                    {m.photo && (
                      <a
                        href={"/images/" + m.photo + ".webp"}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Image
                          alt="Buka lampiran"
                          unoptimized
                          width={220}
                          height={160}
                          src={"/images/" + m.photo + ".webp"}
                          className="mb-1 aspect-4/3 rounded-xl bg-white object-contain"
                        />
                      </a>
                    )}
                    {m.body && (
                      <p className="whitespace-pre-wrap wrap-anywhere">
                        {m.body}
                      </p>
                    )}
                    <div
                      className={
                        "line mt-1 justify-end gap-1 text-[10px] " +
                        (mine ? "text-white/85" : "text-subtle")
                      }
                    >
                      <time dateTime={new Date(m.createdAt).toISOString()}>
                        {time(m)}
                      </time>
                      {mine &&
                        (m.read ? (
                          <span className="line gap-1">
                            <Checks className="size-4" />
                            Dibaca
                          </span>
                        ) : (
                          "· Terkirim"
                        ))}
                    </div>
                  </div>
                  <div className="flex flex-col text-subtle md:flex-row md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100 [@media(hover:none)]:opacity-100">
                    {!t.disabled && (
                      <button
                        className="rounded-full p-2 hover:bg-white"
                        aria-label="Balas pesan"
                        disabled={busy}
                        onClick={() => {
                          change({ reply: m });
                          input.current?.focus();
                        }}
                      >
                        <Reply className="size-4" />
                      </button>
                    )}
                    {m.body && (
                      <button
                        className="rounded-full p-2 hover:bg-white"
                        aria-label="Salin pesan"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(m.body);
                            say("Pesan disalin");
                          } catch {
                            say("Tidak dapat menyalin pesan");
                          }
                        }}
                      >
                        <Copy className="size-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {away && (
          <button
            aria-label="Ke pesan terbaru"
            className={
              control +
              " absolute bottom-3 left-1/2 -translate-x-1/2 bg-white shadow-md"
            }
            onClick={() => {
              if (log.current) log.current.scrollTop = log.current.scrollHeight;
            }}
          >
            <ArrowDown />
          </button>
        )}
      </div>
      {t.disabled ? (
        <p className="p-4 text-center">Toko tidak tersedia</p>
      ) : (
        <form
          className="max-h-[50%] space-y-2 overflow-auto border-t border-surface-high p-3 md:p-4"
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
        >
          {(product || draft.orderId) && (
            <div className="line rounded-xl bg-mint/20 px-3 text-xs font-semibold">
              <Package />
              <span className="min-w-0 flex-1 truncate">
                {product?.name ?? draft.orderId}
              </span>
              <button
                type="button"
                disabled={busy}
                aria-label="Hapus konteks"
                className={control}
                onClick={() =>
                  change({ productId: undefined, orderId: undefined })
                }
              >
                <X />
              </button>
            </div>
          )}
          {draft.reply && (
            <div className="line rounded-xl bg-surface-low pl-3 text-xs">
              <Reply />
              <span className="flex-1 truncate">{summary(draft.reply)}</span>
              <button
                type="button"
                disabled={busy}
                className={control}
                aria-label="Batal membalas"
                onClick={() => change({ reply: undefined })}
              >
                <X />
              </button>
            </div>
          )}
          {draft.file && (
            <div className="line justify-between text-xs">
              <Preview file={draft.file} />
              <button
                type="button"
                disabled={busy}
                aria-label="Hapus gambar"
                className={control}
                onClick={() => change({ file: undefined, photo: undefined })}
              >
                <X />
              </button>
            </div>
          )}
          {!t.messages.length && !draft.body && !seller && (
            <div className="flex gap-2 overflow-auto">
              {(product
                ? ["Apakah produk ini tersedia?", "Kapan bisa dikirim?"]
                : draft.orderId
                  ? ["Bagaimana status pesanan saya?"]
                  : ["Halo, apakah toko buka?", "Kapan bisa dikirim?"]
              ).map((v) => (
                <button
                  type="button"
                  className="chip"
                  key={v}
                  disabled={busy}
                  onClick={() => {
                    change({ body: v });
                    input.current?.focus();
                  }}
                >
                  {v}
                </button>
              ))}
            </div>
          )}
          {error && (
            <p role="alert" className="text-xs text-destructive">
              {error}
            </p>
          )}
          <div className="line">
            <input
              type="file"
              hidden
              ref={file}
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                attach(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              className={control}
              aria-label="Tambah gambar"
              title="JPG, PNG, WebP · Maks. 4 MB"
              disabled={busy}
              onClick={() => file.current?.click()}
            >
              <Paperclip />
            </button>
            <textarea
              ref={input}
              rows={1}
              name="body"
              placeholder="Tulis pesan…"
              aria-label="Tulis pesan"
              maxLength={1400}
              value={draft.body}
              readOnly={busy}
              className="field max-h-28 min-h-11 flex-1 resize-none px-4 py-3 [field-sizing:content]"
              onChange={(e) => change({ body: e.target.value })}
              onPaste={(e) => {
                if (e.clipboardData.files[0]) {
                  e.preventDefault();
                  attach(e.clipboardData.files[0]);
                }
              }}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  !e.nativeEvent.isComposing &&
                  matchMedia("(pointer:fine)").matches
                ) {
                  e.preventDefault();
                  void send();
                }
              }}
            />
            <button
              aria-label="Kirim"
              className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-white hover:bg-brand disabled:opacity-40"
              disabled={busy || (!draft.body.trim() && !draft.file)}
            >
              {busy ? "…" : <Send />}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
