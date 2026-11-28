import { addResetRequest, phoneKey } from "@/lib/db";
import { readBody, formRedirect } from "@/lib/form";

const clip = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);

// Forgot password: only records a request. The admin calls the registered phone, checks it,
// and sets a new password in /admin. Same reply whether or not the phone matches a group.
export async function POST(req: Request) {
  const { data } = await readBody(req);
  if (data.website) return formRedirect(req, "/forgot?sent=1"); // hidden field: bots fill it
  const phone = clip(data.phone, 20);
  if (phoneKey(phone).length !== 10) return formRedirect(req, "/forgot", "சரியான 10 இலக்க Phone எண்ணை எழுதவும்");
  await addResetRequest({ username: clip(data.username, 30).toLowerCase(), phone, note: clip(data.note, 200) });
  return formRedirect(req, "/forgot?sent=1");
}
