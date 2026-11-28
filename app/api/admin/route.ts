import bcrypt from "bcryptjs";
import { reviewPayment, setPassword, closeResetRequest, activateGroup } from "@/lib/db";

const back = (q = "") => new Response(null, { status: 303, headers: { Location: "/admin" + q + "#reset" } });

// Protected by HTTP Basic auth in proxy.ts.
export async function POST(req: Request) {
  const fd = await req.formData().catch(() => null);
  const id = String(fd?.get("id") ?? ""), action = String(fd?.get("action") ?? "");
  if (action === "set-password") {
    const username = String(fd?.get("username") ?? "").trim().toLowerCase();
    const password = String(fd?.get("password") ?? "").trim();
    if (password.length < 6) return back("?pwerr=" + encodeURIComponent("Password must be at least 6 characters"));
    const g = await setPassword(username, await bcrypt.hash(password, 10));
    if (!g) return back("?pwerr=" + encodeURIComponent(`No group with username "${username}"`));
    if (id) await closeResetRequest(Number(id));
    return back("?pwok=" + encodeURIComponent(g.username));
  }
  if ((action === "activate-year" || action === "add-trial") && id) {
    await activateGroup(Number(id), action === "activate-year" ? "year" : "trial");
    return new Response(null, { status: 303, headers: { Location: "/admin#groups" } });
  }
  if (action === "dismiss" && id) {
    await closeResetRequest(Number(id));
    return back();
  }
  if (id && (action === "verify" || action === "reject")) await reviewPayment(id, action);
  return new Response(null, { status: 303, headers: { Location: "/admin" } });
}
