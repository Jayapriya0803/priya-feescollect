import { markOrderPaid } from "@/lib/db";
import { verifyPaymentSignature } from "@/lib/razorpay";

const go = (path: string) => new Response(null, { status: 303, headers: { Location: path } });

// Razorpay posts here after the hosted checkout. The signature proves the payment is genuine,
// so no login cookie is needed (cross-site POSTs don't carry it).
export async function POST(req: Request) {
  const fd = await req.formData().catch(() => null);
  const o = String(fd?.get("razorpay_order_id") ?? ""), p = String(fd?.get("razorpay_payment_id") ?? ""), s = String(fd?.get("razorpay_signature") ?? "");
  if (o && p && s && verifyPaymentSignature(o, p, s)) {
    await markOrderPaid(o, p);
    return go("/fees.html");
  }
  return go("/pay?e=" + encodeURIComponent("Payment முடியவில்லை. மீண்டும் முயற்சிக்கவும்."));
}
