import { cookies } from "next/headers";

// Set by proxy.ts when the site is opened from the Google Play (TWA) Android app.
// Inside the Play app we never show prices or payment options (Google Play billing policy);
// people pay on the website instead.
export const APP_COOKIE = "fees_app";

export async function inApp() {
  return (await cookies()).get(APP_COOKIE)?.value === "1";
}
