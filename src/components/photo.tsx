"use client";
import { useState } from "react";
import Image from "next/image";
import { useMarket } from "./market";
export function Photo({ id }: { id: string | null }) {
  return id ? (
    <a href={"/images/" + id + ".webp"} target="_blank" rel="noreferrer">
      <Image
        alt="Lampiran"
        src={"/images/" + id + ".webp"}
        unoptimized
        width={96}
        height={96}
        className="rounded-xl"
      />
    </a>
  ) : null;
}
export function UploadPhoto({
  name = "photo",
  label = "Lampiran",
  visible = false,
  initial,
}: {
  name?: string;
  label?: string;
  visible?: boolean;
  initial?: string | null;
}) {
  const [id, set] = useState(initial ?? "");
  const [busy, start] = useState(false);
  const { say } = useMarket();
  return (
    <label className="grid min-w-0 gap-2 text-xs">
      {label} · {visible ? "Publik" : "Pribadi"} · Maks. 4 MB
      <input type="hidden" name={name} value={id} />
      <input
        className="field w-full"
        required={busy}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const form = e.target.form;
          start(true);
          const buttons = form?.querySelectorAll<HTMLButtonElement>(
            "button[type=submit], button:not([type])",
          );
          buttons?.forEach((b) => (b.disabled = true));
          try {
            const r = await fetch("/api/photo" + (visible ? "?public=1" : ""), {
              method: "POST",
              body: file,
            });
            if (!r.ok) throw Error();
            set((await r.json()).id);
          } catch {
            say("Unggah gagal. Periksa jenis dan ukuran gambar.");
          } finally {
            start(false);
            buttons?.forEach((b) => (b.disabled = false));
          }
        }}
      />
      {busy ? "Mengunggah…" : <Photo id={id} />}
    </label>
  );
}
