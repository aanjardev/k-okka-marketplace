"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Send, ArrowLeft, Store } from "lucide-react";
const shops = ["K-OkkA Official", "K-OkkA Grosir", "Layanan Pelanggan"];
export default function Chat() {
  const [index, select] = useState(0);
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState("");
  const [messages, setMessages] = useState<string[][]>([
    ["Halo, apakah bolu pisang tersedia?"],
    [],
    [],
  ]);
  return (
    <main className="wrap py-6">
      <p className="muted mb-5">
        <Link href="/">Beranda</Link> / Live Chat
      </p>
      <div className="flex h-[max(480px,calc(100dvh-220px))] overflow-hidden rounded-xl bg-white shadow-sm">
        <aside
          className={`w-full overflow-auto bg-surface-low md:block md:w-[380px] ${mobile ? "hidden" : ""}`}
        >
          <div className="space-y-4 p-5">
            <h1 className="heading">Chat & Pesan</h1>
            <input
              type="search"
              className="field w-full"
              placeholder="Cari percakapan"
              aria-label="Cari percakapan"
              onChange={(e) => setSearch(e.target.value)}
              value={search}
            />
          </div>
          {shops.map(
            (s, i) =>
              s.toLowerCase().includes(search.toLowerCase()) && (
                <button
                  key={s}
                  onClick={() => {
                    select(i);
                    setMobile(true);
                  }}
                  className={`line w-full border-l-4 p-5 text-left ${i === index ? "bg-white border-brand" : "border-transparent"}`}
                >
                  <Store />
                  <span className="min-w-0">
                    <b>{s}</b>
                    <span className="muted block truncate">
                      {messages[i].at(-1) || "Ada yang bisa kami bantu?"}
                    </span>
                  </span>
                </button>
              ),
          )}
        </aside>
        <section
          className={`min-w-0 flex-1 flex-col md:flex ${mobile ? "flex" : "hidden"}`}
        >
          <div className="line h-20 border-b px-5">
            <button
              className="md:hidden"
              aria-label="Kembali"
              onClick={() => setMobile(false)}
            >
              <ArrowLeft />
            </button>
            <Store />
            <div>
              <b>{shops[index]}</b>
              <p className="text-xs text-primary">Online · Simulasi lokal</p>
            </div>
          </div>
          <div className="flex flex-1 flex-col-reverse gap-4 overflow-auto bg-background p-5">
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
            <p className="mr-auto rounded-xl shadow-xs bg-white p-4">
              Halo! Ada yang bisa kami bantu?
            </p>
            <Link
              href="/product/original"
              className="line mx-auto rounded-xl bg-white p-3"
            >
              <Image
                src="/images/original.webp"
                width={56}
                height={56}
                alt="Bolu"
              />
              Bolu Pisang Cokelat Original
            </Link>
          </div>
          <form
            className="line border-t p-4"
            onSubmit={(e) => {
              e.preventDefault();
              const m = String(
                new FormData(e.currentTarget).get("message"),
              ).trim();
              if (m) {
                setMessages(
                  messages.map((a, i) => (i === index ? [...a, m] : a)),
                );
                e.currentTarget.reset();
              }
            }}
          >
            <input
              required
              maxLength={1000}
              name="message"
              className="field flex-1"
              placeholder="Tulis pesan..."
              aria-label="Pesan"
            />
            <button className="action" aria-label="Kirim">
              <Send />
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
