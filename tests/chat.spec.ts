import "dotenv/config";
import { test, expect, type Page } from "@playwright/test";
const baseURL = process.env.BETTER_AUTH_URL!;
test.use({
  baseURL,
  launchOptions: { executablePath: process.env.CHROME_PATH },
});
test("chat produk, balasan seller, lampiran dan status dibaca", async ({
  page,
  browser,
}) => {
  test.setTimeout(90000);
  expect(process.env.MARKET_MODE).toBe("local");
  expect(baseURL).toMatch(/^http:\/\/localhost:\d+$/);
  const other = await browser.newPage({
    baseURL,
    viewport: { width: 1330, height: 820 },
  });
  async function login(p: Page, name: string) {
    await p.goto(name === "buyer" ? "/login" : "/seller/login");
    await p.locator("[name=email]").fill(name + "@example.test");
    await p.locator("[name=pass]").fill(process.env.SEED_PASSWORD!);
    await p.locator("form button.action").click();
    await p.waitForURL(name === "buyer" ? "**/account" : "**/seller");
  }
  await page.setViewportSize({ width: 390, height: 820 });
  await login(page, "buyer");
  await page.goto("/chat");
  const newChat = page.getByRole("button", { name: "Chat baru" });
  const picker = page.getByRole("dialog", { name: "Chat baru" });
  const shop = picker.getByRole("button", { name: /K-OkkA Official/ });
  await newChat.click();
  await expect(picker).toBeVisible();
  const find = picker.getByRole("searchbox");
  await find.fill("tak-ada-toko-ini");
  await expect(picker.getByRole("status")).toHaveText("Toko tidak ditemukan");
  await find.fill("okka official");
  await shop.click();
  await expect(picker).not.toBeVisible();
  await expect(page).toHaveURL(/chat\?store=k-okka-official$/);
  const first = "Halo toko " + Date.now();
  await page.getByLabel("Tulis pesan").fill(first);
  await page.getByRole("button", { name: "Kirim", exact: true }).click();
  await expect(page.getByRole("log").getByText(first)).toBeVisible({
    timeout: 12000,
  });
  await page.setViewportSize({ width: 1280, height: 800 });
  await newChat.click();
  await expect(find).toHaveValue("");
  await expect(shop).toContainText("Lanjutkan");
  await shop.click();
  await expect(page.getByRole("log").getByText(first)).toBeVisible();
  await page.setViewportSize({ width: 390, height: 820 });
  await page.goto("/product/original");
  await page
    .getByRole("link", { name: "Chat Penjual", exact: true })
    .first()
    .click();
  await expect(page).toHaveURL(/chat\?store=k-okka-official&product=original/);
  const text = "Masih tersedia? " + Date.now();
  const log = page.getByRole("log");
  const send = (p: Page) =>
    p.getByRole("button", { name: "Kirim", exact: true }).click();
  await page.getByLabel("Tulis pesan").fill(text);
  await send(page);
  await expect(log.getByText(text, { exact: true })).toBeVisible({
    timeout: 12000,
  });
  await expect(
    log.getByRole("link", { name: /Bolu Pisang/ }).last(),
  ).toBeVisible();
  await login(other, "seller1");
  await other.goto("/seller/chat");
  await other.getByText("Belum dibaca", { exact: true }).click();
  await other
    .getByRole("navigation", { name: "Daftar percakapan" })
    .getByText(text)
    .click();
  await expect(other.getByRole("log").getByText(first)).toBeVisible();
  await other.getByRole("button", { name: "Balas pesan" }).last().click();
  const answer = "Masih tersedia, Kak. " + Date.now();
  await other.getByLabel("Tulis pesan").fill(answer);
  await send(other);
  await expect(log.getByText(answer).last()).toBeVisible({
    timeout: 12000,
  });
  await expect(log.getByText("Dibaca").last()).toBeVisible({ timeout: 10000 });
  await page
    .locator('form input[type="file"]')
    .setInputFiles("public/images/brand.webp");
  await expect(page.getByAltText("Pratinjau lampiran")).toBeVisible();
  const photos = other.getByRole("log").getByAltText("Buka lampiran");
  const before = await photos.count();
  await send(page);
  await expect(photos).toHaveCount(before + 1, { timeout: 12000 });
  await expect
    .poll(() =>
      other
        .getByAltText("Buka lampiran")
        .last()
        .evaluate((el) => (el as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0);
  await other.setViewportSize({ width: 375, height: 800 });
  await expect(other.getByLabel("Tulis pesan")).toBeInViewport();
  await expect(page.getByLabel("Tulis pesan")).toBeInViewport();
  await page.getByRole("button", { name: "Cari dalam chat" }).click();
  await page.getByLabel("Cari isi pesan").fill(text);
  await expect(log.getByText(answer)).toHaveCount(0);
  await page.getByRole("button", { name: "Kembali ke percakapan" }).click();
  await expect(page.getByLabel("Cari percakapan")).toBeVisible();
  await other.close();
});
