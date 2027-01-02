"use client";
import { Photo, UploadPhoto } from "@/components/photo";
import Link from "next/link";
import Image from "next/image";
import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useMarket, Status } from "../market";
import { Conversations } from "../conversations";
import { totals } from "@/lib/settlement";
import { rupiah } from "@/lib/catalog";
function values(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget));
}
function Input({
  name,
  label,
  type = "text",
  value,
  optional = false,
}: {
  name: string;
  label: string;
  type?: string;
  value?: string | number | null;
  optional?: boolean;
}) {
  return (
    <label>
      {label}
      <input
        name={name}
        className="field"
        required={!optional}
        type={type}
        min={type === "number" ? 0 : undefined}
        defaultValue={value ?? ""}
      />
    </label>
  );
}
export function ProductEditor({ base, id }: { base: string; id: string }) {
  const { products, stores, categories, run, user, say } = useMarket();
  const router = useRouter();
  const p = products.find(
    (p) => p.id === id && (base === "/admin" || p.storeId === user?.store?.id),
  );
  const [initialVariants] = useState(p?.variants);
  const [count, add] = useState(p?.variants.length ?? 1);
  const [photos, setPhotos] = useState(p?.photos ?? []);
  const [photo, setPhoto] = useState(p?.photo ?? "original");
  const [busy, set] = useState(false);
  if (id !== "create" && !p)
    return <Link href={base + "/products"}>Produk tidak tersedia</Link>;
  return (
    <form
      className="panel form-stack mx-auto max-w-4xl"
      onSubmit={async (e) => {
        const f = values(e);
        const variants = Array.from({ length: count }, (_, i) => ({
          id: initialVariants?.[i]?.id,
          name: f["variant" + i],
          price: f["price" + i],
          wholesale: f["wholesale" + i] || null,
          stock: f["stock" + i],
          previous: initialVariants?.[i]?.stock,
        }));
        const active =
          (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") ===
          "active";
        const saved = await run("product", {
          id: p?.id,
          storeId: f.storeId,
          name: f.name,
          description: f.description,
          categoryId: f.categoryId,
          weight: f.weight,
          showcase: f.showcase,
          photo,
          photos,
          active,
          variants,
        });
        if (saved) router.push(base + "/products");
      }}
    >
      <h2 className="heading">Informasi produk</h2>
      <Input name="showcase" label="Etalase" value={p?.showcase} optional />
      <Input name="name" label="Nama produk" value={p?.name} />
      <label>
        Deskripsi dan masa simpan
        <textarea
          required
          className="field"
          name="description"
          defaultValue={p?.description}
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          Kategori
          <select
            className="field"
            name="categoryId"
            defaultValue={p?.categoryId}
          >
            {categories.map((c) => (
              <option value={c.id} key={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <Input
          name="weight"
          type="number"
          label="Berat per paket (gram)"
          value={p?.weight ?? 250}
        />
      </div>
      {base === "/admin" && (
        <label>
          Toko
          <select name="storeId" className="field" defaultValue={p?.storeId}>
            {stores
              .filter((s) => !p || s.id === p.storeId)
              .map((s) => (
                <option value={s.id} key={s.id}>
                  {s.name}
                </option>
              ))}
          </select>
        </label>
      )}
      <div className="line">
        <Image
          alt="Foto produk"
          width={90}
          height={90}
          src={"/images/" + photo + ".webp"}
          className="rounded-lg"
        />
        <label>
          Foto produk · JPG, PNG atau WebP hingga 4 MB
          <input
            className="field"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              set(true);
              try {
                const response = await fetch("/api/photo?public=1", {
                  method: "POST",
                  body: file,
                });
                if (!response.ok) throw Error();
                const uploaded = (await response.json()).id;
                setPhoto(uploaded);
                setPhotos((old) => [uploaded, ...old].slice(0, 5));
              } catch {
                say("Foto tidak dapat diunggah");
              } finally {
                set(false);
              }
            }}
          />
        </label>
      </div>
      <div className="line">
        {photos.map((x) => (
          <button
            key={x}
            type="button"
            className={x === photo ? "ring-2 ring-brand" : ""}
            onClick={() => setPhoto(x)}
          >
            <Image
              src={"/images/" + x + ".webp"}
              width={60}
              height={60}
              alt="Pilih foto utama"
            />
          </button>
        ))}
      </div>
      <h2 className="heading">Varian & persediaan</h2>
      {Array.from({ length: count }, (_, i) => {
        const v = p?.variants[i];
        return (
          <fieldset
            key={i}
            className="grid gap-3 rounded-xl border p-4 sm:grid-cols-2"
          >
            <Input
              name={"variant" + i}
              label="Nama varian"
              value={v?.name ?? (i === 0 ? "Reguler" : "")}
            />
            <Input
              type="number"
              name={"stock" + i}
              label="Stok"
              value={v?.stock}
            />
            <Input
              type="number"
              name={"price" + i}
              label="Harga eceran (Rp)"
              value={v?.price}
            />
            <Input
              type="number"
              name={"wholesale" + i}
              label="Grosir mulai 10 paket (opsional)"
              optional
              value={v?.wholesale}
            />
          </fieldset>
        );
      })}
      <button
        type="button"
        className="outline-btn"
        disabled={count >= 20}
        onClick={() => add(count + 1)}
      >
        + Tambah varian
      </button>
      <div className="row">
        <Link href={base + "/products"}>Batal</Link>
        <button disabled={busy} className="outline-btn" value="draft">
          Simpan draf
        </button>
        <button disabled={busy} className="action" value="active">
          Publikasikan produk
        </button>
      </div>
    </form>
  );
}
export function Operations({
  base,
  section: s,
  detail,
}: {
  base: string;
  section: string;
  detail?: string;
}) {
  const {
    user,
    local,
    run,
    stores,
    products,
    orders,
    ledger,
    payments,
    withdrawals,
    users,
    content,
    reviews,
    audit,
    categories,
    vouchers,
  } = useMarket();
  const withdrawal = useRef("");
  const [query, search] = useState("");
  const router = useRouter();
  if (!user) return null;
  const shop = user.store;
  const seller = base === "/seller";
  const inventory = s === "inventory";
  const list = products.filter(
    (p) =>
      (!seller || p.storeId === shop?.id) &&
      p.name.toLowerCase().includes(query.toLowerCase()),
  );
  if (s === "bank-accounts")
    return (
      <form
        className="panel form-stack"
        onSubmit={(e) => {
          void run("bank", values(e));
        }}
      >
        <Input
          label="Bank, nomor rekening dan pemilik"
          name="bank"
          value={shop?.bank}
        />
        <button className="action">Simpan rekening pencairan</button>
      </form>
    );
  if (s === "settings" && seller)
    return (
      <div className="panel grid gap-3">
        {[
          ["profile", "Profil dan mode libur"],
          ["storefront", "Informasi toko"],
          ["shipping", "Alamat pengiriman"],
          ["bank-accounts", "Rekening"],
          ["promotions", "Promosi toko"],
          ["performance", "Performa penjualan"],
          ["returns", "Retur"],
        ].map(([href, label]) => (
          <Link className="outline-btn" href={"/seller/" + href} key={href}>
            {label}
          </Link>
        ))}
      </div>
    );
  if (s === "roles")
    return (
      <section className="panel space-y-4">
        {users.map((u) => (
          <div className="row" key={u.id}>
            <b>{u.email}</b>
            {u.superAdmin ? "Super Admin" : u.admin ? "Admin" : "Pengguna"}
            {user.superAdmin && !u.superAdmin && (
              <button
                className="outline-btn"
                onClick={() => {
                  if (confirm("Ubah hak akses " + u.email + "?"))
                    void run("role", { id: u.id, admin: !u.admin });
                }}
              >
                {u.admin ? "Cabut akses admin" : "Jadikan admin"}
              </button>
            )}
          </div>
        ))}
      </section>
    );
  if (s === "showcases")
    return (
      <section className="panel space-y-4">
        {[...new Set(list.map((p) => p.showcase))].map((x) => (
          <div className="grid gap-3 border-b pb-4" key={x}>
            <h2 className="heading">{x || "Tanpa etalase"}</h2>
            {list
              .filter((p) => p.showcase === x)
              .map((p) => (
                <Link key={p.id} href={"/seller/products/" + p.id + "/edit"}>
                  {p.name} · Edit
                </Link>
              ))}
          </div>
        ))}
        <Link href="/seller/products/create" className="action">
          Tambah produk
        </Link>
      </section>
    );
  if (s === "flash-sale" && seller)
    return (
      <form
        className="panel form-stack"
        onSubmit={(e) => {
          void run("requestSale", values(e), "Pengajuan dikirim ke admin");
        }}
      >
        <label>
          Produk
          <select className="field" name="id">
            {list.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <Input name="message" label="Usulan diskon, periode dan kuota" />
        <button className="action">Ajukan flash sale</button>
      </form>
    );
  if (s === "shipping" && !seller)
    return (
      <section className="panel space-y-4">
        <h2 className="heading">Monitor pengiriman</h2>
        {orders.map((o) => (
          <Link key={o.id} className="row" href={"/admin/orders/" + o.id}>
            {o.id} · {o.shipping} · {o.tracking ?? "Menunggu resi"}
            <Status value={o.status} />
          </Link>
        ))}
      </section>
    );
  if (s === "payments") {
    const summary = new Map<string, number>();
    for (const o of orders)
      summary.set(
        o.checkoutId,
        (summary.get(o.checkoutId) ?? 0) + totals(o).refund,
      );
    return (
      <section className="panel space-y-4">
        {!payments.length && "Belum ada pembayaran."}
        {payments.map((p) => {
          const refunded =
            p.status === "PAID" ? (summary.get(p.checkoutId) ?? 0) : 0;
          return (
            <div className="row border-t pt-3" key={p.id}>
              <div>
                <b>{p.checkoutId}</b>
                <p className="muted">{p.id}</p>
              </div>
              <div>
                Tagihan {rupiah(p.amount)}
                {refunded > 0 && (
                  <>
                    <p>Refund {rupiah(refunded)}</p>
                    <b>Tersisa {rupiah(p.amount - refunded)}</b>
                  </>
                )}
              </div>
              <Status
                value={
                  refunded === p.amount
                    ? "REFUNDED"
                    : refunded > 0
                      ? "PARTIAL"
                      : p.status
                }
              />
            </div>
          );
        })}
      </section>
    );
  }
  if (s === "staff")
    return (
      <section className="panel space-y-4">
        <form
          className="form-stack"
          onSubmit={(e) => {
            void run("staff", values(e));
          }}
        >
          <Input name="email" label="Email staf terdaftar" type="email" />
          <p>
            Staf dapat melihat alamat penerima dan memproses pesanan toko ini.
          </p>
          <button className="action">Beri akses pesanan</button>
        </form>
        {shop?.staff.map((m) => (
          <div className="row" key={m.user.id}>
            {m.user.email}
            <button
              className="outline-btn"
              onClick={() => run("staff", { id: m.user.id })}
            >
              Cabut akses
            </button>
          </div>
        ))}
      </section>
    );
  if (s === "flash-sale")
    return (
      <section className="panel space-y-4">
        <form
          className="form-stack"
          onSubmit={(e) => {
            const f = values(e);
            void run("sale", {
              ...f,
              start: new Date(String(f.start)),
              end: new Date(String(f.end)),
            });
          }}
        >
          <label>
            Produk
            <select className="field" name="id">
              {list.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <Input
            name="sale"
            label="Diskon 0–90% · isi 0 untuk berhenti"
            type="number"
          />
          <Input name="start" label="Mulai" type="datetime-local" />
          <Input name="end" label="Selesai" type="datetime-local" />
          <button className="action">Simpan jadwal</button>
        </form>
        {list
          .filter((p) => p.sale > 0)
          .map((p) => (
            <div className="row" key={p.id}>
              {p.name} · {p.sale}% <span>{String(p.end).slice(0, 16)}</span>
            </div>
          ))}
      </section>
    );
  if (s === "verification")
    return (
      <section className="panel space-y-5">
        <h1 className="heading">{shop?.name}</h1>
        <Status value={shop?.state ?? "PENDING"} />
        <p>{shop?.reason || "Informasi status verifikasi toko"}</p>
        <div className="row">
          <Link href="/seller/profile" className="action">
            Kelola profil
          </Link>
          <Link href="/">Beranda</Link>
        </div>
      </section>
    );
  if (["register", "profile", "shipping", "storefront"].includes(s))
    return (
      <form
        className="panel form-stack max-w-3xl"
        onSubmit={async (e) => {
          const f = values(e);
          if (
            await run("store", {
              ...f,
              postal: f.postal || undefined,
              vacation: !!f.vacation,
            })
          )
            router.push("/seller/verification/status");
        }}
      >
        <Input label="Nama toko" name="name" value={shop?.name} />
        {!shop && (
          <Input
            label="URL toko · huruf kecil, angka dan tanda hubung"
            name="slug"
          />
        )}
        <Input
          label="Jam operasional"
          name="hours"
          value={shop?.hours ?? "08.00–17.00"}
        />
        <Input
          label="Kode pos asal"
          name="postal"
          value={shop?.postal}
          optional
        />
        <Input label="Kota pengiriman" name="city" value={shop?.city} />
        <UploadPhoto
          name="logo"
          label="Logo toko"
          visible
          initial={shop?.logo}
        />
        <UploadPhoto
          name="banner"
          label="Banner toko"
          visible
          initial={shop?.banner}
        />
        <Input label="Kontak pemilik" name="contact" value={shop?.contact} />
        <label>
          Deskripsi toko
          <textarea
            required
            name="description"
            className="field"
            defaultValue={shop?.description}
          />
        </label>
        <label className="grid-cols-[1fr_auto]">
          Mode libur
          <input
            name="vacation"
            type="checkbox"
            defaultChecked={shop?.vacation}
          />
        </label>
        <button className="action">
          {shop?.state === "ACTIVE" ? "Simpan profil" : "Ajukan verifikasi"}
        </button>
      </form>
    );
  if (s === "products" || inventory)
    return (
      <section className="panel space-y-4">
        <div className="row">
          <input
            type="search"
            className="field"
            placeholder="Cari produk"
            onChange={(e) => search(e.target.value)}
          />
          <Link className="action" href={base + "/products/create"}>
            + Tambah Produk Baru
          </Link>
        </div>
        {!list.length && <p>Belum ada produk.</p>}
        {list.map((p) => (
          <div className="space-y-3 border-t pt-4" key={p.id}>
            <div className="row">
              <div className="line">
                <Image
                  src={"/images/" + p.photo + ".webp"}
                  width={58}
                  height={58}
                  className="rounded-xl"
                  alt=""
                />
                <div>
                  <b>{p.name}</b>
                  <p className="muted">
                    {p.storeId} ·{" "}
                    {p.blocked ? "Diblokir" : p.active ? "Aktif" : "Draf"} ·{" "}
                    {rupiah(p.variants[0].price)}
                  </p>
                </div>
              </div>
              <div className="line">
                <Link
                  className="outline-btn"
                  href={base + "/products/" + p.id + "/edit"}
                >
                  Edit
                </Link>
                {p.active && (
                  <button
                    onClick={() => {
                      if (confirm("Arsipkan produk?"))
                        void run("archive", { id: p.id });
                    }}
                  >
                    Arsipkan
                  </button>
                )}
                {!seller && (
                  <button
                    className="text-destructive"
                    onClick={() =>
                      run("moderate", { id: p.id, blocked: !p.blocked })
                    }
                  >
                    {p.blocked ? "Aktifkan" : "Blokir"}
                  </button>
                )}
              </div>
            </div>
            {inventory &&
              p.variants.map((v) => (
                <form
                  className="row"
                  key={v.id + "-" + v.stock}
                  onSubmit={(e) => {
                    const f = values(e);
                    void run("stock", {
                      id: v.id,
                      stock: f.stock,
                      previous: v.stock,
                    });
                  }}
                >
                  <b>
                    {v.name} · Stok {v.stock} {v.stock < 5 ? "· Menipis" : ""}
                  </b>
                  <input
                    className="field w-28"
                    name="stock"
                    required
                    min={0}
                    type="number"
                    defaultValue={v.stock}
                  />
                  <button className="outline-btn">Simpan</button>
                </form>
              ))}
          </div>
        ))}
      </section>
    );
  if (s === "merchants" || s === "commissions")
    return (
      <>
        {stores
          .filter((m) => !detail || m.id === detail)
          .map((m) => (
            <form
              key={m.id}
              className="panel form-stack"
              onSubmit={(e) => {
                const f = values(e);
                void run("verify", { ...f, id: m.id, official: !!f.official });
              }}
            >
              <div className="row">
                <b>
                  <Link href={"/admin/merchants/" + m.id}>
                    {m.name} · {m.city}
                  </Link>
                </b>
                <Status value={m.state} />
              </div>
              <p>
                {m.description} · {m.contact}
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <label>
                  Status toko
                  <select className="field" name="state" defaultValue={m.state}>
                    <option disabled value="PENDING">
                      Menunggu
                    </option>
                    <option value="ACTIVE">Setujui</option>
                    <option value="SUSPENDED">Suspend</option>
                    <option value="REJECTED">Tolak</option>
                  </select>
                </label>
                <Input
                  label="Komisi (%)"
                  name="commission"
                  value={m.commission}
                  type="number"
                />
              </div>
              <Input
                label="Alasan penolakan atau suspend"
                name="reason"
                optional
              />
              <label className="grid-cols-[1fr_auto]">
                Official Store
                <input
                  type="checkbox"
                  name="official"
                  defaultChecked={m.official}
                />
              </label>
              <button className="action">Simpan keputusan</button>
            </form>
          ))}
      </>
    );
  if (s === "chat") return <Conversations seller />;
  if (s === "notifications")
    return (
      <section className="panel grid gap-3">
        <button className="outline-btn" onClick={() => run("read")}>
          Tandai semua dibaca
        </button>
        {user.notices.map((n) => (
          <Link
            key={n.id}
            className={n.read ? "muted" : "notice"}
            href={n.href}
          >
            {n.title}
          </Link>
        ))}
      </section>
    );
  if (["wallet", "withdrawals", "finance"].includes(s)) {
    const funds = ledger.filter((l) => !seller || l.storeId === shop?.id);
    const waiting = orders.filter(
      (o) =>
        !["CANCELLED", "REFUNDED", "DONE"].includes(o.status) &&
        (!seller || o.storeId === shop?.id),
    );
    return (
      <>
        <div className="rounded-2xl bg-primary p-6 text-white">
          <p>{seller ? "Saldo tersedia" : "Saldo seluruh merchant"}</p>
          <h2 className="my-3 text-3xl font-bold">
            {rupiah(funds.reduce((n, l) => n + l.amount, 0))}
          </h2>
          <p>
            Saldo tertahan · {rupiah(waiting.reduce((n, o) => n + o.net, 0))}
          </p>
        </div>
        {seller && (
          <form
            className="panel form-stack"
            onSubmit={async (e) => {
              const form = e.currentTarget;
              const f = values(e);
              if (!confirm("Ajukan penarikan?")) return;
              withdrawal.current ||= crypto.randomUUID();
              if (
                await run("withdraw", { ...f, requestKey: withdrawal.current })
              ) {
                withdrawal.current = "";
                form.reset();
              }
            }}
          >
            <Input
              name="bank"
              label="Bank, nomor rekening dan pemilik"
              value={shop?.bank}
            />
            <Input
              type="number"
              name="amount"
              label="Nominal (minimal Rp 10.000)"
            />
            <button className="action">Ajukan penarikan</button>
          </form>
        )}
        <section className="panel space-y-4">
          <h2 className="heading">Riwayat pencairan</h2>
          {withdrawals
            .filter((w) => !seller || w.storeId === shop?.id)
            .map((w) => (
              <div key={w.id} className="space-y-2 border-t pt-3">
                <div className="row">
                  {w.storeId} · {w.bank}
                  <b>{rupiah(w.amount)}</b>
                  <Status value={w.status} />
                </div>
                {w.proof}
                {!seller && w.status === "PENDING" && (
                  <form
                    className="row"
                    onSubmit={(e) => {
                      const f = values(e);
                      if (confirm("Simpan keputusan pencairan?"))
                        void run("settle", { ...f, id: w.id });
                    }}
                  >
                    <Input name="proof" label="Referensi transfer / alasan" />
                    <select className="field" name="status">
                      <option value="PAID">Sudah ditransfer</option>
                      <option value="REJECTED">Tolak</option>
                    </select>
                    <button className="action">Konfirmasi</button>
                  </form>
                )}
              </div>
            ))}
        </section>
        <section className="panel space-y-4">
          <h2 className="heading">Mutasi</h2>
          {funds.map((l) => (
            <p className="row" key={l.id}>
              {l.reference}
              <b>{rupiah(l.amount)}</b>
            </p>
          ))}
        </section>
      </>
    );
  }
  if (["refunds", "disputes", "returns", "complaints"].includes(s))
    return (
      <section className="panel space-y-4">
        <h2 className="heading">Pengajuan pembeli</h2>
        {!orders.some((o) => o.issue) && <p>Belum ada pengajuan.</p>}
        {orders.map(
          (o) =>
            o.issue &&
            (!detail || detail === o.id) && (
              <div className="space-y-3 border-t pt-4" key={o.id}>
                <div className="row">
                  <Link href={base + "/orders/" + o.id}>
                    {o.id} · {o.issue.type}
                  </Link>
                  <Status value={o.issue.status} />
                </div>
                <p>{o.issue.detail}</p>
                <Photo id={o.issue.photo} />
                {!seller && (
                  <Link
                    className="text-primary"
                    href={"/admin/disputes/" + o.id}
                  >
                    Detail sengketa
                  </Link>
                )}
                <p>{o.issue.reply}</p>
                {o.issue.status === "OPEN" && !seller && !local ? (
                  <p>Refund eksternal belum tersedia. Dana tetap ditahan.</p>
                ) : o.issue.status === "OPEN" ? (
                  <form
                    className="form-stack"
                    onSubmit={(e) => {
                      const f = values(e);
                      if (seller || confirm("Proses keputusan refund?"))
                        void run("order", {
                          id: o.id,
                          step: seller ? "reply" : "resolve",
                          text: f.text,
                          refund: seller ? undefined : Number(f.refund),
                        });
                    }}
                  >
                    {seller ? (
                      <Input label="Respons toko" name="text" />
                    ) : (
                      <Input
                        label={
                          "Refund maksimal " +
                          rupiah(o.amount) +
                          " · 0 untuk menolak"
                        }
                        name="refund"
                        type="number"
                      />
                    )}
                    <button className="action">Kirim</button>
                  </form>
                ) : (
                  rupiah(o.issue.refund)
                )}
              </div>
            ),
        )}
      </section>
    );
  if (s === "reviews")
    return (
      <section className="panel space-y-4">
        {!reviews.length && "Belum ada ulasan."}
        {reviews
          .filter((r) => list.some((p) => p.id === r.line.variant.productId))
          .map((r) => (
            <div key={r.id} className="space-y-2">
              <b className="text-promo">{"★".repeat(r.rating)}</b>
              <p>{r.text}</p>
              {seller ? (
                <form
                  className="row"
                  onSubmit={(e) => {
                    const f = values(e);
                    void run("replyReview", { reply: f.reply, id: r.id });
                  }}
                >
                  <Input name="reply" label="Respons" value={r.reply} />
                  <button className="outline-btn">Balas</button>
                </form>
              ) : (
                <button
                  className="outline-btn"
                  onClick={() =>
                    run("hideReview", { id: r.id, hidden: !r.hidden })
                  }
                >
                  {r.hidden ? "Tampilkan" : "Sembunyikan"}
                </button>
              )}
            </div>
          ))}
      </section>
    );
  if (s === "audit-logs")
    return (
      <section className="panel space-y-4">
        {audit.length
          ? audit.map((a) => (
              <p className="row border-b pb-3 text-xs" key={a.id}>
                <b>
                  {a.action} · {a.target}
                </b>
                {a.actor} ·{" "}
                {new Date(a.createdAt).toLocaleString("id-ID", {
                  timeZone: "Asia/Jakarta",
                })}
              </p>
            ))
          : "Belum ada aktivitas."}
      </section>
    );
  if (s === "customers")
    return (
      <section className="panel space-y-4">
        {users
          .filter((u) => !detail || u.id === detail)
          .map((u) => (
            <div className="row border-b pb-3" key={u.id}>
              <div>
                <Link className="font-bold" href={"/admin/customers/" + u.id}>
                  {u.name}
                </Link>
                <p>{u.email}</p>
              </div>
              {!u.admin && (
                <button
                  className="outline-btn"
                  onClick={() => {
                    if (confirm("Ubah akses pengguna?"))
                      void run("suspend", {
                        id: u.id,
                        suspended: !u.suspended,
                      });
                  }}
                >
                  {u.suspended ? "Aktifkan" : "Suspend"}
                </button>
              )}
            </div>
          ))}
      </section>
    );
  if (s === "categories")
    return (
      <section className="panel space-y-4">
        <form
          className="form-stack"
          onSubmit={(e) => {
            void run("category", values(e));
          }}
        >
          <Input name="name" label="Nama kategori" />
          <Input name="slug" label="Slug URL" />
          <button className="action">Tambah kategori</button>
        </form>
        {categories.map((c) => (
          <Link
            className="block border-t pt-3"
            key={c.id}
            href={"/categories/" + c.id}
          >
            {c.name}
          </Link>
        ))}
      </section>
    );
  if (["promotions", "vouchers"].includes(s))
    return (
      <section className="panel space-y-4">
        <form
          className="form-stack sm:grid-cols-2"
          onSubmit={(e) => {
            void run("voucher", values(e));
          }}
        >
          <Input name="code" label="Kode voucher" />
          <Input name="discount" label="Diskon (%)" type="number" />
          <Input name="minimum" label="Belanja minimum" type="number" />
          <Input name="quota" label="Kuota" type="number" />
          <Input name="expiresAt" label="Berlaku hingga" type="date" />
          <button className="action">Buat voucher</button>
        </form>
        {vouchers
          .filter((v) => !seller || v.storeId === shop?.id)
          .map((v) => (
            <div key={v.code} className="row border-t pt-3">
              <b>
                {v.code} · {v.discount}% · sisa {v.quota}
              </b>
              {v.active ? (
                <button
                  className="outline-btn"
                  onClick={() => run("disableVoucher", { id: v.code })}
                >
                  Nonaktifkan
                </button>
              ) : (
                "Nonaktif"
              )}
            </div>
          ))}
      </section>
    );
  if (s === "banners" || s === "content") {
    const kind = s === "banners" ? "banner" : "faq";
    return (
      <section className="panel space-y-4">
        <form
          className="form-stack"
          onSubmit={(e) => {
            void run("publish", { ...values(e), kind });
          }}
        >
          <Input name="title" label="Judul" />
          <label>
            Isi
            <textarea required name="body" className="field" />
          </label>
          <button className="action">Terbitkan</button>
        </form>
        {content
          .filter((c) => c.kind === kind && c.active)
          .map((c) => (
            <div className="row" key={c.id}>
              {c.title}
              <button
                className="outline-btn"
                onClick={() => run("unpublish", { id: c.id })}
              >
                Tarik
              </button>
            </div>
          ))}
      </section>
    );
  }
  return (
    <section className="panel grid gap-4">
      {[
        ["merchants", "Komisi & verifikasi"],
        ["promotions", "Voucher"],
        ["banners", "Banner"],
        ["content", "FAQ"],
        ["finance", "Keuangan"],
        ["audit-logs", "Audit"],
      ].map(([path, title]) => (
        <Link className="outline-btn" key={path} href={"/admin/" + path}>
          {title}
        </Link>
      ))}
    </section>
  );
}
