"use client";
import { useHistory } from "@/app/(store)/history";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { categoryNames, merchants, rupiah } from "@/lib/catalog";
import { useInventory, useDemo } from "@/lib/demo";
import { useItems, useAudit } from "./data";
import { PlusCircle, Send, Wallet, Star } from "@/components/icons";
export function Operations({
  base,
  section: s,
}: {
  base: string;
  section: string;
}) {
  const { logs } = useAudit();
  if (s === "products" || s === "inventory")
    return <Catalog base={base} inventory={s === "inventory"} />;
  if (s === "audit-logs")
    return (
      <section className="panel divide-y">
        {logs.length ? (
          logs.map((l, i) => (
            <p key={i} className="py-4">
              {l}
            </p>
          ))
        ) : (
          <p>Belum ada perubahan dalam sesi demo ini.</p>
        )}
      </section>
    );
  if (["profile", "register", "settings", "shipping"].includes(s))
    return <Configuration section={s} />;
  if (s === "wallet") return <Balance />;
  if (s === "chat") return <Chat />;
  return <Registry section={s} seller={base === "/seller"} />;
}
function Catalog({ base, inventory }: { base: string; inventory: boolean }) {
  const [items, setItems] = useItems();
  const [query, search] = useState("");
  const [stock, save] = useInventory();
  const { log } = useAudit();
  const [msg, setMsg] = useState("");
  const list = items.filter(
    (p) =>
      (base === "/admin" || !p.merchant) &&
      p.name.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <section className="panel space-y-4">
      <div className="row">
        <input
          className="field"
          type="search"
          placeholder="Cari nama produk"
          aria-label="Cari produk"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <Link
          href={base + (inventory ? "/products" : "/products/create")}
          className="action"
        >
          <PlusCircle />
          {inventory ? "Kelola produk" : "Tambah Produk Baru"}
        </Link>
      </div>
      {msg && (
        <p className="notice" role="status">
          {msg}
        </p>
      )}
      {!list.length && <p>Produk tidak ditemukan.</p>}
      {list.map((p) => (
        <div key={p.id} className="row border-t py-4">
          <div className="line">
            <Image
              src={"/images/" + p.photo + ".webp"}
              alt=""
              width={58}
              height={58}
              className="rounded-xl"
            />
            <div>
              <b>{p.name}</b>
              <p className="muted">
                {rupiah(p.price)} · {p.state} · Stok {stock[p.id] ?? 99}
              </p>
            </div>
          </div>
          {inventory ? (
            <form
              className="line"
              onSubmit={(e) => {
                e.preventDefault();
                const qty = Number(new FormData(e.currentTarget).get("qty"));
                save({ ...stock, [p.id]: qty });
                log(p.name + " · Stok " + qty);
                setMsg("Stok " + p.name + " diperbarui.");
              }}
            >
              <input
                className="field w-24"
                required
                aria-label={"Stok " + p.name}
                type="number"
                name="qty"
                min={0}
                max={99}
                defaultValue={stock[p.id] ?? 99}
              />
              <button className="outline-btn">Simpan</button>
            </form>
          ) : (
            <div className="line">
              <Link
                className="outline-btn"
                href={base + "/products/" + p.id + "/edit"}
              >
                Edit
              </Link>
              <button
                className="px-3 text-destructive"
                onClick={() => {
                  if (
                    confirm("Hapus " + p.name + " dari daftar pengelolaan?")
                  ) {
                    setItems(items.filter((x) => x.id !== p.id));
                    log("Hapus " + p.name);
                    save({ ...stock, [p.id]: 0 });
                  }
                }}
              >
                Hapus
              </button>
            </div>
          )}
        </div>
      ))}
    </section>
  );
}
const settings: Record<string, string[][]> = {
  settings: [
    ["Nama platform", "Email bantuan", "Biaya layanan (%)"],
    ["K-OkkA Marketplace", "halo@example.com", "5"],
  ],
  shipping: [
    ["Kota asal", "Kurir reguler", "Estimasi pengiriman"],
    ["Jakarta Barat", "Reguler", "2–3 hari"],
  ],
  profile: [
    ["Nama toko", "Kota asal", "Deskripsi toko"],
    ["K-OkkA Official", "Jakarta Barat", "Bolu pisang dan camilan"],
  ],
};
function Configuration({ section }: { section: string }) {
  const reg = section === "register";
  const key = reg ? "profile" : section;
  const [labels, defaults] = settings[key];
  const [values, save] = useDemo("seller-" + key, defaults);
  const [msg, show] = useState(false);
  const { log } = useAudit();
  const router = useRouter();
  return (
    <form
      className="panel form-stack max-w-3xl"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        save(labels.map((label) => String(data.get(label))));
        log("Perbarui " + labels[0]);
        show(true);
        if (reg) router.push("/seller");
      }}
    >
      {reg && (
        <>
          <h2 className="heading">Buka toko di K-OkkA</h2>
          <p>Lengkapi profil toko contoh untuk mencoba Seller Center.</p>
        </>
      )}
      {labels.map((label, i) => (
        <label key={label}>
          {label}
          <input
            className="field"
            required
            name={label}
            maxLength={80}
            type={
              label.includes("Email")
                ? "email"
                : label.includes("%")
                  ? "number"
                  : "text"
            }
            min={0}
            max={100}
            defaultValue={reg ? "" : values[i]}
            placeholder={defaults[i]}
          />
        </label>
      ))}
      {msg && (
        <p role="status" className="notice">
          Pengaturan tersimpan dalam sesi demo.
        </p>
      )}
      <button className="action">
        {reg ? "Buka toko demo" : "Simpan perubahan"}
      </button>
    </form>
  );
}
function Balance() {
  const [history, save] = useDemo<number[]>("withdrawals", []);
  const balance = 2450000 - history.reduce((a, b) => a + b, 0);
  const { log } = useAudit();
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <section className="rounded-xl bg-primary p-6 text-white">
        <p className="line">
          <Wallet />
          Saldo tersedia
        </p>
        <h2 className="mt-6 text-3xl font-extrabold">{rupiah(balance)}</h2>
        <p className="mt-5">Simulasi · Rekening contoh •• 1024</p>
      </section>
      <form
        className="panel form-stack"
        onSubmit={(e) => {
          e.preventDefault();
          const n = Number(new FormData(e.currentTarget).get("amount"));
          if (confirm("Simulasikan penarikan " + rupiah(n) + "?")) {
            save([n, ...history]);
            log("Penarikan " + rupiah(n));
            e.currentTarget.reset();
          }
        }}
      >
        <label>
          Nominal penarikan (Rp)
          <input
            required
            name="amount"
            className="field"
            type="number"
            min={10000}
            max={balance}
            placeholder="Minimal Rp 10.000"
          />
        </label>
        <button className="action" disabled={balance < 10000}>
          Tarik saldo demo
        </button>
      </form>
      <section className="panel space-y-3 md:col-span-2">
        <h2 className="heading">Riwayat penarikan</h2>
        {!history.length && <p>Belum ada penarikan.</p>}
        {history.map((n, i) => (
          <p key={i}>{rupiah(n)} · Berhasil</p>
        ))}
      </section>
    </div>
  );
}
function Chat() {
  const [messages, save] = useDemo("seller-chat", [
    "Apakah pesanan saya sudah dikirim?",
  ]);
  return (
    <section className="panel space-y-5">
      <div className="row">
        <b>Dewi Putri</b>
        <Link className="outline-btn" href="/seller/orders/KO-1024">
          Pesanan #KO-1024
        </Link>
      </div>
      {messages.map((text, i) => (
        <p
          key={i}
          className={
            "w-fit max-w-[85%] rounded-xl p-4 wrap-anywhere " +
            (i ? "ml-auto bg-brand text-white" : "bg-surface-low")
          }
        >
          {text}
        </p>
      ))}
      <form
        className="line"
        onSubmit={(e) => {
          e.preventDefault();
          const text = String(new FormData(e.currentTarget).get("text")).trim();
          if (text) save([...messages, text]);
          e.currentTarget.reset();
        }}
      >
        <input
          name="text"
          className="field flex-1"
          placeholder="Balas pesan demo…"
          required
        />
        <button aria-label="Kirim" className="action">
          <Send />
        </button>
      </form>
    </section>
  );
}
const initial: Record<string, string[]> = {
  categories: categoryNames,
  merchants: merchants.map((m) => m.name + " · " + m.city),
  customers: ["Dewi Putri", "Agus Hadi", "Rina Wijaya", "Budi Santoso"],
  promotions: ["HEMAT10 · Diskon 10%", "Flash Sale · 20%"],
  banners: ["Promo Spesial Bolu Pisang", "Paket Keluarga", "Paket Grosir"],
  reviews: [
    "Dewi Putri · Bolunya lembut, kemasan rapi.",
    "Budi Santoso · Pengiriman cepat.",
  ],
  refunds: ["KO-1020 · Produk rusak"],
};
function Registry({
  section: s,
  seller,
}: {
  section: string;
  seller: boolean;
}) {
  const { orders } = useHistory();
  const [rows, save] = useDemo("registry-" + s, initial[s] ?? []);
  const [states, update] = useDemo<Record<string, string>>("changes-" + s, {});
  const [query, set] = useState("");
  const { log } = useAudit();
  const editable = ["categories", "promotions", "banners"].includes(s);
  const approval = s === "merchants" || s === "refunds";
  const list = [
    ...orders.flatMap((o) =>
      s === "refunds" && o.issue
        ? [o.id + " · " + o.issue]
        : s === "reviews" && o.review
          ? [o.id + " · " + o.review]
          : [],
    ),
    ...rows,
  ].filter((x) => x.toLowerCase().includes(query.toLowerCase()));
  function change(x: string, value: string) {
    update({ ...states, [x]: value });
    log(x + " · " + value);
  }
  return (
    <section className="panel space-y-5">
      <div className="row">
        <input
          className="field"
          type="search"
          aria-label="Cari data"
          placeholder="Cari data…"
          value={query}
          onChange={(e) => set(e.target.value)}
        />
        {editable && (
          <form
            className="line"
            onSubmit={(e) => {
              e.preventDefault();
              const value = String(
                new FormData(e.currentTarget).get("new"),
              ).trim();
              if (value && !rows.includes(value)) {
                save([value, ...rows]);
                log("Tambah " + value);
                set("");
                e.currentTarget.reset();
              }
            }}
          >
            <input
              required
              name="new"
              className="field w-40"
              placeholder={
                s === "categories"
                  ? "Nama kategori"
                  : s === "banners"
                    ? "Judul banner"
                    : "Kode dan diskon"
              }
            />
            <button className="action">Tambah</button>
          </form>
        )}
      </div>
      {!list.length && <p>Data tidak ditemukan.</p>}
      {list.map((x) => {
        const status = states[x] ?? (approval ? "Menunggu" : "Aktif");
        return (
          <div className="row border-t pt-4" key={x}>
            <div className="min-w-0 space-y-2">
              <b className="block wrap-anywhere">
                {s === "reviews" && <Star className="text-promo" />} {x}
              </b>
              <span className="chip">{status}</span>
            </div>
            {s === "reviews" && seller ? (
              <form
                className="line"
                onSubmit={(e) => {
                  e.preventDefault();
                  change(
                    x,
                    "Balasan · " + new FormData(e.currentTarget).get("reply"),
                  );
                  e.currentTarget.reset();
                }}
              >
                <input
                  required
                  name="reply"
                  className="field"
                  placeholder="Balasan toko"
                />
                <button className="action">Balas</button>
              </form>
            ) : approval ? (
              <div className="line">
                {["Setujui", "Tolak"].map((a, i) => (
                  <button
                    className={i ? "outline-btn" : "action"}
                    key={a}
                    onClick={() => {
                      if (confirm(a + " pengajuan demo ini?"))
                        change(x, i ? "Ditolak" : "Disetujui");
                    }}
                  >
                    {a}
                  </button>
                ))}
              </div>
            ) : (
              <div className="line">
                <button
                  className="outline-btn"
                  onClick={() =>
                    change(x, status === "Aktif" ? "Nonaktif" : "Aktif")
                  }
                >
                  {status === "Aktif" ? "Nonaktifkan" : "Aktifkan"}
                </button>
                {editable && (
                  <button
                    className="text-destructive"
                    onClick={() => {
                      if (confirm("Hapus entri ini?")) {
                        save(rows.filter((a) => a !== x));
                        log("Hapus " + x);
                      }
                    }}
                  >
                    Hapus
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}
