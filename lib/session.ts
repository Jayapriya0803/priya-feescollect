import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { sql, ensureSchema } from "./db";

const COOKIE = "fees_session";
const key = () => new TextEncoder().encode(process.env.SESSION_SECRET!);

async function tokenVersion(groupId: number): Promise<number | null> {
  await ensureSchema();
  const rows = await sql`SELECT token_version FROM groups WHERE id = ${groupId}`;
  return rows.length ? rows[0].token_version : null;
}

export async function startSession(groupId: number) {
  const tv = (await tokenVersion(groupId)) ?? 0;
  const token = await new SignJWT({ gid: groupId, tv })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(key());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function sessionGroupId(): Promise<number | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    if (typeof payload.gid !== "number") return null;
    // Password changed since this login (or group deleted) → this device is logged out.
    // Cookies from before token versions existed have no tv and count as version 0.
    const tv = await tokenVersion(payload.gid);
    return tv !== null && tv === (typeof payload.tv === "number" ? payload.tv : 0) ? payload.gid : null;
  } catch {
    return null;
  }
}
