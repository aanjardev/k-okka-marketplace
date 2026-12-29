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
