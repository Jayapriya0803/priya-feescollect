import { markOrderPaid } from "@/lib/db";
import { verifyWebhookSignature } from "@/lib/razorpay";

// Backup path: activates the account even if the browser closes before /api/pay/callback runs.
// Configure in Razorpay Dashboard → Webhooks → URL: https://<site>/api/razorpay/webhook, event: payment.captured
export async function POST(req: Request) {
  const body = await req.text();
  const sig = req.headers.get("x-razorpay-signature") ?? "";
  if (!process.env.RAZORPAY_WEBHOOK_SECRET || !verifyWebhookSignature(body, sig))
    return new Response("bad signature", { status: 400 });
  const evt = JSON.parse(body);
  const pay = evt?.payload?.payment?.entity;
  if ((evt.event === "payment.captured" || evt.event === "order.paid") && pay?.order_id)
    await markOrderPaid(pay.order_id, pay.id);
  return new Response("ok");
}
