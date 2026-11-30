import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let client: NeonQueryFunction<false, false> | null = null;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function sql(strings: TemplateStringsArray, ...values: unknown[]): Promise<Record<string, any>[]> {
  client ??= neon(process.env.DATABASE_URL!);
  return client(strings, ...values);
}

let ready: Promise<unknown> | null = null;
export function ensureSchema() {
  ready ??= (async () => {
    await sql`CREATE TABLE IF NOT EXISTS groups (
      id SERIAL PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT,
      paid_until TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
    // Bumped on every password change; login cookies carry it, so older logins stop working.
    await sql`ALTER TABLE groups ADD COLUMN IF NOT EXISTS token_version INT NOT NULL DEFAULT 0`;
    // true while the group is on the free trial (cleared by any payment or admin activation).
    await sql`ALTER TABLE groups ADD COLUMN IF NOT EXISTS trial BOOLEAN NOT NULL DEFAULT false`;
    await sql`CREATE TABLE IF NOT EXISTS group_data (
      group_id INT PRIMARY KEY REFERENCES groups(id) ON DELETE CASCADE,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
    await sql`CREATE TABLE IF NOT EXISTS payments (
      order_id TEXT PRIMARY KEY,
      group_id INT NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
      amount INT NOT NULL,
      payment_id TEXT,
      status TEXT NOT NULL DEFAULT 'created',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      paid_at TIMESTAMPTZ
    )`;
    await sql`CREATE TABLE IF NOT EXISTS feedback (
      id SERIAL PRIMARY KEY,
      group_id INT REFERENCES groups(id) ON DELETE SET NULL,
      name TEXT,
      contact TEXT,
      rating INT,
      message TEXT NOT NULL,
      from_app BOOLEAN NOT NULL DEFAULT false,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
    // Phones that opened the Google Play app: one row per phone (random id cookie, nothing personal).
    await sql`CREATE TABLE IF NOT EXISTS app_devices (
      id TEXT PRIMARY KEY,
      first_seen TIMESTAMPTZ NOT NULL DEFAULT now(),
      last_seen TIMESTAMPTZ NOT NULL DEFAULT now(),
      opens INT NOT NULL DEFAULT 1,
      group_id INT REFERENCES groups(id) ON DELETE SET NULL
    )`;
    // Language picked in the app (lib/langs.ts code), last reported by that institution / phone.
    await sql`ALTER TABLE groups ADD COLUMN IF NOT EXISTS lang TEXT`;
    await sql`ALTER TABLE app_devices ADD COLUMN IF NOT EXISTS lang TEXT`;
    await sql`CREATE TABLE IF NOT EXISTS reset_requests (
      id SERIAL PRIMARY KEY,
      username TEXT,
      phone TEXT NOT NULL,
      note TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      done_at TIMESTAMPTZ
    )`;
  })().catch((e) => { ready = null; throw e; });
  return ready;
}

export type Group = { id: number; username: string; name: string; paid_until: string | null; trial: boolean };

/** Every new group gets this many days free at signup. */
export const TRIAL_DAYS = 30;

export async function getGroup(id: number): Promise<Group | null> {
  await ensureSchema();
  const rows = await sql`SELECT id, username, name, paid_until, trial FROM groups WHERE id = ${id}`;
  return (rows[0] as Group) ?? null;
}

export const isActive = (g: Group) => !!g.paid_until && new Date(g.paid_until) > new Date();

/** Gateway payment confirmed by PhonePe: mark paid and add one year. Idempotent per order. */
export async function markOrderPaid(orderId: string, paymentId: string) {
  await ensureSchema();
  const updated = await sql`UPDATE payments SET status = 'paid', payment_id = ${paymentId}, paid_at = now()
    WHERE order_id = ${orderId} AND status = 'created' RETURNING group_id`;
  if (!updated.length) return;
  await sql`UPDATE groups SET paid_until = GREATEST(COALESCE(paid_until, now()), now()) + interval '1 year', trial = false
    WHERE id = ${updated[0].group_id}`;
}

/**
 * Records a UPI payment the customer reports (by UTR) and gives one year of access right away.
 * The admin checks the bank later and verifies or rejects it. A UTR can be used only once.
 * Returns false if that UTR was already submitted.
 */
export async function submitUpiPayment(groupId: number, utr: string, amount: number) {
  await ensureSchema();
  const ins = await sql`INSERT INTO payments (order_id, group_id, amount, payment_id, status, paid_at)
    VALUES (${"upi-" + utr}, ${groupId}, ${amount}, ${utr}, 'submitted', now())
    ON CONFLICT (order_id) DO NOTHING RETURNING order_id`;
  if (!ins.length) return false;
  await sql`UPDATE groups SET paid_until = GREATEST(COALESCE(paid_until, now()), now()) + interval '1 year', trial = false
    WHERE id = ${groupId}`;
  return true;
}

/** Admin decision on a submitted UPI payment. Rejecting takes back the year it gave. */
export async function reviewPayment(orderId: string, action: "verify" | "reject") {
  await ensureSchema();
  const status = action === "verify" ? "verified" : "rejected";
  const upd = await sql`UPDATE payments SET status = ${status}
    WHERE order_id = ${orderId} AND status = 'submitted' RETURNING group_id`;
  if (upd.length && action === "reject")
    await sql`UPDATE groups SET paid_until = paid_until - interval '1 year' WHERE id = ${upd[0].group_id}`;
}

export async function listPayments() {
  await ensureSchema();
  return sql`SELECT p.order_id, p.payment_id, p.amount, p.status, p.created_at,
      g.name, g.username, g.phone, g.paid_until
    FROM payments p JOIN groups g ON g.id = p.group_id
    WHERE p.status <> 'created'
    ORDER BY (p.status = 'submitted') DESC, p.created_at DESC LIMIT 200`;
}

export async function addFeedback(f: { groupId: number | null; name: string; contact: string; rating: number | null; message: string; fromApp: boolean }) {
  await ensureSchema();
  await sql`INSERT INTO feedback (group_id, name, contact, rating, message, from_app)
    VALUES (${f.groupId}, ${f.name || null}, ${f.contact || null}, ${f.rating}, ${f.message}, ${f.fromApp})`;
}

export async function listFeedback() {
  await ensureSchema();
  return sql`SELECT f.id, f.name, f.contact, f.rating, f.message, f.from_app, f.created_at, g.name AS group_name, g.username
    FROM feedback f LEFT JOIN groups g ON g.id = f.group_id
    ORDER BY f.created_at DESC LIMIT 200`;
}

/** Last 10 digits of a phone number, so "+91 98765 43210" and "9876543210" match. */
export const phoneKey = (p: string) => p.replace(/\D/g, "").slice(-10);

/** Forgot-password request from the login page. The admin checks the phone and sets a new password. */
export async function addResetRequest(r: { username: string; phone: string; note: string }) {
  await ensureSchema();
  const recent = await sql`SELECT count(*)::int AS n FROM reset_requests
    WHERE status = 'pending' AND created_at > now() - interval '1 day' AND phone = ${r.phone}`;
  if (recent[0].n >= 3) return; // same phone already asked several times today
  await sql`INSERT INTO reset_requests (username, phone, note) VALUES (${r.username || null}, ${r.phone}, ${r.note || null})`;
}

type ResetMatch = { id: number; username: string; name: string; phone: string; sameUsername: boolean };
export type ResetRequest = { id: number; username: string | null; phone: string; note: string | null; created_at: string; matches: ResetMatch[] };

/** Pending requests, each with the groups whose registered phone matches the phone they typed. */
export async function listResetRequests(): Promise<ResetRequest[]> {
  await ensureSchema();
  const reqs = await sql`SELECT id, username, phone, note, created_at FROM reset_requests
    WHERE status = 'pending' ORDER BY created_at DESC LIMIT 100`;
  if (!reqs.length) return [];
  const groups = await sql`SELECT id, username, name, phone FROM groups WHERE phone IS NOT NULL`;
  return reqs.map((r) => {
    const key = phoneKey(r.phone);
    const byPhone = key.length === 10 ? groups.filter((g) => phoneKey(g.phone) === key) : [];
    return {
      id: r.id, username: r.username, phone: r.phone, note: r.note, created_at: r.created_at,
      matches: byPhone.map((g) => ({ id: g.id, username: g.username, name: g.name, phone: g.phone, sameUsername: !!r.username && g.username === r.username })),
    };
  });
}

export async function closeResetRequest(id: number) {
  await ensureSchema();
  await sql`UPDATE reset_requests SET status = 'done', done_at = now() WHERE id = ${id}`;
}

/** Admin sets a new password for a group (logs out all its devices). Returns the group, or null if the username doesn't exist. */
export async function setPassword(username: string, hash: string) {
  await ensureSchema();
  const rows = await sql`UPDATE groups SET password_hash = ${hash}, token_version = token_version + 1 WHERE username = ${username} RETURNING id, username, name`;
  return rows[0] ?? null;
}

/** Play app opened on a phone: count it once per phone, keep last-seen and number of opens. */
export async function recordAppOpen(deviceId: string, groupId: number | null) {
  await ensureSchema();
  await sql`INSERT INTO app_devices (id, group_id) VALUES (${deviceId}, ${groupId})
    ON CONFLICT (id) DO UPDATE SET last_seen = now(), opens = app_devices.opens + 1,
      group_id = COALESCE(EXCLUDED.group_id, app_devices.group_id)`;
}

export async function appStats() {
  await ensureSchema();
  const [t] = await sql`SELECT count(*)::int AS total,
      count(*) FILTER (WHERE last_seen > now() - interval '1 day')::int AS day,
      count(*) FILTER (WHERE last_seen > now() - interval '7 days')::int AS week,
      count(*) FILTER (WHERE group_id IS NOT NULL)::int AS logged_in
    FROM app_devices`;
  const recent = await sql`SELECT d.first_seen, d.last_seen, d.opens, g.name AS group_name, g.username
    FROM app_devices d LEFT JOIN groups g ON g.id = d.group_id ORDER BY d.first_seen DESC LIMIT 100`;
  return { ...(t as { total: number; day: number; week: number; logged_in: number }), recent };
}

/** All groups for /admin, unpaid / ending soonest first. */
export async function listGroups() {
  await ensureSchema();
  return sql`SELECT id, username, name, phone, paid_until, trial, created_at, lang FROM groups
    ORDER BY (paid_until IS NULL OR paid_until < now()) DESC, paid_until ASC NULLS FIRST LIMIT 500`;
}

/**
 * Admin activation. "year": paid for 1 year (after any time still left), ends the trial.
 * "trial": 30 more free days (after any time still left).
 */
export async function activateGroup(id: number, kind: "year" | "trial") {
  await ensureSchema();
  if (kind === "year")
    await sql`UPDATE groups SET paid_until = GREATEST(COALESCE(paid_until, now()), now()) + interval '1 year', trial = false WHERE id = ${id}`;
  else
    await sql`UPDATE groups SET paid_until = GREATEST(COALESCE(paid_until, now()), now()) + make_interval(days => ${TRIAL_DAYS}),
      trial = (paid_until IS NULL OR paid_until < now() OR trial) WHERE id = ${id}`;
}

/** Language the app is used in (sent by /fees.html via /api/lang): for the institution and, in the Play app, the phone. */
export async function setLanguage(groupId: number | null, deviceId: string | null, lang: string) {
  await ensureSchema();
  if (groupId) await sql`UPDATE groups SET lang = ${lang} WHERE id = ${groupId}`;
  if (deviceId) await sql`UPDATE app_devices SET lang = ${lang} WHERE id = ${deviceId}`;
}

/** For /admin: how many institutions and Play app phones use each language (null = not reported yet). */
export async function langStats() {
  await ensureSchema();
  const [groups, phones] = await Promise.all([
    sql`SELECT lang, count(*)::int AS n FROM groups GROUP BY lang`,
    sql`SELECT lang, count(*)::int AS n FROM app_devices GROUP BY lang`,
  ]);
  const map = (rows: Record<string, unknown>[]) => Object.fromEntries(rows.map((r) => [String(r.lang ?? ""), Number(r.n)]));
  return { groups: map(groups), phones: map(phones) };
}

/** Overview numbers for the top of /admin. */
export async function adminOverview() {
  await ensureSchema();
  const [[g], [p]] = await Promise.all([
    sql`SELECT count(*)::int AS total,
        count(*) FILTER (WHERE paid_until > now() AND NOT trial)::int AS paid,
        count(*) FILTER (WHERE paid_until > now() AND trial)::int AS trial,
        count(*) FILTER (WHERE paid_until IS NULL OR paid_until <= now())::int AS stopped,
        count(*) FILTER (WHERE created_at > now() - interval '7 days')::int AS new_week,
        (SELECT count(*)::int FROM group_data WHERE updated_at > now() - interval '1 day') AS used_day,
        (SELECT count(*)::int FROM group_data WHERE updated_at > now() - interval '7 days') AS used_week
      FROM groups`,
    sql`SELECT count(*) FILTER (WHERE status IN ('paid', 'verified'))::int AS ok,
        COALESCE(sum(amount) FILTER (WHERE status IN ('paid', 'verified')), 0)::int AS ok_paise,
        count(*) FILTER (WHERE status = 'submitted')::int AS to_check,
        COALESCE(sum(amount) FILTER (WHERE status = 'submitted'), 0)::int AS to_check_paise
      FROM payments`,
  ]);
  return { groups: g as Record<string, number>, payments: p as Record<string, number> };
}
