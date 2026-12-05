import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export async function getSupabaseSessionClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) throw new Error("Supabase URL/key belum dikonfigurasi.");
  const jar = await cookies();
  return createServerClient(url, anon, { cookies: {
    getAll: () => jar.getAll(),
    setAll: values => { try { values.forEach(({ name, value, options }) => jar.set(name, value, options)); } catch { /* Server component: refreshed in route handlers. */ } },
  }});
}

export function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase server credentials belum dikonfigurasi.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function requireSeller() {
  const sellerId = process.env.MADANG_SELLER_USER_ID;
  if (!sellerId) throw new Error("Akun seller belum dikonfigurasi.");
  const supabase = await getSupabaseSessionClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user || user.id !== sellerId) return null;
  return user;
}
