/**
 * What can be bought and for how much. The order API reads amounts from
 * here and never from the browser, so a changed request can't change the
 * price.
 */

export type Plan = "free" | "pro" | "lifetime";
export type PurchaseType = "monthly" | "day_pass" | "lifetime";

export interface Purchase {
  plan: Exclude<Plan, "free">;
  amountInr: number;
  /** Entitlement duration in ms; null = never expires. */
  periodMs: number | null;
  label: string;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Free plan: total saved documents (resumes + biodatas combined).
 * Must match the cap in supabase/migrations/0003_free_limit.sql. */
export const FREE_DOC_LIMIT = 2;

export const PURCHASES: Record<PurchaseType, Purchase> = {
  monthly: {
    plan: "pro",
    amountInr: 199,
    periodMs: 30 * DAY_MS,
    label: "Marque Pro, 30 days",
  },
  day_pass: {
    plan: "pro",
    amountInr: 49,
    periodMs: DAY_MS,
    label: "Marque Pro, day pass",
  },
  lifetime: {
    plan: "lifetime",
    amountInr: 2999,
    periodMs: null,
    label: "Marque Lifetime",
  },
};

/**
 * Online payments are off: the site says "Contact me" instead. Set
 * PAYMENTS_ENABLED=true on the server to open the billing API again.
 */
export const paymentsEnabled = () => process.env.PAYMENTS_ENABLED === "true";

export function isPurchaseType(value: unknown): value is PurchaseType {
  return typeof value === "string" && Object.hasOwn(PURCHASES, value);
}
