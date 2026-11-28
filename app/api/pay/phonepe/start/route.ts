import { sql, getGroup } from "@/lib/db";
import { sessionGroupId } from "@/lib/session";
import { createPayment } from "@/lib/phonepe";
import { PRICE_PAISE } from "@/lib/upi";

const go = (path: string) => new Response(null, { status: 303, headers: { Location: path } });

// "Pay ₹200" button → create a PhonePe order → send the customer to PhonePe's payment page
// (GPay, PhonePe, Paytm, any UPI app, cards). PhonePe brings them back to /api/pay/phonepe/return.
export async function POST(req: Request) {
  const gid = await sessionGroupId();
  const g = gid ? await getGroup(gid) : null;
  if (!g) return go("/login");
  const origin = new URL(req.url).origin;
  const id = `KULU-${g.id}-${Date.now()}`;
  try {
    await sql`INSERT INTO payments (order_id, group_id, amount) VALUES (${id}, ${g.id}, ${PRICE_PAISE})`;
    const url = await createPayment(id, PRICE_PAISE, `${origin}/api/pay/phonepe/return?id=${id}`, g.id);
    return go(url);
  } catch (e) {
    console.error(e);
    return go("/pay?e=" + encodeURIComponent("Payment தொடங்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்."));
  }
}
