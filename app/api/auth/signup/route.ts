import bcrypt from "bcryptjs";
import { sql, ensureSchema, TRIAL_DAYS } from "@/lib/db";
import { startSession } from "@/lib/session";
import { readBody, formRedirect } from "@/lib/form";

export async function POST(req: Request) {
  const { data, isForm } = await readBody(req);
  const fail = (error: string, status: number) =>
    isForm ? formRedirect(req, "/signup", error) : Response.json({ error }, { status });
  const { name, username, password, phone } = data;
  const u = String(username ?? "").trim().toLowerCase();
  if (!String(name ?? "").trim() || !/^[a-z0-9_.]{3,30}$/.test(u))
    return fail("நிறுவன பெயர் மற்றும் சரியான username (3–30 ஆங்கில எழுத்து/எண், இடைவெளி இல்லாமல்) தேவை", 400);
  if (String(password ?? "").length < 6) return fail("Password குறைந்தது 6 எழுத்துகள் இருக்க வேண்டும்", 400);

  await ensureSchema();
  const hash = await bcrypt.hash(String(password), 10);
  // New groups start with a free trial, so they can use the app straight away (also inside the Play app).
  const rows = await sql`INSERT INTO groups (username, password_hash, name, phone, paid_until, trial)
    VALUES (${u}, ${hash}, ${String(name).trim()}, ${String(phone ?? "").trim() || null}, now() + make_interval(days => ${TRIAL_DAYS}), true)
    ON CONFLICT (username) DO NOTHING RETURNING id`;
  if (!rows.length) return fail("இந்த username ஏற்கனவே உள்ளது", 409);
  await startSession(rows[0].id);
  return isForm ? formRedirect(req, "/fees.html") : Response.json({ ok: true });
}
