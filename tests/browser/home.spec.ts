import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.beforeEach(async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /Buka keranjang/ }).waitFor();
});

test("cart contains keyboard focus, closes with Escape and restores the trigger", async ({
  page,
}) => {
  const trigger = page.getByRole("button", { name: /Buka keranjang/ });
  await trigger.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Shift+Tab");
  await expect(
    dialog.getByRole("button", { name: /Lanjut Jelajah/ }),
  ).toBeFocused();
  for (let i = 0; i < 7; i++) {
    await page.keyboard.press("Tab");
    expect(
      await dialog.evaluate((el) => el.contains(document.activeElement)),
    ).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

test("category state, combined search and empty-state recovery", async ({
  page,
}) => {
  const gorengan = page.getByRole("button", { name: "Gorengan", exact: true });
  await gorengan.click();
  await expect(gorengan).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".food-card")).toHaveCount(1);
  await page.locator("#menu-search").fill("nasi");
  await expect(page.getByText("Belum ketemu menunya")).toBeVisible();
  await page.getByRole("button", { name: "Tampilkan semua menu" }).click();
  await expect(page.locator(".food-card")).toHaveCount(5);
  await page.locator("#menu-search").fill("  KUNING ");
  await expect(page.locator(".food-card")).toHaveCount(1);
  await expect(page.locator(".food-card")).toContainText(
    "Nasi Kuning Original",
  );
  await page.locator("#menu-search").press("Enter");
  await expect(
    page.getByRole("heading", { name: "Mau makan apa?" }),
  ).toBeFocused();
});

test("cart quantities and subtotal stay correct across filters and removal", async ({
  page,
}) => {
  await page
    .getByRole("button", {
      name: "Tambahkan Nasi Uduk Original ke keranjang simulasi",
    })
    .click();
  await page.getByRole("button", { name: "Gorengan", exact: true }).click();
  await page
    .getByRole("button", { name: "Tambahkan Perkedel ke keranjang simulasi" })
    .click();
  await page
    .getByRole("button", { name: /Buka keranjang simulasi, 2 item/ })
    .click();
  await expect(page.locator(".cart-total")).toContainText("Rp 10.000");
  await page
    .getByRole("button", { name: "Tambah Nasi Uduk Original", exact: true })
    .click();
  await expect(page.locator(".cart-total")).toContainText("Rp 18.000");
  await page
    .getByRole("button", { name: "Kurangi Perkedel", exact: true })
    .click();
  await expect(page.locator(".cart-total")).toContainText("Rp 16.000");
  await page
    .getByRole("button", { name: "Kurangi Nasi Uduk Original", exact: true })
    .click({ clickCount: 2 });
  await expect(page.getByText("Keranjang masih kosong.")).toBeVisible();
  await expect(page.locator(".cart-total")).toContainText("Rp 0");
});

test("navigation, loaded assets, touch targets, accessibility and overflow", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  await page.reload();
  await page.evaluate(() => document.fonts.ready);
  await page.getByRole("link", { name: "Kenali Dapur", exact: true }).click();
  await expect(page).toHaveURL(/#dapur$/);
  await expect(
    page.getByRole("heading", { name: "Dapur Mba Yuna" }),
  ).toBeInViewport();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(
    await page
      .locator("img")
      .evaluateAll((images) =>
        images.every(
          (image) =>
            (image as HTMLImageElement).complete &&
            (image as HTMLImageElement).naturalWidth > 0,
        ),
      ),
  ).toBe(true);
  const smallTargets = await page
    .locator("button, a:not(.skip-link), input")
    .evaluateAll((elements) =>
      elements
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && (r.width < 44 || r.height < 44);
        })
        .map((el) => el.textContent),
    );
  expect(smallTargets).toEqual([]);
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(results.violations).toEqual([]);
  expect(errors).toEqual([]);
});
