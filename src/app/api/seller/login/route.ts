import { NextResponse } from "next/server";
import { getSupabaseSessionClient } from "@/lib/supabase/server";
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body.email !== "string" || typeof body.password !== "string") return NextResponse.json({ error: "Email dan password diperlukan." }, { status: 400 });
  const supabase = await getSupabaseSessionClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email: body.email, password: body.password });
  if (error || !data.user || data.user.id !== process.env.MADANG_SELLER_USER_ID) {
    if (data.session) await supabase.auth.signOut();
    return NextResponse.json({ error: "Akun ini tidak berwenang sebagai penjual." }, { status: 401 });
  }
  return NextResponse.json({ ok: true });
}
