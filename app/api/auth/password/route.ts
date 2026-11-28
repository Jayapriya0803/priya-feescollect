import bcrypt from "bcryptjs";
import { sql, ensureSchema } from "@/lib/db";
import { sessionGroupId, startSession } from "@/lib/session";
import { readBody, formRedirect } from "@/lib/form";

// Logged-in group leader changes their own password (must know the current one).
// Other phones/browsers logged in to this group are logged out; this one stays logged in.
export async function POST(req: Request) {
  const gid = await sessionGroupId();
  if (!gid) return formRedirect(req, "/login");
  const { data } = await readBody(req);
  const fail = (e: string) => formRedirect(req, "/change-password", e);
  const current = String(data.current ?? ""), password = String(data.password ?? "");
  if (password.length < 6) return fail("புதிய password குறைந்தது 6 எழுத்துகள் இருக்க வேண்டும்");
  if (password !== String(data.confirm ?? "")) return fail("இரண்டு புதிய password-ம் ஒன்றாக இல்லை");
  await ensureSchema();
  const rows = await sql`SELECT password_hash FROM groups WHERE id = ${gid}`;
  if (!rows.length || !(await bcrypt.compare(current, rows[0].password_hash))) return fail("இப்போதைய password தவறு");
  // New token version logs out every other device; then re-issue this device's login.
  await sql`UPDATE groups SET password_hash = ${await bcrypt.hash(password, 10)}, token_version = token_version + 1 WHERE id = ${gid}`;
  await startSession(gid);
  return formRedirect(req, "/change-password?ok=1");
}
