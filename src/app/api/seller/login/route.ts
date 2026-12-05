import { NextResponse } from "next/server";
import {
  authenticateSeller,
  createSellerLoginRedirect,
  readSellerLoginRequest,
} from "@/lib/seller-login";
import { getSupabaseSessionClient } from "@/lib/supabase/server";

function jsonResponse(body: object, status: number) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  const isForm = [
    "application/x-www-form-urlencoded",
    "multipart/form-data",
  ].some((type) => request.headers.get("content-type")?.startsWith(type));
  const credentials = await readSellerLoginRequest(request);

  if (!credentials) {
    return isForm
      ? createSellerLoginRedirect("/seller/login?error=invalid")
      : jsonResponse({ error: "Email dan password diperlukan." }, 400);
  }

  try {
    const supabase = await getSupabaseSessionClient();
    const authorized = await authenticateSeller(
      supabase,
      process.env.MADANG_SELLER_USER_ID,
      credentials,
    );

    if (!authorized) {
      return isForm
        ? createSellerLoginRedirect("/seller/login?error=invalid")
        : jsonResponse(
            { error: "Akun ini tidak berwenang sebagai penjual." },
            401,
          );
    }

    return isForm
      ? createSellerLoginRedirect("/seller/orders")
      : jsonResponse({ ok: true }, 200);
  } catch {
    return isForm
      ? createSellerLoginRedirect("/seller/login?error=unavailable")
      : jsonResponse({ error: "Login belum tersedia. Coba lagi sebentar." }, 503);
  }
}
