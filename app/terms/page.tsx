import { SITE } from "@/lib/site";

export const metadata = { title: "Terms & Conditions – கட்டண கணக்கு" };

export default function Terms() {
  return (
    <div className="card legal">
      <h1>Terms &amp; Conditions</h1>
      <p className="mute">Last updated: {SITE.updated}</p>
      <h2>1. Service</h2>
      <p>{SITE.brand} ({SITE.url}) is an online fee-record software for tuition centres, schools and coaching classes (e.g. 9th / 10th standard, silambam, dance). It helps a teacher or institution record the monthly fees collected from each student and produces monthly and per-student reports. The service is owned and operated by {SITE.company} (Proprietor: {SITE.owner}), {SITE.location}.</p>
      <h2>2. Not a financial service</h2>
      <p>We only provide software. We do not collect fees from students, hold or transfer any money, or provide banking services. All fees are collected by the institution itself. Totals shown by the app are for record-keeping; the institution is responsible for checking its own accounts.</p>
      <h2>3. Account</h2>
      <p>Each tuition centre / institution registers one account with a username and password. You are responsible for keeping your password safe and for all activity under your account.</p>
      <h2>4. Subscription fee</h2>
      <p>Use of the service costs ₹200 (Indian Rupees two hundred) per institution per year, paid online through Razorpay (UPI, cards, net banking, wallets). Access starts as soon as the payment succeeds and is valid for 12 months. If you instead pay by direct UPI transfer and enter the transaction ID, access starts immediately and we check it against our bank records; if the money was not received, access is withdrawn. Renewing before expiry adds 12 months to the current end date. The subscription does not renew automatically.</p>
      <h2>5. Your data</h2>
      <p>The data you enter belongs to your institution. You can download a backup at any time from the app. See our <a href="/privacy">Privacy Policy</a>.</p>
      <h2>6. Acceptable use</h2>
      <p>You agree not to misuse the service, attempt to access other institutions&apos; data, or use it for any unlawful purpose. We may suspend accounts that do so.</p>
      <h2>7. Availability and liability</h2>
      <p>We try to keep the service available at all times but do not guarantee uninterrupted access. To the extent permitted by law, our total liability is limited to the subscription fee paid by you in the last 12 months.</p>
      <h2>8. Refunds</h2>
      <p>See our <a href="/refund">Refund &amp; Cancellation Policy</a>.</p>
      <h2>9. Governing law</h2>
      <p>These terms are governed by the laws of India. Courts at Thanjavur, Tamil Nadu shall have jurisdiction.</p>
      <h2>10. Contact</h2>
      <p>{SITE.email}</p>
    </div>
  );
}
