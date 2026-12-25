import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { createSupabaseServer } from "@/lib/supabase/server";
import { PURCHASES, isPurchaseType, paymentsEnabled } from "@/lib/billing/plans";

/**
 * Creates a Razorpay order server-side. The amount comes from the
 * purchase catalog, and the client only names a purchase type. Requires a
 * signed-in user; the user id rides in the order notes so verification
 * can tie the payment back to the account.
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
    return NextResponse.json({ error: "Sign in to upgrade" }, { status: 401 });
  }

  let purchaseType: unknown;
  try {
    ({ purchaseType } = (await request.json()) as { purchaseType?: unknown });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (!isPurchaseType(purchaseType)) {
    return NextResponse.json({ error: "Unknown purchase" }, { status: 400 });
  }
  const purchase = PURCHASES[purchaseType];

  const razorpay = new Razorpay({
    key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
  });

  try {
    const order = await razorpay.orders.create({
      amount: purchase.amountInr * 100, // paise
      currency: "INR",
      receipt: `marque_${purchaseType}_${Date.now()}`.slice(0, 40),
      // Capture immediately on authorization: verification requires it
      payment_capture: true,
      notes: { user_id: user.id, purchase_type: purchaseType },
    });
    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
      label: purchase.label,
    });
  } catch {
    return NextResponse.json(
      { error: "Couldn't start the payment. Try again in a moment" },
      { status: 502 }
    );
  }
}
