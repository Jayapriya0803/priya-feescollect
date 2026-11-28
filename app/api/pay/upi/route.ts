import { getGroup, submitUpiPayment } from "@/lib/db";
import { sessionGroupId } from "@/lib/session";
import { PRICE_PAISE, cleanUtr, isUtr } from "@/lib/upi";

const go = (path: string) => new Response(null, { status: 303, headers: { Location: path } });
const fail = (msg: string) => go("/pay?e=" + encodeURIComponent(msg));

// Customer scanned the QR, paid, and typed the 12-digit UPI transaction ID. Access starts now;
// the admin checks the bank statement later at /admin.
export async function POST(req: Request) {
  const gid = await sessionGroupId();
  const g = gid ? await getGroup(gid) : null;
  if (!g) return go("/login");
  const fd = await req.formData().catch(() => null);
  const utr = cleanUtr(String(fd?.get("utr") ?? ""));
  if (!isUtr(utr)) return fail("12 இலக்க UPI Transaction ID-ஐ சரியாக உள்ளிடவும்.");
  if (!(await submitUpiPayment(g.id, utr, PRICE_PAISE))) return fail("இந்த Transaction ID ஏற்கனவே பயன்படுத்தப்பட்டது.");
  return go("/fees.html");
}
