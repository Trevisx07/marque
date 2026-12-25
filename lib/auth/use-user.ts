"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { cloudEnabled, getSupabaseBrowser } from "@/lib/supabase/client";

/** The signed-in user, kept up to date. */
export function useUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(cloudEnabled);

  useEffect(() => {
    if (!cloudEnabled) return;
    const { auth } = getSupabaseBrowser();
    auth
      .getSession()
      .then(({ data }) => setUser(data.session?.user ?? null))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));

    const { data } = auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return { user, loading };
}
