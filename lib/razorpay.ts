import crypto from "node:crypto";

import { PRICE_PAISE } from "@/lib/upi";

export const razorpayConfigured = () => !!(process.env.RAZORPAY_KEY_ID?.trim() && process.env.RAZORPAY_KEY_SECRET?.trim());

const auth = () =>
  "Basic " + Buffer.from(`${process.env.RAZORPAY_KEY_ID?.trim()}:${process.env.RAZORPAY_KEY_SECRET?.trim()}`).toString("base64");

export async function createOrder(groupId: number) {
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { Authorization: auth(), "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: PRICE_PAISE, currency: "INR",
      receipt: `g${groupId}-${Date.now()}`,
      notes: { group_id: String(groupId) },
    }),
  });
  if (!res.ok) throw new Error(`Razorpay order failed: ${res.status} ${await res.text()}`);
  return (await res.json()) as { id: string; amount: number; currency: string };
}

const safeEqual = (a: string, b: string) =>
  a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

export function verifyPaymentSignature(orderId: string, paymentId: string, signature: string) {
  const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!.trim())
    .update(`${orderId}|${paymentId}`).digest("hex");
  return safeEqual(expected, signature);
}

export function verifyWebhookSignature(body: string, signature: string) {
  const expected = crypto.createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!.trim()).update(body).digest("hex");
  return safeEqual(expected, signature);
}
