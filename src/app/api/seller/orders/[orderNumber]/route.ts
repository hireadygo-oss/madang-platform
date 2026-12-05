import { NextResponse } from "next/server";
import { z } from "zod";
import { allowedTransitions } from "@/lib/orders";
import { getSupabaseAdmin, requireSeller } from "@/lib/supabase/server";
const bodySchema = z.object({ status: z.enum(["processing", "ready_for_pickup", "completed"]) });
export async function PATCH(request: Request, context: { params: Promise<{ orderNumber: string }> }) {
  const seller = await requireSeller(); if (!seller) return NextResponse.json({ error: "Tidak diizinkan." }, { status: 401 });
  const body = bodySchema.safeParse(await request.json().catch(() => null)); if (!body.success) return NextResponse.json({ error: "Status tidak valid." }, { status: 400 });
  const { orderNumber } = await context.params;
  try {
    const db = getSupabaseAdmin();
    const { data: current } = await db.from("orders").select("status").eq("order_number", orderNumber).eq("seller_user_id", seller.id).maybeSingle();
    if (!current || !(current.status in allowedTransitions) || allowedTransitions[current.status as keyof typeof allowedTransitions] !== body.data.status) return NextResponse.json({ error: "Perubahan status tidak diizinkan." }, { status: 409 });
    const { data, error } = await db.from("orders").update({ status: body.data.status, updated_at: new Date().toISOString() }).eq("order_number", orderNumber).eq("seller_user_id", seller.id).eq("status", current.status).select("order_number,status,updated_at").maybeSingle();
    if (error || !data) return NextResponse.json({ error: "Status berubah bersamaan; muat ulang." }, { status: 409 });
    return NextResponse.json({ order: data }, { headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ error: "Dashboard belum dikonfigurasi." }, { status: 503 }); }
}
