import { NextResponse } from "next/server";
import { getSupabaseSessionClient } from "@/lib/supabase/server";
export async function POST() { const supabase = await getSupabaseSessionClient(); await supabase.auth.signOut(); return NextResponse.json({ ok: true }); }
