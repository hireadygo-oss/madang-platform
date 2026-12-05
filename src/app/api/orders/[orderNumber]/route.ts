import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { trackingHash } from "@/lib/orders";
const schema = z.object({ token: z.string().min(30).max(100) });
export async function GET(request: Request, context: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await context.params;
  const parsed = schema.safeParse({ token: new URL(request.url).searchParams.get("token") });
  if (!parsed.success) return NextResponse.json({ error: "Tautan pelacakan tidak valid." }, { status: 400 });
  try {
    const db = getSupabaseAdmin();
    const { data: order } = await db.from("orders").select("order_number,status,payment_method,payment_status,subtotal_idr,created_at,updated_at,order_items(menu_name,unit_price_idr,quantity,addons,line_total_idr)").eq("order_number", orderNumber).eq("tracking_token_hash", trackingHash(parsed.data.token)).maybeSingle();
    return order ? NextResponse.json({ order }, { headers: { "Cache-Control": "no-store" } }) : NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
  } catch { return NextResponse.json({ error: "Pelacakan belum tersedia." }, { status: 503 }); }
}
