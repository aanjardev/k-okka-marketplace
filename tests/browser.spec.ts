import "dotenv/config";
import { test, expect } from "@playwright/test";
const origin = "http://localhost:3000";
test.use({
  baseURL: origin,
  launchOptions: { executablePath: process.env.CHROME_PATH },
});
for (const name of ["buyer", "seller1", "admin"]) {
  test(name, async ({ page }) => {
    expect(process.env.MARKET_MODE).toBe("local");
    expect(process.env.BETTER_AUTH_URL).toBe(origin);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const buyer = name === "buyer";
    await page.setViewportSize({ width: buyer ? 390 : 1340, height: 844 });
    const click = (label: string) =>
      page.getByText(label, { exact: true }).first().click();
    if (buyer) {
      await page.goto("/products");
      await page
        .getByRole("button", {
          name: "Tambah Bolu Pisang Cokelat Original",
          exact: true,
        })
        .click();
      await expect
        .poll(() => page.evaluate(() => sessionStorage.getItem("kokka:guest")))
        .toContain("original");
      await page.goto("/cart");
      await click("Masuk untuk checkout");
    } else await page.goto("/login");
    await page.locator("[name=email]").fill(name + "@example.test");
    await page.locator("[name=pass]").fill(process.env.SEED_PASSWORD!);
    await page.locator("form button.action").click();
    await page.waitForURL(buyer ? "**/cart" : "**/account");
    if (buyer) {
      await page.goto("/product/original");
      await click("Beli langsung");
      await expect(page).toHaveURL(/checkout\?buy=original&qty=1/);
      await expect(page.getByText(/1 bungkus .* × 1/)).toBeVisible();
      await click("Buat pesanan");
      await page.waitForURL("**/payment/*");
      await page.goto("/cart");
      await expect(page.getByText(/1 bungkus .* × 1/)).toBeVisible();
      await click("Lanjut Checkout");
      await click("Buat pesanan");
      await click("Simulasikan berhasil");
      await page.waitForURL("**/success");
      await click("Detail pesanan");
      await expect(page).toHaveURL(/\/orders\/.+/);
    }
    for (const url of buyer
      ? ["/", "/products", "/orders", "/chat", "/product/original"]
      : name === "admin"
        ? ["/admin", "/admin/merchants", "/admin/finance"]
        : [
            "/seller",
            "/seller/products/create",
            "/seller/orders",
            "/seller/wallet",
          ]) {
      await page.goto(url);
      await expect(page.locator("h1").first()).toBeVisible();
      await expect(page.getByText(/403 · Akses terbatas/)).toHaveCount(0);
      expect(
        await page.evaluate(() => document.body.scrollWidth),
        url,
      ).toBeLessThanOrEqual(page.viewportSize()!.width);
    }
    expect(errors).toEqual([]);
  });
}
