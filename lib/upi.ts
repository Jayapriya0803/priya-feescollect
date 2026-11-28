import QRCode from "qrcode";

export const PRICE_PAISE = Number(process.env.PRICE_PAISE || 20000); // ₹200
export const UPI_ID = process.env.UPI_ID?.trim() || "jp.naga85-1@okhdfcbank";
const UPI_NAME = process.env.UPI_NAME?.trim() || "Jayapriya Prabu";

/** UPI transaction ID (UTR) is 12 digits in GPay, PhonePe, Paytm and BHIM. */
export const cleanUtr = (s: string) => s.replace(/\s+/g, "");
export const isUtr = (s: string) => /^\d{12}$/.test(s);

/** upi://pay link with the amount filled in. The same string is encoded in the QR. */
export function upiLink(note: string, scheme = "upi://pay") {
  const q = new URLSearchParams({ pa: UPI_ID, pn: UPI_NAME, am: (PRICE_PAISE / 100).toFixed(2), cu: "INR", tn: note });
  return `${scheme}?${q.toString().replace(/\+/g, "%20").replace(/%40/g, "@")}`;
}

/** One-tap buttons that open a specific app with the UPI ID and amount filled in. */
export const appLinks = (note: string) => [
  { name: "PhonePe", href: upiLink(note, "phonepe://pay") },
  { name: "Paytm", href: upiLink(note, "paytmmp://pay") },
  { name: "வேறு UPI app", href: upiLink(note) },
];

export const qrDataUrl = (link: string) => QRCode.toDataURL(link, { width: 560, margin: 2, errorCorrectionLevel: "M" });
