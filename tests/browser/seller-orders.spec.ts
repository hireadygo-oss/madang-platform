import { expect, test } from "@playwright/test";

test("seller dashboard renders the dummy order returned by the API", async ({ page }) => {
  let receivedCookieHeader = false;
  await page.route("**/api/seller/orders", async (route) => {
    receivedCookieHeader = Boolean(route.request().headers().cookie);
    await route.fulfill({
      status: 200,
      json: {
        orders: [{
          id: "dummy-order-id",
          order_number: "MDG-261205-306172",
          customer_name: "Pelanggan Uji",
          customer_whatsapp: "0000000000",
          pickup_location: "Dapur",
          customer_note: null,
          payment_method: "cash",
          status: "pending_confirmation",
          subtotal_idr: 8000,
          created_at: "2026-12-05T00:00:00.000Z",
          order_items: [{ menu_name: "Menu Uji", quantity: 1, line_total_idr: 8000 }],
        }],
      },
    });
  });

  await page.goto("/");
  await page.context().addCookies([{
    name: "seller-session-fixture",
    value: "dummy-only",
    url: new URL(page.url()).origin,
  }]);
  await page.goto("/seller/orders");
  await expect(page.getByRole("heading", { name: "MDG-261205-306172" })).toBeVisible();
  await expect(page.getByText("1× Menu Uji")).toBeVisible();
  await expect(page.getByText("Memuat pesanan…")).toHaveCount(0);
  expect(receivedCookieHeader).toBe(true);
});

test("seller dashboard ends loading and offers login again on HTTP 401", async ({ page }) => {
  await page.route("**/api/seller/orders", (route) =>
    route.fulfill({ status: 401, json: { error: "Sesi penjual tidak valid atau telah berakhir." } }),
  );

  await page.goto("/seller/orders");
  await expect(page.locator("p[role=alert]")).toContainText("Sesi penjual tidak valid");
  await expect(page.getByRole("link", { name: "Masuk kembali" })).toHaveAttribute("href", "/seller/login");
  await expect(page.getByRole("status")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Coba muat ulang" })).toBeVisible();
});

test("seller dashboard ends loading and offers retry on HTTP 503", async ({ page }) => {
  await page.route("**/api/seller/orders", (route) =>
    route.fulfill({ status: 503, json: { error: "Daftar pesanan belum dapat dimuat. Periksa koneksi lalu coba lagi." } }),
  );

  await page.goto("/seller/orders");
  await expect(page.locator("p[role=alert]")).toContainText("Periksa koneksi lalu coba lagi");
  await expect(page.getByRole("status")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Coba muat ulang" })).toBeVisible();
});
