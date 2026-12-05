import { expect, test } from "@playwright/test";

const dummyEmail = "seller-regression@example.invalid";
const dummyPassword = "dummy-regression-password";

test("seller login submits POST, avoids credential URLs, and navigates on success", async ({
  page,
}) => {
  let method = "";
  let queryContainsCredentials = true;
  let bodyContainsDummyCredentials = false;

  await page.route("**/api/seller/login", async (route) => {
    const request = route.request();
    method = request.method();
    const url = new URL(request.url());
    queryContainsCredentials =
      url.searchParams.has("email") || url.searchParams.has("password");
    const body = request.postData() || "";
    bodyContainsDummyCredentials =
      body.includes(dummyEmail) && body.includes(dummyPassword);
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true }),
    });
  });
  await page.route("**/api/seller/orders", async (route) =>
    route.fulfill({ status: 200, json: { orders: [] } }),
  );

  await page.goto("/seller/login");
  await page.getByLabel("Email").fill(dummyEmail);
  await page.getByLabel("Password").fill(dummyPassword);
  await page.getByRole("button", { name: "Masuk" }).click();

  await expect(page).toHaveURL(/\/seller\/orders$/);
  expect(method).toBe("POST");
  expect(queryContainsCredentials).toBe(false);
  expect(bodyContainsDummyCredentials).toBe(true);
  expect(new URL(page.url()).search).toBe("");
});

test("failed seller login stays on the form without adding credentials to URL", async ({
  page,
}) => {
  let method = "";
  let queryContainsCredentials = true;

  await page.route("**/api/seller/login", async (route) => {
    method = route.request().method();
    const url = new URL(route.request().url());
    queryContainsCredentials =
      url.searchParams.has("email") || url.searchParams.has("password");
    await route.fulfill({
      status: 401,
      contentType: "application/json",
      body: JSON.stringify({ error: "Akun ini tidak berwenang sebagai penjual." }),
    });
  });

  await page.goto("/seller/login");
  await page.getByLabel("Email").fill(dummyEmail);
  await page.getByLabel("Password").fill(dummyPassword);
  await page.getByRole("button", { name: "Masuk" }).click();

  await expect(page.locator('p[role="alert"]')).toHaveText(
    "Akun ini tidak berwenang sebagai penjual.",
  );
  expect(method).toBe("POST");
  expect(queryContainsCredentials).toBe(false);
  expect(new URL(page.url()).pathname).toBe("/seller/login");
  expect(new URL(page.url()).search).toBe("");
});

test("native no-JavaScript login submits POST and uses a credential-free redirect", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  let method = "";
  let queryContainsCredentials = true;
  let bodyContainsDummyCredentials = false;

  await page.route("**/api/seller/login", async (route) => {
    const request = route.request();
    method = request.method();
    const url = new URL(request.url());
    queryContainsCredentials =
      url.searchParams.has("email") || url.searchParams.has("password");
    const body = new URLSearchParams(request.postData() || "");
    bodyContainsDummyCredentials =
      body.get("email") === dummyEmail && body.get("password") === dummyPassword;
    await route.fulfill({
      status: 303,
      headers: {
        location: "/seller/login?error=invalid",
        "cache-control": "no-store",
      },
    });
  });

  try {
    await page.goto("/seller/login");
    await page.getByLabel("Email").fill(dummyEmail);
    await page.getByLabel("Password").fill(dummyPassword);
    await Promise.all([
      page.waitForURL(/\/seller\/login\?error=invalid$/),
      page.getByRole("button", { name: "Masuk" }).click(),
    ]);

    const finalUrl = new URL(page.url());
    expect(method).toBe("POST");
    expect(queryContainsCredentials).toBe(false);
    expect(bodyContainsDummyCredentials).toBe(true);
    expect(finalUrl.searchParams.get("error")).toBe("invalid");
    expect(finalUrl.searchParams.has("email")).toBe(false);
    expect(finalUrl.searchParams.has("password")).toBe(false);
    await expect(page.getByRole("alert")).toBeVisible();
  } finally {
    await context.close();
  }
});

test("native login redirect behind a preview proxy keeps the browser origin", async ({
  browser,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    extraHTTPHeaders: {
      "x-forwarded-host": "0.0.0.0:3000",
      "x-forwarded-proto": "http",
    },
  });
  const page = await context.newPage();
  let method = "";
  let location = "";

  await page.route("**/api/seller/login", async (route) => {
    method = route.request().method();
    await route.fulfill({
      status: 303,
      headers: {
        location: "/seller/orders",
        "cache-control": "no-store",
      },
    });
  });

  try {
    await page.goto("/seller/login");
    const previewOrigin = new URL(page.url()).origin;
    await page.getByLabel("Email").fill(dummyEmail);
    await page.getByLabel("Password").fill(dummyPassword);
    await Promise.all([
      page.waitForURL(/\/seller\/orders$/),
      page.getByRole("button", { name: "Masuk" }).click(),
    ]);

    const finalUrl = new URL(page.url());
    location = `${finalUrl.pathname}${finalUrl.search}`;
    expect(method).toBe("POST");
    expect(location).toBe("/seller/orders");
    expect(finalUrl.origin).toBe(previewOrigin);
    expect(finalUrl.href).not.toContain("0.0.0.0");
    expect(finalUrl.searchParams.has("email")).toBe(false);
    expect(finalUrl.searchParams.has("password")).toBe(false);
  } finally {
    await context.close();
  }
});

test("scrubs legacy credential query parameters before rendering login", async ({
  page,
}) => {
  const legacyDummyEmail = "legacy-regression@example.invalid";
  const legacyDummyPassword = "dummy-only-legacy-password";
  await page.goto(
    `/seller/login?email=${encodeURIComponent(legacyDummyEmail)}&password=${encodeURIComponent(legacyDummyPassword)}`,
  );

  await expect(page).toHaveURL(/\/seller\/login$/);
  expect(new URL(page.url()).search).toBe("");
  await expect(page.getByRole("heading", { name: "Dashboard penjual" })).toBeVisible();
});
