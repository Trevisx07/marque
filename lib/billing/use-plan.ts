"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { useUser } from "@/lib/auth/use-user";
import type { Plan, PurchaseType } from "./plans";

export interface PlanState {
  plan: Plan;
  purchaseType: PurchaseType | null;
  /** ISO timestamp; null = never expires (lifetime) or free. */
  currentPeriodEnd: string | null;
  loading: boolean;
  /** Re-read after a purchase completes. */
  refresh: () => void;
}

/**
 * The signed-in user's current entitlement, resolved by the
 * my_active_subscription view (RLS applies; lifetime beats monthly;
 * expired rows don't count). Anonymous users are simply "free".
 */
export function usePlan(): PlanState {
  const { user, loading: userLoading } = useUser();
  const [plan, setPlan] = useState<Plan>("free");
  const [purchaseType, setPurchaseType] = useState<PurchaseType | null>(null);
  const [currentPeriodEnd, setCurrentPeriodEnd] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (userLoading) return;
    if (!user) {
      setPlan("free");
      setPurchaseType(null);
      setCurrentPeriodEnd(null);
      setLoading(false);
      return;
    }
    let cancelled = false;
    void getSupabaseBrowser()
      .from("my_active_subscription")
      .select("plan,purchase_type,current_period_end")
      .maybeSingle()
      .then(({ data }) => {
        if (cancelled) return;
        const row = data as {
          plan: Plan;
          purchase_type: PurchaseType;
          current_period_end: string | null;
        } | null;
        setPlan(row?.plan ?? "free");
        setPurchaseType(row?.purchase_type ?? null);
        setCurrentPeriodEnd(row?.current_period_end ?? null);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user, userLoading, nonce]);

  const refresh = useCallback(() => setNonce((n) => n + 1), []);

  return { plan, purchaseType, currentPeriodEnd, loading, refresh };
}
