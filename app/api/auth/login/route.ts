import bcrypt from "bcryptjs";
import { sql, ensureSchema } from "@/lib/db";
import { startSession } from "@/lib/session";
import { readBody, formRedirect } from "@/lib/form";

export async function POST(req: Request) {
  const { data, isForm } = await readBody(req);
  await ensureSchema();
  const rows = await sql`SELECT id, password_hash FROM groups WHERE username = ${String(data.username ?? "").trim().toLowerCase()}`;
  const ok = rows.length && (await bcrypt.compare(String(data.password ?? ""), rows[0].password_hash));
  if (!ok) {
    const error = "Username அல்லது password தவறு";
    return isForm ? formRedirect(req, "/login", error) : Response.json({ error }, { status: 401 });
  }
  await startSession(rows[0].id);
  return isForm ? formRedirect(req, "/fees.html") : Response.json({ ok: true });
}
