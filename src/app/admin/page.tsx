import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  LayoutDashboard,
  Package,
  ShoppingBag,
  Store,
  Wallet,
} from "lucide-react";
import { products, rupiah } from "@/lib/catalog";

export const metadata = { title: "Dashboard Admin | K-OkkA" };

const orders = [
  ["Dewi Putri", "Diproses"],
  ["Budi Santoso", "Dikirim"],
  ["Rina Wijaya", "Diproses"],
  ["Ayu Lestari", "Selesai"],
];

export default function Admin() {
  return (
    <div className="min-h-screen md:grid md:grid-cols-[240px_1fr]">
      <aside className="bg-[#102a30] p-5 text-white md:p-7">
        <div className="mb-6 flex items-center gap-3 text-xl font-extrabold">
          <Store />
          K-OkkA
        </div>
        <nav className="flex flex-wrap gap-4 text-sm font-semibold md:flex-col">
          <a
            href="#dashboard"
            className="flex items-center gap-2 text-teal-300"
          >
            <LayoutDashboard size={18} />
            Dashboard
          </a>
          <a href="#pesanan" className="flex items-center gap-2">
            <ShoppingBag size={18} />
            Pesanan
          </a>
          <a href="#produk" className="flex items-center gap-2">
            <Package size={18} />
            Produk
          </a>
          <Link
            href="/"
            className="flex items-center gap-2 text-teal-100 md:mt-10"
          >
            <ArrowLeft size={18} />
            Kembali ke toko
          </Link>
        </nav>
      </aside>
      <main id="dashboard" className="min-w-0 p-5 md:p-10">
        <p className="text-sm font-bold text-primary">Admin · Data contoh</p>
        <h1 className="mt-2 text-3xl font-extrabold">Ringkasan hari ini</h1>
        <div className="my-7 grid gap-4 lg:grid-cols-3">
          {[
            {
              label: "Nilai pesanan",
              value: rupiah(
                orders.reduce((sum, _, i) => sum + products[i].price, 0),
              ),
              Icon: Wallet,
            },
            { label: "Pesanan masuk", value: orders.length, Icon: ShoppingBag },
            { label: "Produk aktif", value: products.length, Icon: Package },
          ].map(({ label, value, Icon }) => (
            <div key={label} className="rounded-2xl border bg-white p-5">
              <div className="flex justify-between text-sm text-slate-600">
                {label}
                <Icon className="text-primary" />
              </div>
              <p className="mt-3 text-2xl font-bold">{value}</p>
            </div>
          ))}
        </div>
        <section id="pesanan" className="rounded-2xl border bg-white p-5">
          <h2 className="mb-4 text-xl font-bold">Pesanan terbaru</h2>
          <div className="overflow-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  {["Pesanan", "Pembeli", "Produk", "Total", "Status"].map(
                    (h) => (
                      <th className="p-3" key={h}>
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {orders.map(([buyer, status], i) => (
                  <tr className="border-t" key={buyer}>
                    <td className="p-3 font-bold">#KO-{1024 - i}</td>
                    <td className="p-3">{buyer}</td>
                    <td className="p-3">{products[i].name}</td>
                    <td className="p-3">{rupiah(products[i].price)}</td>
                    <td className="p-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${status === "Diproses" ? "bg-orange-100 text-orange-800" : status === "Dikirim" ? "bg-sky-100 text-sky-800" : "bg-teal-100 text-teal-800"}`}
                      >
                        {status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section id="produk" className="mt-7">
          <h2 className="mb-4 text-xl font-bold">Produk aktif</h2>
          <div className="grid gap-3 lg:grid-cols-2">
            {products.map((p) => (
              <div
                key={p.image}
                className="flex items-center gap-4 rounded-xl border bg-white p-3"
              >
                <Image
                  src={`/images/${p.image}.webp`}
                  alt=""
                  width={64}
                  height={64}
                  className="rounded-lg"
                />
                <div className="text-sm font-semibold">
                  {p.name}
                  <p className="mt-1 text-primary">{rupiah(p.price)}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
