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
    } else if (name === "seller1") {
      await page.goto("/");
      await page
        .locator("header")
        .getByRole("link", { name: "Masuk Seller" })
        .click();
      await expect(page).toHaveURL("/seller/login");
    } else await page.goto("/admin/login");
    await page.locator("[name=email]").fill(name + "@example.test");
    await page.locator("[name=pass]").fill(process.env.SEED_PASSWORD!);
    await page.locator("form button.action").click();
    await page.waitForURL(
      buyer ? "**/cart" : name === "seller1" ? "**/seller" : "**/admin",
    );
    if (buyer) {
      await page.goto("/product/original");
      await click("Beli langsung");
      await expect(page).toHaveURL(/checkout\?buy=original&qty=1/);
      await expect(page.getByText(/1 bungkus .* × 1/)).toBeVisible();
      const modal = page.getByRole("dialog");
      await page.getByLabel("Catatan untuk penjual").fill("Pesanan uji");
      await click("Ubah Alamat");
      await modal.getByText("Tambah alamat").click();
      await modal.getByText("Kantor", { exact: true }).click();
      await modal.getByLabel("Nama penerima").fill("Rani Pengujian");
      await modal.getByLabel("Nomor HP").fill("081234567890");
      await modal.getByRole("searchbox").fill("Kebon Jeruk Jakarta");
      await modal.getByRole("button", { name: /^Kebon Jeruk,/ }).click();
      await modal.getByLabel("Kode pos").fill("11530");
      await modal.getByLabel("Alamat lengkap").fill("Jalan Kantor No. 34");
      await modal.getByLabel("Catatan kurir").fill("Lobi depan");
      await modal.getByText("Simpan dan gunakan").click();
      await expect(modal).toHaveCount(0);
      await expect(page.getByText("Rani Pengujian")).toBeVisible();
      await expect(page.getByLabel("Catatan untuk penjual")).toHaveValue(
        "Pesanan uji",
      );
      await click("Ubah Alamat");
      await expect(
        modal.locator("section").filter({ hasText: "Rani Pengujian" }),
      ).not.toContainText("Utama");
      await modal.getByRole("searchbox").fill("Rani");
      await modal.getByText("Hapus", { exact: true }).click();
      await modal.getByRole("button", { name: "Hapus alamat" }).click();
      await modal.getByText("Gunakan alamat").click();
      await expect(modal).toHaveCount(0);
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
      const orderId = new URL(page.url()).pathname.split("/").at(-1)!;
      await expect(page.getByText("Ringkasan pembayaran")).toBeVisible();
      await click("Riwayat pesanan");
      await expect(
        page.locator("details[open]").getByText("Menunggu pembayaran"),
      ).toBeVisible();
      await click("Invoice");
      await expect(page.getByText("Cetak / PDF")).toBeVisible();
      await page.goto("/orders?status=diproses");
      const search = page.getByLabel("Cari pesanan");
      await search.fill(orderId);
      await expect(page.getByRole("article")).toHaveCount(1);
      await search.fill("pesanan tidak ada 99999");
      await expect(page.getByText("Pesanan tidak ditemukan")).toBeVisible();
      await click("Hapus pencarian");
      await expect(search).toHaveValue("");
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

test("pilihan masuk pelanggan dan seller", async ({ page }) => {
  await page.goto("/");
  const header = page.locator("header");
  for (const width of [320, 390, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(
      header.getByRole("link", { name: "Masuk Seller" }),
    ).toBeVisible();
    await expect(
      header.getByRole("link", { name: "Masuk Pelanggan" }),
    ).toBeVisible();
    expect(await header.evaluate((el) => el.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
  await header.getByRole("link", { name: "Masuk Pelanggan" }).click();
  await expect(
    page.getByRole("heading", { name: "Masuk Pelanggan" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Masuk sebagai seller" }).click();
  await expect(
    page.getByRole("heading", { name: "Masuk Seller" }),
  ).toBeVisible();
  await page.goto("/seller/orders");
  await page.getByRole("link", { name: "Masuk Seller" }).click();
  await page.getByText("Lupa kata sandi?").click();
  await page.getByText("Kembali ke halaman masuk").click();
  await expect(page).toHaveURL(/seller\/login\?next=%2Fseller%2Forders/);
});

test("tamu memilih wilayah tanpa menyimpan data penerima", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");
  await page.getByRole("button", { name: "Pilih alamat" }).click();
  const modal = page.getByRole("dialog");
  await modal.getByRole("searchbox").fill("Kebon Jeruk Jakarta");
  await modal.getByRole("button", { name: /^Kebon Jeruk,/ }).click();
  await modal.getByRole("button", { name: "Gunakan wilayah" }).click();
  await page.reload();
  await expect(
    page.getByText(/Kebon Jeruk, Kebon Jeruk/).first(),
  ).toBeVisible();
});

test("login bisa dicoba ulang setelah koneksi terputus", async ({ page }) => {
  expect(process.env.MARKET_MODE).toBe("local");
  expect(process.env.BETTER_AUTH_URL).toBe(origin);
  await page.goto("/login");
  const submit = page.locator("form button.action");
  await page.locator("[name=email]").fill("buyer@example.test");
  await page.locator("[name=pass]").fill(process.env.SEED_PASSWORD!);
  await page.route(
    "**/api/auth/sign-in/email",
    (route) => route.abort("connectionfailed"),
    { times: 1 },
  );
  await submit.click();
  await expect(page.locator("form").getByRole("alert")).toContainText(
    "Tidak dapat terhubung",
  );
  await submit.click();
  await page.waitForURL("**/account");
});

test("menu akun pembeli dan filter pesanan", async ({ page }) => {
  expect(process.env.MARKET_MODE).toBe("local");
  expect(process.env.BETTER_AUTH_URL).toBe(origin);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/login");
  await page.locator("[name=email]").fill("buyer@example.test");
  await page.locator("[name=pass]").fill(process.env.SEED_PASSWORD!);
  await page.locator("form button.action").click();
  await page.waitForURL("**/account");
  const main = page.getByRole("main");
  await main.getByRole("link", { name: /Dikirim/ }).click();
  await expect(page).toHaveURL(/orders\?status=dikirim$/);
  await expect(main.locator("nav [aria-current=page]:visible")).toContainText(
    "Dikirim",
  );
  await main.getByRole("link", { name: "Akun Saya" }).click();
  const nav = page.getByRole("navigation", { name: "Menu akun" });
  await nav.getByText("Pengaturan Akun").click();
  await nav.getByText("Alamat Pengiriman").click();
  await expect(page).toHaveURL(/account\/addresses$/);
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(nav.getByText("Alamat Pengiriman")).toBeVisible();
  await nav.getByText("Bantuan & Retur").click();
  await expect(nav.getByText("Pengembalian Dana")).toBeVisible();
  await nav.getByText("Aktivitas Belanja").click();
  await expect(nav.getByText("Toko Diikuti")).toBeVisible();
});
