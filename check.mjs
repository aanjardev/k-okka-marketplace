import assert from "node:assert/strict";
for (const [path, heading] of [
  ["/", "Belanja Sekarang"],
  ["/product/original", "Deskripsi Produk"],
  ["/cart", "Keranjang Belanja"],
  ["/checkout", "Pengiriman dan Pembayaran"],
  ["/orders", "Masuk untuk melanjutkan"],
  ["/chat", "Chat &amp; Pesan"],
  ["/admin", "Masuk untuk melanjutkan"],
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

// Check every page entry, including one concrete path for each dynamic route.
const { readdir } = await import("node:fs/promises");
const routes = (await readdir("src/app", { recursive: true }))
  .filter((name) => name.endsWith("page.tsx"))
  .map((name) => {
    const path =
      "/" +
      name
        .replace(/\/?page\.tsx$/, "")
        .replace("(store)/", "")
        .replace("(store)", "");
    return path
      .replace("[id]", path.includes("/products/") ? "original" : "KO-1024")
      .replace(
        "[slug]",
        path.includes("/categories/")
          ? "paket-duo"
          : path.includes("/store/")
            ? "k-okka-official"
            : "original",
      );
  });
for (const path of routes) {
  const response = await fetch("http://localhost:3000" + path);
  assert.equal(response.status, 200, path);
  const html = await response.text();
  assert.ok(!html.includes("NEXT_HTTP_ERROR_FALLBACK;404"), path);
  assert.ok(!html.includes("Halaman gagal dimuat"), path);
}
console.log(routes.length + " rute halaman merespons dengan sukses.");
