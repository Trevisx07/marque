"use client";

import type { PurchaseType } from "./plans";

/** What Razorpay hands back on a successful payment. The server verifies it. */
export interface CheckoutSuccess {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayFailure {
  error?: { description?: string; reason?: string };
}

interface RazorpayInstance {
  open(): void;
  on(event: "payment.failed", cb: (resp: RazorpayFailure) => void): void;
}

interface RazorpayConstructor {
  new (options: Record<string, unknown>): RazorpayInstance;
}

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

let scriptPromise: Promise<void> | null = null;

/** checkout.js is Razorpay-hosted: inject it once, on demand. */
function loadCheckoutScript(): Promise<void> {
  scriptPromise ??= new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error("Couldn't load the payment window. Check your connection"));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

/**
 * Full client flow: create the order server-side (amount decided there),
 * then open Razorpay Checkout. Every outcome lands in a callback:
 * success, explicit failure, or the user closing the window.
 */
export async function openCheckout(
  purchaseType: PurchaseType,
  callbacks: {
    email?: string;
    onSuccess: (result: CheckoutSuccess) => void;
    onFailure: (message: string) => void;
    onDismiss: () => void;
  }
): Promise<void> {
  const res = await fetch("/api/billing/order", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ purchaseType }),
  });
  const json = (await res.json()) as {
    orderId?: string;
    amount?: number;
    currency?: string;
    keyId?: string;
    label?: string;
    error?: string;
  };
  if (!res.ok || !json.orderId) {
    throw new Error(json.error ?? "Couldn't start the payment");
  }

  await loadCheckoutScript();
  if (!window.Razorpay) throw new Error("Payment window unavailable");

  const rzp = new window.Razorpay({
    key: json.keyId,
    order_id: json.orderId,
    amount: json.amount,
    currency: json.currency,
    name: "Marque",
    description: json.label,
    prefill: callbacks.email ? { email: callbacks.email } : undefined,
    theme: { color: "#2440d8" },
    handler: (result: CheckoutSuccess) => callbacks.onSuccess(result),
    modal: { ondismiss: () => callbacks.onDismiss() },
  });
  rzp.on("payment.failed", (resp) =>
    callbacks.onFailure(
      resp.error?.description ?? "Payment failed. You have not been charged"
    )
  );
  rzp.open();
}
