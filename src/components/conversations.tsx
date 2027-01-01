"use client";
import { Photo, UploadPhoto } from "@/components/photo";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useMarket, LoginRequired } from "./market";
import { Send } from "./icons";
export function Conversations({
  seller = false,
  store,
}: {
  seller?: boolean;
  store?: string;
}) {
  const { user, messages, stores, run } = useMarket();
  const params = useSearchParams();
  const [count, clear] = useState(0);
  const [q, search] = useState("");
  const [choice, set] = useState("");
  if (!user) return <LoginRequired />;
  const mine = user.store?.id;
  const threads = seller
    ? Array.from(
        new Map(
          messages
            .filter((m) => m.storeId === mine)
            .map((m) => [m.userId, { id: m.userId, name: m.user.name }]),
        ).values(),
      )
    : stores;
  const selected = choice || params.get("store") || store || threads[0]?.id;
  const target = threads.find((t) => t.id === selected);
  const list = messages.filter((m) =>
    seller
      ? m.userId === selected && m.storeId === mine
      : m.storeId === selected && m.userId === user.id,
  );
  return (
    <section className="grid gap-5 md:grid-cols-[230px_1fr]">
      <nav className="panel rail gap-2 md:block">
        <input
          className="field w-40 md:w-full"
          aria-label="Cari percakapan"
          placeholder="Cari percakapan"
          onChange={(e) => search(e.target.value)}
        />
        {threads
          .filter((t) => t.name.toLowerCase().includes(q.toLowerCase()))
          .map((t) => (
            <button
              key={t.id}
              className={
                "block rounded-xl p-3 text-left font-bold whitespace-nowrap md:w-full " +
                (t.id === selected ? "bg-mint/40 text-primary" : "")
              }
              onClick={() => set(t.id)}
            >
              {t.name}
              {messages.some(
                (m) =>
                  !m.read &&
                  m.fromStore !== seller &&
                  (seller
                    ? m.userId === t.id && m.storeId === mine
                    : m.storeId === t.id && m.userId === user.id),
              ) && " •"}
            </button>
          ))}
      </nav>
      <div className="panel min-w-0 space-y-5">
        {target ? (
          <>
            <Seen
              seller={seller}
              id={target.id}
              unread={
                list.filter((m) => !m.read && m.fromStore !== seller).length
              }
            />
            <h2 className="heading">{target.name}</h2>
            <div className="min-h-60 space-y-3">
              {list.length
                ? list.map((m) => (
                    <p
                      key={m.id}
                      className={
                        "w-fit max-w-[80%] rounded-xl p-3 wrap-anywhere " +
                        (m.fromStore === seller
                          ? "ml-auto bg-brand text-white"
                          : "bg-surface-low")
                      }
                    >
                      {m.body}
                      {m.fromStore === seller && m.read && (
                        <small className="block">Dibaca</small>
                      )}
                      <Photo id={m.photo} />
                    </p>
                  ))
                : "Mulai percakapan"}
            </div>
            <form
              className="grid gap-3"
              onSubmit={async (e) => {
                e.preventDefault();
                const form = e.currentTarget;
                if (
                  await run(
                    "message",
                    {
                      storeId: seller ? mine : selected,
                      recipient: seller ? selected : undefined,
                      body: new FormData(form).get("body"),
                      photo: new FormData(form).get("photo"),
                    },
                    "",
                  )
                ) {
                  form.reset();
                  clear(count + 1);
                }
              }}
            >
              <details key={count}>
                <summary>Tambah gambar</summary>
                <UploadPhoto />
              </details>
              <input
                required
                className="field flex-1"
                name="body"
                placeholder="Tulis pesan…"
              />
              <button className="action">
                <Send />
                Kirim
              </button>
            </form>
          </>
        ) : (
          "Belum ada percakapan"
        )}
      </div>
    </section>
  );
}
function Seen({
  seller,
  id,
  unread,
}: {
  seller: boolean;
  id: string;
  unread: number;
}) {
  useEffect(() => {
    if (unread)
      void fetch("/api/market", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "seen", id, seller }),
      });
  }, [seller, id, unread]);
  return null;
}
