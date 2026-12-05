import { NextResponse } from "next/server";
import { getSupabaseAdmin, requireSeller } from "@/lib/supabase/server";
export async function GET() {
  try {
    if (!(await requireSeller())) {
      return NextResponse.json({ error: "Sesi penjual tidak valid atau telah berakhir." }, { status: 401 });
    }

    const db = getSupabaseAdmin();
    const { data, error } = await db
      .from("orders")
      .select("id,order_number,customer_name,customer_whatsapp,pickup_location,customer_note,payment_method,payment_status,status,subtotal_idr,created_at,order_items(menu_name,quantity,addons,line_total_idr)")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw error;

    return NextResponse.json(
      { orders: data },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { error: "Daftar pesanan belum dapat dimuat. Periksa koneksi lalu coba lagi." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
