import crypto from "node:crypto";
import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { createSupabaseServer } from "@/lib/supabase/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { PURCHASES, isPurchaseType, paymentsEnabled } from "@/lib/billing/plans";

/**
 * Payment verification, the only path that grants a plan. Three
 * independent checks, all server-side:
 *   1. Razorpay's HMAC signature over order_id|payment_id (timing-safe)
 *   2. the order belongs to the signed-in user (notes.user_id)
 *   3. the payment exists at Razorpay, is captured, is for this order,
 *      and matches the catalog amount exactly
 * Only then is the subscription stored, once per order. Sending the same
 * payment again returns the plan already granted and never extends it.
 */
export async function POST(request: Request) {
  if (!paymentsEnabled()) {
    return NextResponse.json(
      { error: "Online payments are off" },
      { status: 503 }
    );
  }
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  let body: {
    razorpay_order_id?: unknown;
    razorpay_payment_id?: unknown;
    razorpay_signature?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const orderId = body.razorpay_order_id;
  const paymentId = body.razorpay_payment_id;
  const signature = body.razorpay_signature;
  if (
    typeof orderId !== "string" ||
    typeof paymentId !== "string" ||
    typeof signature !== "string"
  ) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // 1. Signature: HMAC-SHA256(order_id|payment_id, key_secret)
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");
  const givenBuf = Buffer.from(signature, "utf8");
  const signatureOk =
    expectedBuf.length === givenBuf.length &&
    crypto.timingSafeEqual(expectedBuf, givenBuf);
  if (!signatureOk) {
    return NextResponse.json(
      { error: "Payment verification failed" },
      { status: 400 }
    );
  }

  const razorpay = new Razorpay({
    key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
  });

  // 2. The order must be ours and belong to this user
  let purchaseType: string;
  try {
    const order = await razorpay.orders.fetch(orderId);
    const notes = (order.notes ?? {}) as Record<string, unknown>;
    if (notes.user_id !== user.id) {
      return NextResponse.json(
        { error: "This payment belongs to a different account" },
        { status: 403 }
      );
    }
    purchaseType = String(notes.purchase_type ?? "");
  } catch {
    return NextResponse.json(
      { error: "Order not found" },
      { status: 400 }
    );
  }
  if (!isPurchaseType(purchaseType)) {
    return NextResponse.json({ error: "Unknown purchase" }, { status: 400 });
  }
  const purchase = PURCHASES[purchaseType];

  // 3. The payment must exist, be captured, and match order + amount
  try {
    const payment = await razorpay.payments.fetch(paymentId);
    const captured =
      payment.status === "captured" &&
      payment.order_id === orderId &&
      Number(payment.amount) === purchase.amountInr * 100;
    if (!captured) {
      return NextResponse.json(
        {
          error:
            "Payment could not be confirmed. If money left your account, contact support with your payment id",
        },
        { status: 402 }
      );
    }
  } catch {
    return NextResponse.json({ error: "Payment not found" }, { status: 400 });
  }

  const admin = createSupabaseAdmin();
  const { data: created, error } = await admin
    .from("subscriptions")
    .upsert(
      {
        user_id: user.id,
        plan: purchase.plan,
        status: "active",
        razorpay_order_id: orderId,
        razorpay_payment_id: paymentId,
        purchase_type: purchaseType,
        amount_inr: purchase.amountInr,
        current_period_end: purchase.periodMs
          ? new Date(Date.now() + purchase.periodMs).toISOString()
          : null,
      },
      { onConflict: "razorpay_order_id", ignoreDuplicates: true }
    )
    .select("id");
  const { data: subscription } = await admin
    .from("subscriptions")
    .select("current_period_end")
    .eq("razorpay_order_id", orderId)
    .maybeSingle();
  if (error || !subscription) {
    return NextResponse.json(
      {
        error:
          "Payment verified but saving your plan failed. Contact support with your payment id",
      },
      { status: 500 }
    );
  }

  if (created?.length) {
    await admin.from("events").insert({
      user_id: user.id,
      type: "purchase_completed",
      payload: { purchase_type: purchaseType, amount_inr: purchase.amountInr },
    });
  }

  return NextResponse.json({
    plan: purchase.plan,
    purchaseType,
    currentPeriodEnd: subscription.current_period_end as string | null,
  });
}
