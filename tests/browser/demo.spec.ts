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
      if (width < 700) {
        await expect(page.getByRole("button", { name: /Lihat Keranjang · 2 item · Rp 26.000/ })).toBeVisible();
      } else {
        await expect(page.getByRole("button", { name: /Lihat Keranjang/ })).toBeHidden();
      }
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

test("mobile sticky cart bar, toast, and quick add-to-cart without popstate race", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const stickyButton = page.getByRole("button", { name: /Lihat Keranjang/ });
  await expect(stickyButton).toHaveCount(0);

  await page.getByRole("button", { name: "Lihat detail dan pilih" }).first().click();
  await page.getByLabel("Telur tambahan").check();
  await page.getByRole("button", { name: "Tambah jumlah" }).click();
  await page.getByRole("button", { name: /Tambah · Rp 26.000/ }).click();

  await expect(page.locator(".demo-toast")).toContainText("Ditambahkan ke keranjang");
  await expect(stickyButton).toBeVisible();
  await expect(stickyButton).toContainText("Lihat Keranjang · 2 item · Rp 26.000");
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);

  // Immediately tap sticky cart right after addToCart (tests popstate race fix)
  await stickyButton.click();
  await page.waitForTimeout(250);
  await expect(page.getByRole("heading", { name: "Keranjang kamu" })).toBeVisible();
  await expect(page.getByRole("dialog")).toContainText("Rp 26.000");

  // Browser Back returns naturally from cart to browse, sticky bar stays visible
  await page.goBack();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(stickyButton).toBeVisible();

  // Removing all items hides sticky cart bar
  await stickyButton.click();
  await page.getByRole("button", { name: "Hapus" }).click();
  await page.getByRole("button", { name: "Kembali ke menu" }).click();
  await expect(stickyButton).toHaveCount(0);
});

test("search form submits on Enter without page reload and focuses menu", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.evaluate(() => {
    (window as Window & { __madangNoReload?: boolean }).__madangNoReload = true;
  });

  const searchForm = page.getByRole("search");
  await expect(searchForm).toBeVisible();
  const searchInput = searchForm.getByRole("searchbox", { name: "Cari makanan" });
  await searchInput.fill("kuning");
  await searchInput.press("Enter");

  await expect(searchInput).toHaveValue("kuning");
  await expect(page.getByRole("heading", { name: "Mau makan apa?" })).toBeFocused();
  await expect(page.getByRole("heading", { name: "Nasi Kuning Original" })).toBeVisible();
  await expect(page.evaluate(() => (window as Window & { __madangNoReload?: boolean }).__madangNoReload)).resolves.toBe(true);
});

test("body scroll is locked while sheet is open and restored on close", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const firstDetailButton = page.getByRole("button", { name: "Lihat detail dan pilih" }).first();
  await firstDetailButton.scrollIntoViewIfNeeded();
  const beforeScrollY = await page.evaluate(() => window.scrollY);
  expect(beforeScrollY).toBeGreaterThan(0);

  await firstDetailButton.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  const lockedStyles = await page.evaluate(() => {
    window.scrollBy(0, 120);
    return {
      bodyPosition: document.body.style.position,
      bodyOverflow: document.body.style.overflow,
      htmlOverflow: document.documentElement.style.overflow,
      bodyTop: document.body.style.top,
    };
  });
  expect(lockedStyles).toEqual({
    bodyPosition: "fixed",
    bodyOverflow: "hidden",
    htmlOverflow: "hidden",
    bodyTop: `-${beforeScrollY}px`,
  });

  await page.getByRole("button", { name: "Kembali ke menu" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const afterClose = await page.evaluate(() => ({
    bodyPosition: document.body.style.position,
    bodyOverflow: document.body.style.overflow,
    scrollY: window.scrollY,
  }));
  expect(afterClose.bodyPosition).toBe("");
  expect(afterClose.bodyOverflow).toBe("");
  expect(Math.abs(afterClose.scrollY - beforeScrollY)).toBeLessThanOrEqual(2);
});
