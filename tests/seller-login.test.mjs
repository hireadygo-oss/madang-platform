import assert from "node:assert/strict";
import test from "node:test";
import {
  authenticateSeller,
  createSellerLoginRedirect,
  readSellerLoginRequest,
} from "../src/lib/seller-login.js";

const dummyEmail = "seller-regression@example.invalid";
const dummyPassword = "dummy-regression-password";

test("reads JSON login credentials from a POST body, not the query string", async () => {
  const request = new Request(
    "https://madang.test/api/seller/login?email=query-only%40example.invalid",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: dummyEmail, password: dummyPassword }),
    },
  );

  const credentials = await readSellerLoginRequest(request);
  assert.equal(credentials?.kind, "json");
  assert.equal(credentials?.email === dummyEmail, true);
  assert.equal(credentials?.password === dummyPassword, true);
  assert.equal(new URL(request.url).searchParams.has("password"), false);
});

test("accepts native form POST for no-JavaScript login", async () => {
  const request = new Request("https://madang.test/api/seller/login", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ email: dummyEmail, password: dummyPassword }),
  });

  const credentials = await readSellerLoginRequest(request);
  assert.equal(credentials?.kind, "form");
  assert.equal(credentials?.email === dummyEmail, true);
  assert.equal(credentials?.password === dummyPassword, true);
});

test("rejects malformed and unsupported login requests", async () => {
  const malformed = new Request("https://madang.test/api/seller/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "not-json",
  });
  const unsupported = new Request("https://madang.test/api/seller/login", {
    method: "POST",
    headers: { "content-type": "text/plain" },
    body: `${dummyEmail}:${dummyPassword}`,
  });

  assert.equal(await readSellerLoginRequest(malformed), null);
  assert.equal(await readSellerLoginRequest(unsupported), null);
});

test("builds an origin-relative success redirect behind an untrusted proxy host", async () => {
  const request = new Request("http://0.0.0.0:3000/api/seller/login", {
    method: "POST",
    headers: {
      host: "0.0.0.0:3000",
      "x-forwarded-host": "attacker.example",
      "x-forwarded-proto": "http",
    },
  });
  const response = createSellerLoginRedirect("/seller/orders");
  const previewOrigin = "https://madang-preview.example.test";

  assert.equal(response.status, 303);
  assert.equal(response.headers.get("location"), "/seller/orders");
  assert.equal(response.headers.get("location").includes("0.0.0.0"), false);
  assert.equal(response.headers.get("location").includes("attacker.example"), false);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(
    new URL(response.headers.get("location"), previewOrigin).href,
    `${previewOrigin}/seller/orders`,
  );
  assert.equal(request.headers.get("x-forwarded-host"), "attacker.example");
  assert.throws(
    () => createSellerLoginRedirect("https://attacker.example/").headers,
    TypeError,
  );
});

test("accepts an authenticated user only when it matches the seller ID", async () => {
  let signInCalls = 0;
  const client = {
    auth: {
      async signInWithPassword(credentials) {
        signInCalls += 1;
        assert.equal(credentials.email === dummyEmail, true);
        assert.equal(credentials.password === dummyPassword, true);
        return {
          data: { user: { id: "seller-user-id" }, session: {} },
          error: null,
        };
      },
      async signOut() {
        assert.fail("authorized seller should not be signed out");
      },
    },
  };

  const authorized = await authenticateSeller(client, "seller-user-id", {
    email: dummyEmail,
    password: dummyPassword,
  });
  assert.equal(authorized, true);
  assert.equal(signInCalls, 1);
});

test("rejects failed or non-seller logins and clears an unauthorized session", async () => {
  let signOutCalls = 0;
  const client = {
    auth: {
      async signInWithPassword() {
        return {
          data: { user: { id: "different-user-id" }, session: {} },
          error: null,
        };
      },
      async signOut() {
        signOutCalls += 1;
        return { error: null };
      },
    },
  };

  const authorized = await authenticateSeller(client, "seller-user-id", {
    email: dummyEmail,
    password: dummyPassword,
  });
  assert.equal(authorized, false);
  assert.equal(signOutCalls, 1);
});
