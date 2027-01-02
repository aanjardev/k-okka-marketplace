"use client";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import Link from "next/link";
import type { snapshot } from "@/server/market";
import { usePathname } from "next/navigation";
export type MarketData = Awaited<ReturnType<typeof snapshot>>;
export const states: Record<string, string> = {
  WAITING: "Menunggu pembayaran",
  NEW: "Pesanan baru",
  PROCESSING: "Diproses",
  PACKED: "Dikemas",
  SHIPPED: "Dikirim",
  DELIVERED: "Diterima",
  DONE: "Selesai",
  CANCELLED: "Dibatalkan",
  REFUNDED: "Dana dikembalikan",
  PENDING: "Menunggu",
  PARTIAL: "Refund sebagian",
  PAID: "Lunas",
  FAILED: "Gagal",
  EXPIRED: "Kedaluwarsa",
  OPEN: "Sedang ditinjau",
  REJECTED: "Ditolak",
  ACTIVE: "Aktif",
  SUSPENDED: "Dinonaktifkan",
};
export function Status({ value }: { value: string }) {
  return (
    <span className="chip bg-mint/30 text-primary">
      {states[value] ?? value}
    </span>
  );
}
export function LoginRequired({
  portal,
}: { portal?: "seller" | "admin" } = {}) {
  const path = usePathname();
  const login =
    portal === "seller"
      ? "/seller/login" +
        (path === "/seller" ? "" : "?next=" + encodeURIComponent(path))
      : portal === "admin"
        ? "/admin/login"
        : "/login";
  return (
    <main className="desk">
      <section className="panel space-y-4">
        <h1 className="heading">Masuk untuk melanjutkan</h1>
        <Link
          href={login}
          className="action"
          onClick={() => {
            if (!portal)
              sessionStorage.setItem(
                "next",
                location.pathname + (path === "/chat" ? location.search : ""),
              );
          }}
        >
          {portal === "seller"
            ? "Masuk Seller"
            : portal === "admin"
              ? "Masuk Admin"
              : "Masuk"}
        </Link>
      </section>
    </main>
  );
}
export async function authRequest(path: string, body: object) {
  const res = await fetch("/api/auth/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => {
    throw Error(
      "Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.",
    );
  });
  if (res.status === 429)
    throw Error("Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.");
  if (res.status >= 500)
    throw Error("Layanan akun sedang bermasalah. Coba lagi sebentar.");
  const data = await res.json().catch(() => {
    throw Error("Respons server tidak lengkap. Silakan coba lagi.");
  });
  if (!res.ok) throw Error(data?.message || "Gagal memproses akun");
  return data;
}
export async function logout() {
  if (confirm("Keluar dari akun ini?")) {
    await authRequest("sign-out", {});
    sessionStorage.clear();
    location.reload();
  }
}
function useStateMarket(initial: MarketData) {
  const [data, setData] = useState(initial);
  const [message, say] = useState("");
  const path = usePathname();
  const version = useRef(0);
  const refresh = useCallback(async () => {
    const n = ++version.current;
    const res = await fetch("/api/market", { cache: "no-store" });
    const next = await res.json();
    if (!res.ok) throw Error(next.error);
    if (n === version.current) setData(next);
  }, []);
  useEffect(() => {
    const sync = () => {
      if (!document.hidden)
        refresh().catch(() =>
          say("Gagal memuat perubahan. Muat ulang halaman."),
        );
    };
    let close = () => {};
    let stopped = false;
    const config = initial.realtime;
    if (config && data.user?.id) {
      const name = "private-" + data.user.id;
      void import("pusher-js").then(({ default: Pusher }) => {
        if (stopped) return;
        const client = new Pusher(config.key, {
          cluster: config.cluster,
          channelAuthorization: {
            endpoint: "/api/realtime",
            transport: "ajax",
          },
        });
        client.subscribe(name).bind("update", sync);
        close = () => client.disconnect();
      });
    }
    const timer = setInterval(sync, path.includes("chat") ? 3000 : 30000);
    window.addEventListener("focus", sync);
    return () => {
      stopped = true;
      close();
      clearInterval(timer);
      window.removeEventListener("focus", sync);
    };
  }, [path, refresh, data.user?.id, initial.realtime]);
  useEffect(() => {
    if (message) {
      const t = setTimeout(() => say(""), 3500);
      return () => clearTimeout(t);
    }
  }, [message]);
  async function run(
    action: string,
    params: object = {},
    success = "Perubahan disimpan",
    onError?: (message: string) => void,
  ): Promise<string | false> {
    try {
      const res = await fetch("/api/market", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...params, action }),
      });
      const result = await res.json();
      if (!res.ok) throw Error(result.error);
      await refresh();
      if (success) say(success);
      return result.id ?? "ok";
    } catch (e) {
      (onError ?? say)(e instanceof Error ? e.message : "Periksa koneksi");
      return false;
    }
  }
  return { ...data, refresh, run, message, say };
}
const Context = createContext<ReturnType<typeof useStateMarket> | null>(null);
export function useMarket() {
  return useContext(Context)!;
}
export function Provider({
  initial,
  children,
}: {
  initial: MarketData;
  children: React.ReactNode;
}) {
  const market = useStateMarket(initial);
  return (
    <Context.Provider value={market}>
      {children}
      {market.message && (
        <button
          role="status"
          className="fixed bottom-24 left-1/2 z-50 max-w-[90vw] -translate-x-1/2 rounded-xl bg-inverse px-5 py-3 text-sm text-white shadow-lg"
          onClick={() => market.say("")}
        >
          {market.message}
        </button>
      )}
    </Context.Provider>
  );
}
