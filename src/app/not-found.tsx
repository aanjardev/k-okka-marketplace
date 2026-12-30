import Link from "next/link";
export default function Missing() {
  return (
    <main className="desk">
      <section className="panel grid justify-items-center gap-5 py-16">
        <b className="text-6xl text-brand">404</b>
        <h1 className="heading">Halaman tidak ditemukan</h1>
        <p>Periksa kembali tautan atau temukan produk lain.</p>
        <Link className="action" href="/">
          Kembali ke beranda
        </Link>
      </section>
    </main>
  );
}
