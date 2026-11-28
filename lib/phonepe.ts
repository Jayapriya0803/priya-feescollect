// PhonePe Payment Gateway — Standard Checkout v2.
// Env: PHONEPE_CLIENT_ID, PHONEPE_CLIENT_SECRET, PHONEPE_CLIENT_VERSION, PHONEPE_ENV ("sandbox" | "production").
const live = () => process.env.PHONEPE_ENV?.trim() === "production";
const base = () => (live() ? "https://api.phonepe.com/apis/pg" : "https://api-preprod.phonepe.com/apis/pg-sandbox");
const tokenUrl = () =>
  live() ? "https://api.phonepe.com/apis/identity-manager/v1/oauth/token" : "https://api-preprod.phonepe.com/apis/pg-sandbox/v1/oauth/token";

export const phonepeConfigured = () => !!(process.env.PHONEPE_CLIENT_ID?.trim() && process.env.PHONEPE_CLIENT_SECRET?.trim());
export const phonepeLive = live;

let cached: { token: string; exp: number } | null = null;
async function token() {
  if (cached && cached.exp - 60 > Date.now() / 1000) return cached.token;
  const res = await fetch(tokenUrl(), {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.PHONEPE_CLIENT_ID!.trim(),
      client_version: process.env.PHONEPE_CLIENT_VERSION?.trim() || "1",
      client_secret: process.env.PHONEPE_CLIENT_SECRET!.trim(),
      grant_type: "client_credentials",
    }),
  });
  if (!res.ok) throw new Error(`PhonePe token failed: ${res.status} ${await res.text()}`);
  const j = (await res.json()) as { access_token: string; expires_at: number };
  cached = { token: j.access_token, exp: j.expires_at };
  return j.access_token;
}

const headers = async () => ({ "Content-Type": "application/json", Authorization: `O-Bearer ${await token()}` });

/** Creates a checkout order and returns the PhonePe page URL to send the customer to. */
export async function createPayment(merchantOrderId: string, amountPaise: number, redirectUrl: string, groupId: number) {
  const res = await fetch(`${base()}/checkout/v2/pay`, {
    method: "POST",
    headers: await headers(),
    body: JSON.stringify({
      merchantOrderId, amount: amountPaise, expireAfter: 1200,
      metaInfo: { udf1: `group ${groupId}` },
      paymentFlow: { type: "PG_CHECKOUT", message: "Fees Details 1 year subscription", merchantUrls: { redirectUrl } },
    }),
  });
  if (!res.ok) throw new Error(`PhonePe pay failed: ${res.status} ${await res.text()}`);
  return ((await res.json()) as { redirectUrl: string }).redirectUrl;
}

export type OrderStatus = { state: "PENDING" | "FAILED" | "COMPLETED"; amount: number; paymentDetails?: { transactionId: string }[] };

export async function orderStatus(merchantOrderId: string): Promise<OrderStatus> {
  const res = await fetch(`${base()}/checkout/v2/order/${encodeURIComponent(merchantOrderId)}/status?details=false`, {
    headers: await headers(), cache: "no-store",
  });
  if (!res.ok) throw new Error(`PhonePe status failed: ${res.status} ${await res.text()}`);
  return (await res.json()) as OrderStatus;
}
