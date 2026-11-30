import { cookies } from "next/headers";
import { setLanguage } from "@/lib/db";
import { sessionGroupId } from "@/lib/session";
import { isLang } from "@/lib/langs";

// /fees.html reports the language it is shown in (once a day, or when it changes), for /admin.
// Saved on the logged-in institution and, inside the Google Play app, on that phone's anonymous id.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const lang = body?.lang;
  if (!isLang(lang)) return new Response(null, { status: 400 });
  const groupId = await sessionGroupId();
  const dev = (await cookies()).get("fees_dev")?.value ?? "";
  const deviceId = /^[0-9a-f-]{36}$/.test(dev) ? dev : null;
  if (!groupId && !deviceId) return new Response(null, { status: 401 });
  await setLanguage(groupId, deviceId, lang);
  return new Response(null, { status: 204 });
}
