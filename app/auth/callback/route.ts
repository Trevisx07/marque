import { NextResponse } from "next/server";
import { safeNext } from "@/lib/auth/safe-next";
import { createSupabaseServer } from "@/lib/supabase/server";

/**
 * OAuth + email-confirmation landing point: exchanges the auth code for a
 * session cookie, then returns the user to where they started (?next=).
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));

  if (code) {
    const supabase = await createSupabaseServer();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth`);
}
