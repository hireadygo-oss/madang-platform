import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const width of [360, 375, 390, 430, 768, 1440]) {
  test(`guest journey ${width}px uses no order API`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width, height: 800 } });
    const page = await context.newPage();
    const errors: string[] = [];
    let orderRequests = 0;
    page.on("pageerror", (error) => errors.push(error.name));
    page.on("request", (request) => {
      if (new URL(request.url()).pathname === "/api/orders") orderRequests++;
    });
    try {
      await page.goto("/");
      await expect(page.getByRole("heading", { name: "Lagi cari makanan apa hari ini?" })).toBeVisible();
      await expect(page.locator("body")).toHaveJSProperty("scrollWidth", width);
      await page.getByRole("searchbox", { name: "Cari makanan" }).fill("nasi uduk");
      await expect(page.getByRole("heading", { name: "Nasi Uduk Original" })).toBeVisible();
      await page.getByRole("searchbox", { name: "Cari makanan" }).fill("");
      await page.getByRole("button", { name: "Makanan Berat" }).click();
      await expect(page.getByRole("heading", { name: "Telur Balado" })).toHaveCount(0);
      await page.getByRole("button", { name: "Lihat detail dan pilih" }).first().click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.getByLabel("Telur tambahan").check();
      await page.getByRole("button", { name: "Tambah jumlah" }).click();
      await expect(page.getByRole("button", { name: /Tambah · Rp 26.000/ })).toBeVisible();
      await page.getByRole("button", { name: /Tambah · Rp 26.000/ }).click();
      await page.getByRole("button", { name: /Buka keranjang/ }).click();
      await expect(page.getByRole("dialog")).toContainText("Rp 26.000");
      await page.getByRole("button", { name: "Kurangi Nasi Uduk Original" }).click();
      await expect(page.getByRole("dialog")).toContainText("Rp 13.000");
      await page.getByRole("button", { name: "Tambah Nasi Uduk Original" }).click();
      await expect(page.getByRole("dialog")).toContainText("Rp 26.000");
      await page.getByRole("button", { name: "Lanjut checkout" }).click();
      await page.getByRole("button", { name: "Selesaikan simulasi" }).click();
      await expect(page.getByLabel("Nama panggilan")).toBeFocused();
      await page.getByLabel("Nama panggilan").fill("Responden Uji");
      await page.getByLabel("Lokasi pickup").selectOption({ label: "Lobby utama" });
      await page.getByRole("button", { name: "Selesaikan simulasi" }).click();
      await expect(page.locator("p.demo-success")).toBeVisible();
      await expect(page.getByRole("link", { name: "Isi Kuesioner" })).toHaveAttribute("href", /\/viewform$/);
      expect(orderRequests).toBe(0);
      expect(errors).toEqual([]);
    } finally { await context.close(); }
  });
}

test("browser Back returns from detail and checkout", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Lihat detail dan pilih" }).first().click();
  await page.goBack();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "Lihat detail dan pilih" }).first().click();
  await page.getByRole("button", { name: /Tambah · Rp 8.000/ }).click();
  await page.getByRole("button", { name: /Buka keranjang/ }).click();
  await page.getByRole("button", { name: "Lanjut checkout" }).click();
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Keranjang kamu" })).toBeVisible();
  await page.getByRole("button", { name: "Hapus" }).click();
  await expect(page.getByText("Keranjang masih kosong")).toBeVisible();
});

test("mobile home has no critical accessibility violations", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.filter((violation) => ["critical", "serious"].includes(violation.impact || ""))).toEqual([]);
});
