import { cookies } from "next/headers";
import { recordAppOpen } from "@/lib/db";
import { sessionGroupId } from "@/lib/session";
import { APP_COOKIE } from "@/lib/app";

const DEV = "fees_dev";

// Called (at most once an hour) when a page is opened inside the Google Play app.
// Each phone gets a random id cookie so it is counted once; no personal data is stored.
export async function POST() {
  const jar = await cookies();
  if (jar.get(APP_COOKIE)?.value !== "1") return new Response(null, { status: 204 });
  let id = jar.get(DEV)?.value ?? "";
  if (!/^[0-9a-f-]{36}$/.test(id)) {
    id = crypto.randomUUID();
    jar.set(DEV, id, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 * 5 });
  }
  await recordAppOpen(id, await sessionGroupId());
  return new Response(null, { status: 204 });
}
