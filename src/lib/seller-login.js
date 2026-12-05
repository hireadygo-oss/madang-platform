const FORM_CONTENT_TYPES = new Set([
  "application/x-www-form-urlencoded",
  "multipart/form-data",
]);

const SELLER_LOGIN_REDIRECTS = new Set([
  "/seller/orders",
  "/seller/login?error=invalid",
  "/seller/login?error=unavailable",
]);

export function createSellerLoginRedirect(path) {
  if (!SELLER_LOGIN_REDIRECTS.has(path)) {
    throw new TypeError("Unsupported seller login redirect path.");
  }

  // Keep Location origin-relative so reverse-proxy backend hosts are never exposed.
  return new Response(null, {
    status: 303,
    headers: {
      Location: path,
      "Cache-Control": "no-store",
    },
  });
}

export async function readSellerLoginRequest(request) {
  const contentType = (request.headers.get("content-type") || "")
    .split(";", 1)[0]
    .trim()
    .toLowerCase();

  let body;
  let kind;
  try {
    if (contentType === "application/json") {
      body = await request.json();
      kind = "json";
    } else if (FORM_CONTENT_TYPES.has(contentType)) {
      body = Object.fromEntries(await request.formData());
      kind = "form";
    } else {
      return null;
    }
  } catch {
    return null;
  }

  if (
    !body ||
    typeof body.email !== "string" ||
    typeof body.password !== "string" ||
    !body.email.trim() ||
    !body.password
  ) {
    return null;
  }

  return { email: body.email.trim(), password: body.password, kind };
}

export async function authenticateSeller(client, sellerId, credentials) {
  const { data, error } = await client.auth.signInWithPassword({
    email: credentials.email,
    password: credentials.password,
  });

  if (!error && data?.user?.id && sellerId && data.user.id === sellerId) {
    return true;
  }

  if (data?.session) {
    try {
      await client.auth.signOut();
    } catch {
      // Never log auth responses or submitted credentials.
    }
  }

  return false;
}
