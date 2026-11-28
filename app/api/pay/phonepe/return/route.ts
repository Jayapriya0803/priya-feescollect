import { sql, markOrderPaid } from "@/lib/db";
import { orderStatus } from "@/lib/phonepe";

const go = (path: string) => new Response(null, { status: 303, headers: { Location: path } });
const fail = (msg: string) => go("/pay?e=" + encodeURIComponent(msg));

// PhonePe sends the customer back here. We never trust the redirect itself: we ask PhonePe
// for the order status server-to-server, and only a COMPLETED order for the full amount counts.
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id") ?? "";
  const rows = id ? await sql`SELECT amount, status FROM payments WHERE order_id = ${id}` : [];
  if (!rows.length) return fail("Payment கண்டுபிடிக்க முடியவில்லை.");
  if (rows[0].status === "paid") return go("/fees.html");
  let st;
  try {
    st = await orderStatus(id);
  } catch (e) {
    console.error(e);
    return fail("Payment நிலையை சரிபார்க்க முடியவில்லை. சில நிமிடங்களில் மீண்டும் முயற்சிக்கவும்.");
  }
  if (st.state === "COMPLETED" && st.amount === rows[0].amount) {
    await markOrderPaid(id, st.paymentDetails?.[0]?.transactionId ?? "");
    return go("/fees.html");
  }
  if (st.state === "PENDING")
    return go(`/pay?pending=${encodeURIComponent(id)}`);
  return fail("Payment தோல்வியடைந்தது. பணம் எடுக்கப்பட்டிருந்தால் தானாக திரும்ப வரும். மீண்டும் முயற்சிக்கவும்.");
}
