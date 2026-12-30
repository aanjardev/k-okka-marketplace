import assert from "node:assert/strict";
for (const [path, heading] of [
  ["/", "FLASH SALE"],
  ["/product/original", "Deskripsi Produk"],
  ["/cart", "Keranjang Belanja"],
  ["/checkout", "Pengiriman dan Pembayaran"],
  ["/orders/KO-1024", "Status Riwayat Pelacakan"],
  ["/chat", "Chat &amp; Pesan"],
  ["/admin", "Daftar Pesanan"],
]) {
  const page = await fetch("http://localhost:3000" + path);
  assert.equal(page.status, 200, path);
  const html = await page.text();
  assert.ok(html.includes(heading), path);
}

const catalog = await (await fetch("http://localhost:3000/")).text();
const links = [
  ...new Set(
    [...catalog.matchAll(/href="(\/product\/[a-z-]+)"/g)].map(
      (match) => match[1],
    ),
  ),
];
assert.equal(links.length, 10);
assert.equal((catalog.match(/<article /g) || []).length, 10);
for (const path of links) {
  const page = await fetch("http://localhost:3000" + path);
  assert.equal(page.status, 200, path);
  assert.ok((await page.text()).includes("Harga Grosir"), path);
}
console.log("7 halaman dan 10 detail produk lulus pemeriksaan.");
