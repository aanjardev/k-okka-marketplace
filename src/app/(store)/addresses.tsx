"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  MapPin,
  Plus,
  Search,
  X,
  CheckCircle2,
  House,
  Store,
} from "@/components/icons";
import { useMarket, type MarketData } from "@/components/market";
import { useDraft } from "@/lib/draft";
import { complete, type Region } from "@/lib/address";

type Saved = NonNullable<MarketData["user"]>["addresses"][number];
export function useDestination() {
  const { user } = useMarket();
  const [selected, select] = useDraft(
    "destination-" + (user?.id ?? "guest"),
    "",
  );
  const [area, setArea] = useDraft<Region | null>("guest-area", null);
  const addresses = user?.addresses ?? [];
  const address =
    addresses.find((a) => a.id === selected) ??
    addresses.find((a) => a.main) ??
    addresses[0];
  return { address, select, area, setArea, addresses };
}

function AreaSearch({
  value,
  onChange,
}: {
  value: Region | null;
  onChange: (region: Region | null) => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Region[]>([]);
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (query.trim().length < 3) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const r = await fetch(
          "/api/regions?q=" + encodeURIComponent(query.trim()),
          { signal: controller.signal },
        );
        if (!r.ok) throw Error();
        const rows: Region[] = await r.json();
        if (controller.signal.aborted) return;
        setResults(rows);
        setStatus(
          rows.length
            ? ""
            : "Wilayah tidak ditemukan. Coba nama desa atau kecamatan lain.",
        );
      } catch {
        if (!controller.signal.aborted)
          setStatus("Wilayah gagal dimuat. Coba lagi.");
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);
  return (
    <div className="space-y-2 text-sm">
      {value ? (
        <div className="line rounded-xl bg-mint/20 p-3">
          <MapPin className="text-primary" />
          <span className="flex-1">{value.name}</span>
          <button
            type="button"
            className="font-bold text-primary"
            onClick={() => onChange(null)}
          >
            Ganti
          </button>
        </div>
      ) : (
        <>
          <label>
            Wilayah
            <input
              type="search"
              className="field w-full"
              maxLength={80}
              value={query}
              autoComplete="off"
              placeholder="Cari desa, kelurahan, atau kecamatan"
              onKeyDown={(e) => {
                if (e.key === "Enter") e.preventDefault();
              }}
              onChange={(e) => {
                setQuery(e.target.value);
                setResults([]);
                setStatus(
                  e.target.value.trim().length >= 3 ? "Mencari wilayah…" : "",
                );
              }}
            />
          </label>
          {status && (
            <p role="status" className="muted">
              {status}
            </p>
          )}
          {results.length === 20 && (
            <p className="muted">
              Tambahkan nama kota atau kecamatan untuk mempersempit hasil.
            </p>
          )}
          {results.length > 0 && (
            <div className="max-h-48 divide-y overflow-auto overscroll-contain rounded-xl border border-surface-high">
              {results.map((r) => (
                <button
                  key={r.code}
                  type="button"
                  className="block w-full p-3 text-left hover:bg-mint/20 focus:bg-mint/20"
                  onClick={() => {
                    onChange(r);
                    setResults([]);
                    setQuery("");
                  }}
                >
                  {r.name}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function AddressSummary({ entry: a }: { entry: Saved }) {
  return (
    <div className="min-w-0 space-y-1 text-sm wrap-anywhere">
      <div className="line flex-wrap font-bold text-primary">
        {a.label === "Rumah" ? (
          <House />
        ) : a.label === "Kantor" ? (
          <Store />
        ) : (
          <MapPin />
        )}
        {a.label}
        {a.main && (
          <span className="rounded-md bg-mint/40 px-2 text-xs">Utama</span>
        )}
      </div>
      <p>
        <b>{a.recipient}</b>
        {a.phone && " · " + a.phone}
      </p>
      <p>{a.detail}</p>
      {a.region && (
        <p className="text-subtle">
          {a.region} {a.postal}
        </p>
      )}
      {a.notes && (
        <p className="text-xs text-subtle">Catatan kurir · {a.notes}</p>
      )}
      {!complete(a) && (
        <p className="text-xs font-semibold text-destructive">
          Lengkapi alamat sebelum checkout
        </p>
      )}
    </div>
  );
}

function Modal({
  title,
  close,
  children,
  busy,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  busy: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  useEffect(() => {
    ref.current?.scrollTo(0, 0);
  }, [title]);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className="m-auto scroll-py-24 max-h-[90dvh] w-[min(94vw,600px)] max-w-none overflow-auto overscroll-contain rounded-2xl bg-white p-0 text-sm shadow-xl max-sm:mb-0 max-sm:w-full max-sm:rounded-b-none"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <div className="row sticky top-0 z-10 border-b border-surface-high bg-white px-5 py-3">
        <h2 className="heading">{title}</h2>
        <button
          disabled={busy}
          type="button"
          className="rounded-full bg-surface-low p-2"
          aria-label="Tutup"
          onClick={close}
        >
          <X />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  );
}

type View = "list" | "create" | "edit" | "delete";
export function AddressBook({
  manage = false,
  children,
  disabled = false,
}: {
  manage?: boolean;
  children?: ReactNode;
  disabled?: boolean;
}) {
  const { user, run } = useMarket();
  const router = useRouter();
  const { address, addresses, select, area, setArea } = useDestination();
  const [view, setView] = useState<View | null>(null);
  const [entry, setEntry] = useState<Saved>();
  const [region, setRegion] = useState<Region | null>(null);
  const [label, setLabel] = useState("Rumah");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const editing = view === "edit" || view === "create";
  function open(mode: View | null, a?: Saved) {
    setEntry(a);
    setView(mode);
    setError("");
    setQuery("");
    setLabel(a?.label ?? "Rumah");
    setRegion(
      a?.village ? { code: a.village, name: a.region } : a ? null : area,
    );
  }
  function back() {
    open(manage ? null : "list");
  }
  function choose(a: Saved) {
    if (!complete(a)) return open("edit", a);
    select(a.id);
    open(null);
  }
  async function submit(action: string, a?: Saved, fields: object = {}) {
    if (busy) return;
    setBusy(true);
    setError("");
    const id = await run(
      action,
      { id: a?.id, version: a?.version, ...fields },
      "",
      setError,
    );
    setBusy(false);
    if (!id) return;
    if (action === "address") {
      if (!manage) select(id);
      setArea(null);
      open(null);
    } else if (action === "removeAddress") {
      if (a?.id === address?.id) select("");
      back();
    }
  }
  const filtered = addresses.filter((a) =>
    [a.recipient, a.phone, a.label, a.detail, a.region, a.postal]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const alert = error && (
    <p className="text-sm font-semibold text-destructive" role="alert">
      {error}
    </p>
  );
  const list = (
    <div className="grid min-w-0 gap-4">
      <div className="flex flex-wrap gap-3">
        {addresses.length > 1 && (
          <label className="line min-w-0 flex-1 rounded-xl bg-surface-low px-3">
            <Search />
            <input
              className="min-w-0 flex-1 py-3 outline-none"
              type="search"
              aria-label="Cari alamat"
              placeholder="Cari alamat"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        )}
        <button
          type="button"
          className="action"
          disabled={busy}
          onClick={() => open("create")}
        >
          <Plus />
          Tambah alamat
        </button>
      </div>
      {!view && alert}
      {!filtered.length && (
        <p className="py-4 text-center text-subtle">
          {addresses.length
            ? "Alamat tidak ditemukan"
            : "Belum ada alamat tersimpan"}
        </p>
      )}
      {filtered.map((a) => {
        const selected = a.id === address?.id;
        return (
          <section
            key={a.id}
            className={`rounded-2xl border p-4 ${selected ? "border-primary bg-mint/10" : "border-surface-high bg-white"}`}
          >
            <div className="flex justify-between gap-2">
              <AddressSummary entry={a} />
              {selected && (
                <span className="line h-fit shrink-0 text-xs font-bold text-primary">
                  <CheckCircle2 />
                  Dipilih
                </span>
              )}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-surface-high pt-3 text-xs font-bold text-primary">
              <button
                type="button"
                disabled={busy}
                onClick={() => open("edit", a)}
              >
                Edit
              </button>
              {!a.main && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => submit("primaryAddress", a)}
                >
                  Jadikan utama
                </button>
              )}
              <button
                type="button"
                className="text-destructive"
                disabled={busy}
                onClick={() => open("delete", a)}
              >
                Hapus
              </button>
              {(!selected || !manage || !complete(a)) && (
                <button
                  type="button"
                  disabled={busy}
                  className="action ml-auto"
                  onClick={() => choose(a)}
                >
                  {!complete(a)
                    ? "Lengkapi"
                    : selected
                      ? "Gunakan alamat"
                      : "Pilih"}
                </button>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
  return (
    <>
      {manage ? (
        list
      ) : (
        <button
          type="button"
          disabled={disabled}
          onClick={() => open(user && !addresses.length ? "create" : "list")}
          className="shrink-0 font-bold text-primary hover:underline"
        >
          {children}
        </button>
      )}
      {view && (
        <Modal
          busy={busy}
          title={
            !user
              ? "Wilayah pengiriman"
              : view === "list"
                ? "Pilih alamat"
                : view === "delete"
                  ? "Hapus alamat?"
                  : view === "create"
                    ? "Tambah alamat"
                    : "Edit alamat"
          }
          close={() => open(null)}
        >
          {!user ? (
            <div className="form-stack">
              <AreaSearch value={region} onChange={setRegion} />
              <button
                className="action"
                disabled={!region}
                onClick={() => {
                  setArea(region);
                  open(null);
                }}
              >
                Gunakan wilayah
              </button>
              <button
                className="outline-btn"
                onClick={() => {
                  if (region) setArea(region);
                  open(null);
                  sessionStorage.setItem("next", "/account/addresses");
                  router.push("/login");
                }}
              >
                Masuk untuk menyimpan alamat
              </button>
            </div>
          ) : view === "list" ? (
            list
          ) : view === "delete" && entry ? (
            <div className="space-y-4">
              <AddressSummary entry={entry} />
              {entry.main && addresses.length > 1 && (
                <p>
                  Alamat utama akan beralih ke{" "}
                  {addresses.find((a) => a.id !== entry.id)?.label}.
                </p>
              )}
              <div className="row">
                <button disabled={busy} className="outline-btn" onClick={back}>
                  Batal
                </button>
                <button
                  disabled={busy}
                  className="action bg-destructive"
                  onClick={() => submit("removeAddress", entry)}
                >
                  Hapus alamat
                </button>
              </div>
            </div>
          ) : (
            editing && (
              <form
                className="form-stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  const phone = String(
                    new FormData(e.currentTarget).get("phone"),
                  )
                    .replace(/[ ()-]/g, "")
                    .replace(/^\+?62/, "0");
                  if (!/^08\d{8,11}$/.test(phone)) {
                    setError(
                      "Gunakan nomor HP Indonesia yang diawali 08 atau +628, sepanjang 10–13 digit.",
                    );
                    return;
                  }
                  if (!region) {
                    setError("Pilih kelurahan atau desa dari hasil pencarian.");
                    return;
                  }
                  const data = new FormData(e.currentTarget);
                  void submit("address", entry, {
                    ...Object.fromEntries(data),
                    label,
                    village: region.code,
                    main: data.has("main"),
                  });
                }}
              >
                <div className="space-y-2">
                  <label>
                    Label alamat
                    <input
                      className="field"
                      required
                      maxLength={32}
                      value={label}
                      onChange={(e) => setLabel(e.target.value)}
                      placeholder="Contoh: Rumah orang tua"
                    />
                  </label>
                  <div className="line">
                    {["Rumah", "Kantor", "Kos"].map((l) => (
                      <button
                        key={l}
                        type="button"
                        aria-pressed={label === l}
                        className="chip"
                        onClick={() => setLabel(l)}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label>
                    Nama penerima
                    <input
                      className="field"
                      name="recipient"
                      required
                      minLength={2}
                      maxLength={80}
                      autoComplete="shipping name"
                      defaultValue={entry?.recipient || user.name}
                    />
                  </label>
                  <label>
                    Nomor HP
                    <input
                      className="field"
                      type="tel"
                      name="phone"
                      required
                      maxLength={24}
                      autoComplete="shipping tel"
                      placeholder="081234567890"
                      defaultValue={entry?.phone || user.phone}
                    />
                  </label>
                </div>
                <AreaSearch value={region} onChange={setRegion} />
                <label>
                  Kode pos
                  <input
                    className="field"
                    required
                    key={region?.code ?? ""}
                    name="postal"
                    autoComplete="shipping postal-code"
                    inputMode="numeric"
                    maxLength={5}
                    pattern="[1-9][0-9]{4}"
                    title="Kode pos 5 digit"
                    defaultValue={
                      region?.code === entry?.village
                        ? (entry?.postal ?? "")
                        : ""
                    }
                  />
                </label>
                <label>
                  Alamat lengkap
                  <textarea
                    className="field resize-y"
                    name="detail"
                    autoComplete="shipping street-address"
                    required
                    minLength={8}
                    maxLength={500}
                    defaultValue={entry?.detail}
                    placeholder="Nama jalan, nomor rumah, RT/RW"
                  />
                </label>
                <label>
                  Catatan kurir (opsional)
                  <input
                    className="field"
                    name="notes"
                    maxLength={180}
                    defaultValue={entry?.notes}
                    placeholder="Patokan atau petunjuk akses"
                  />
                </label>
                {!!addresses.length && !entry?.main && (
                  <label className="flex! items-center">
                    <input
                      type="checkbox"
                      name="main"
                      className="size-4 accent-primary"
                    />
                    Jadikan alamat utama
                  </label>
                )}
                <div className="sticky bottom-0 space-y-2 border-t border-surface-high bg-white py-3">
                  {alert}
                  <div className="row">
                    <button
                      type="button"
                      disabled={busy}
                      className="outline-btn"
                      onClick={back}
                    >
                      Batal
                    </button>
                    <button className="action" disabled={busy}>
                      {busy
                        ? "Menyimpan…"
                        : manage
                          ? "Simpan alamat"
                          : "Simpan dan gunakan"}
                    </button>
                  </div>
                </div>
              </form>
            )
          )}
          {!editing && alert}
        </Modal>
      )}
    </>
  );
}
