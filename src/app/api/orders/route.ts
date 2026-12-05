import { NextResponse } from "next/server";
import { createOrderSchema, orderNumber, priceOrder, trackingHash, trackingToken } from "@/lib/orders";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const input = createOrderSchema.parse(await request.json());
    const { lines, subtotal } = priceOrder(input);
    const seller = process.env.MADANG_SELLER_USER_ID;
    if (!seller) return NextResponse.json({ error: "Pemesanan belum dikonfigurasi." }, { status: 503 });
    const token = trackingToken();
    const db = getSupabaseAdmin();
    const { data: order, error } = await db.from("orders").insert({ order_number: orderNumber(), tracking_token_hash: trackingHash(token), seller_user_id: seller, customer_name: input.customerName, customer_whatsapp: input.whatsapp, pickup_location: input.pickupLocation, customer_note: input.note, payment_method: input.paymentMethod, subtotal_idr: subtotal }).select("id,order_number,status,subtotal_idr,created_at").single();
    if (error || !order) throw new Error("Pesanan gagal disimpan.");
    const { error: linesError } = await db.from("order_items").insert(lines.map(line => ({ ...line, order_id: order.id })));
    if (linesError) { await db.from("orders").delete().eq("id", order.id); throw new Error("Item pesanan gagal disimpan."); }
    return NextResponse.json({ order, trackingToken: token }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof SyntaxError) return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
    if (error && typeof error === "object" && "issues" in error) return NextResponse.json({ error: "Periksa kembali data pesanan." }, { status: 400 });
    console.error("order creation failed", error);
    return NextResponse.json({ error: "Pesanan belum dapat disimpan. Periksa konfigurasi Supabase." }, { status: 503 });
  }
}
