"use client";
import Link from "next/link";
export default function ErrorView({ retry }: { retry: () => void }) {
  return (
    <main className="desk">
      <section className="panel grid justify-items-center gap-4">
        <h1 className="heading">500 · Halaman gagal dimuat</h1>
        <button className="action" onClick={retry}>
          Coba lagi
        </button>
        <Link href="/">Kembali ke beranda</Link>
      </section>
    </main>
  );
}
