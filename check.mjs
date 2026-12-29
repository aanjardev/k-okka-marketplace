import assert from "node:assert/strict";
for (const [path, heading] of [
  ["/", "Flash Sale"],
  ["/admin", "Pesanan terbaru"],
]) {
  const page = await fetch("http://localhost:3000" + path);
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.ok(
    html.includes(heading) && html.includes("Bolu Pisang Cokelat Original"),
    path,
  );
}
