import { sql, getGroup, isActive } from "@/lib/db";
import { sessionGroupId, endSession } from "@/lib/session";

async function activeGroup() {
  const gid = await sessionGroupId();
  if (!gid) {
    await endSession(); // clear an expired / logged-out cookie so the home page doesn't bounce back here
    return { error: Response.json({ error: "login" }, { status: 401 }) };
  }
  const g = await getGroup(gid);
  if (!g) return { error: Response.json({ error: "login" }, { status: 401 }) };
  if (!isActive(g)) return { error: Response.json({ error: "payment" }, { status: 402 }) };
  return { g };
}

export async function GET() {
  const { g, error } = await activeGroup();
  if (error) return error;
  const rows = await sql`SELECT data FROM group_data WHERE group_id = ${g.id}`;
  return Response.json({ name: g.name, username: g.username, paidUntil: g.paid_until, trial: g.trial, data: rows[0]?.data ?? null });
}

export async function PUT(req: Request) {
  const { g, error } = await activeGroup();
  if (error) return error;
  const body = await req.text();
  if (body.length > 2_000_000) return Response.json({ error: "too large" }, { status: 413 });
  let data: { settings?: unknown; months?: unknown };
  try { data = JSON.parse(body); } catch { return Response.json({ error: "bad json" }, { status: 400 }); }
  if (!data?.settings || !Array.isArray(data.months)) return Response.json({ error: "bad data" }, { status: 400 });
  await sql`INSERT INTO group_data (group_id, data, updated_at) VALUES (${g.id}, ${JSON.stringify(data)}::jsonb, now())
    ON CONFLICT (group_id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`;
  return Response.json({ ok: true });
}
