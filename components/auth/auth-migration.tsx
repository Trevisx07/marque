"use client";

import { useEffect, useRef } from "react";
import { cloudEnabled, getSupabaseBrowser } from "@/lib/supabase/client";
import { adoptDrafts } from "@/lib/cloud/session";

/** Moves the local draft into the account whenever someone signs in. */
export function AuthMigration() {
  const ranFor = useRef<string | null>(null);

  useEffect(() => {
    if (!cloudEnabled) return;
    const { data } = getSupabaseBrowser().auth.onAuthStateChange(
      (event, session) => {
        const id = session?.user.id ?? null;
        if (event === "SIGNED_OUT") ranFor.current = null;
        if (!id || ranFor.current === id) return;
        if (event !== "SIGNED_IN" && event !== "INITIAL_SESSION") return;
        ranFor.current = id;
        // Supabase holds a lock during this callback, so queries must wait
        setTimeout(() => void adoptDrafts(id), 0);
      }
    );
    return () => data.subscription.unsubscribe();
  }, []);

  return null;
}
