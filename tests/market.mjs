import assert from "node:assert/strict";
const origin = process.env.BETTER_AUTH_URL;
assert.ok(
  process.env.MARKET_MODE === "local" && origin === "http://localhost:3000",
);
async function client(name, retry = 0) {
  const headers = { origin, "Content-Type": "application/json" };
  const res = await fetch(origin + "/api/auth/sign-in/email", {
    method: "POST",
    headers,
    body: JSON.stringify({
      email: name + "@example.test",
      password: process.env.SEED_PASSWORD,
    }),
  });
  if (res.status === 429 && retry < 3) {
    await new Promise((r) => setTimeout(r, 12000));
    return client(name, retry + 1);
  }
  assert.equal(res.status, 200, name);
  headers.cookie = res.headers.get("set-cookie").split(";")[0];
  const api = async (payload, expected = 200) => {
    const r = await fetch(origin + "/api/market", {
      method: payload ? "POST" : "GET",
      headers,
      body: JSON.stringify(payload),
    });
    const response = await r.json();
    assert.equal(
      r.status,
      expected,
      (payload?.action ?? "snapshot") + ": " + (response.error ?? ""),
    );
    return response;
  };
  return Object.assign(api, { headers });
}
const [buyer, s1, s2, admin] = await Promise.all(
  ["buyer", "seller1", "seller2", "admin"].map((name) => client(name)),
);
const a = await buyer();
assert.equal(a.users.length, 0);
await buyer({ action: "suspend", id: a.user.id, suspended: true }, 403);
await s1({ action: "stock", id: "cokelat", stock: 1 }, 409);
const cart = ["original", "cokelat"];
for (const id of cart) await buyer({ action: "cart", id, qty: 1 });
const body = {
  action: "checkout",
  address: a.user.addresses[0].id,
  requestKey: crypto.randomUUID(),
  items: cart,
  expected: 94000,
  delivery: Object.fromEntries(
    ["k-okka-official", "bolu-pisang-bali"].map((store) => [
      store,
      { shipping: "Reguler", voucher: "", notes: "" },
    ]),
  ),
};
await buyer({ ...body, expected: 1 }, 409);
const { id } = await buyer(body);
assert.equal((await buyer(body)).id, id);
const pay = { action: "payment", id, result: "PAID" };
await s2(pay, 403);
await buyer({ ...pay, result: "FAILED" });
await buyer({ ...pay, result: "RETRY" });
await buyer(pay);
await buyer(pay);
const orders = (await buyer()).purchases.find((c) => c.id === id).orders;
assert.equal(orders.length, 2);
const x = orders.find((o) => o.storeId === "k-okka-official"),
  y = orders.find((o) => o.id !== x.id);
assert.ok(!(await s2()).orders.some((o) => o.id === x.id));
const cmd = (step, more = {}) => ({ action: "order", id: x.id, step, ...more });
await s2(cmd("PROCESSING"), 403);
await buyer(cmd("CANCELLED", { id: y.id }));
assert.equal(
  (await buyer()).purchases.find((c) => c.id === id).status,
  "PARTIAL",
);
await s1(cmd("PROCESSING"));
await s1(cmd("PACKED"));
await s1(cmd("SHIPPED", { text: "RESI-TEST" }));
await buyer(cmd("DELIVERED"));
await buyer(cmd("DONE"));
await buyer(cmd("DONE"), 403);
await buyer(
  cmd("review", { text: "Ulasan pengujian", rating: 5, line: x.lines[0].id }),
);
const seller = await s1();
assert.equal(seller.ledger.find((l) => l.orderId === x.id).amount, 22800);
const withdrawal = {
  action: "withdraw",
  amount: 10000,
  bank: "Contoh",
  requestKey: crypto.randomUUID(),
};
const firstWithdrawal = await s1(withdrawal);
assert.equal((await s1(withdrawal)).id, firstWithdrawal.id);
await s1({ ...withdrawal, amount: 11000 }, 409);
const w = (await s1()).withdrawals[0];
await admin({
  action: "settle",
  id: w.id,
  status: "REJECTED",
  proof: "Pengujian",
});
await admin(
  { action: "settle", id: w.id, status: "REJECTED", proof: "Pengujian" },
  409,
);
console.log(
  "Lulus: 4 akun, 2 toko, isolasi, validasi harga, idempotensi, pembayaran ulang, refund parsial, resi, ulasan, saldo dan penarikan",
);
const { readFile } = await import("node:fs/promises");
const upload = await fetch(origin + "/api/photo", {
  method: "POST",
  headers: {
    origin,
    cookie: buyer.headers.cookie,
    "content-type": "image/webp",
  },
  body: await readFile("public/images/original.webp"),
});
assert.equal(upload.status, 200);
const photo = (await upload.json()).id;
const chat = {
  action: "message",
  requestKey: crypto.randomUUID(),
  orderId: x.id,
  storeId: "k-okka-official",
  body: "Tes lampiran",
  photo,
};
const sent = await buyer(chat);
assert.equal((await buyer(chat)).id, sent.id);
await buyer({ ...chat, body: "Perubahan" }, 409);
await buyer({ ...chat, orderId: y.id }, 403);
await buyer(
  {
    action: "message",
    storeId: y.storeId,
    body: "Lintas toko",
    replyToId: sent.id,
  },
  403,
);
await s2({ action: "seen", id: a.user.id, seller: true, ids: [sent.id] });
assert.equal(
  (await buyer()).messages.find((m) => m.id === sent.id).read,
  false,
);
await s1({ action: "seen", id: a.user.id, seller: true, ids: [sent.id] });
assert.equal((await buyer()).messages.find((m) => m.id === sent.id).read, true);
const image = origin + "/images/" + photo + ".webp";
assert.equal((await fetch(image)).status, 404);
assert.equal((await fetch(image, { headers: s2.headers })).status, 404);
assert.equal((await fetch(image, { headers: s1.headers })).status, 200);
assert.equal((await fetch(image, { headers: buyer.headers })).status, 200);
console.log("Lulus: pembatasan lampiran privat");
await buyer({ action: "cart", id: "original", qty: 1 });
const dispute = (
  await buyer({
    ...body,
    items: ["original"],
    expected: 36000,
    requestKey: crypto.randomUUID(),
  })
).id;
await buyer({ ...pay, id: dispute });
const order = (await buyer()).purchases.find((c) => c.id === dispute).orders[0];
const step = (s, more = {}) => cmd(s, { id: order.id, ...more });
await s1(step("PROCESSING"));
await buyer(step("complaint", { text: "Produk tidak tersedia" }));
await s1(step("PACKED"), 403);
await s2(step("reply", { text: "Bukan toko saya" }), 403);
await s1(step("reply", { text: "Setuju pengembalian" }));
await admin(step("resolve", { refund: order.amount + 1 }), 403);
await admin(step("resolve", { refund: order.amount }));
await admin(step("resolve", { refund: order.amount }), 403);
const after = await buyer();
assert.equal(after.purchases.find((c) => c.id === dispute).status, "REFUNDED");
const stock = (data) =>
  data.products.flatMap((p) => p.variants).find((v) => v.id === "original")
    .stock;
assert.equal(stock(after), stock(a) - 1);
console.log("Lulus: sengketa sebelum pengiriman, refund dan pemulihan stok");
