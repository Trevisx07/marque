import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * SERVER-ONLY service-role client: bypasses RLS. Import this exclusively
 * from route handlers / server code; never from anything reachable by a
 * "use client" module. Used to write subscription rows after Razorpay
 * signature verification (users have no write access to that table).
 */
export function createSupabaseAdmin(): SupabaseClient {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}
