import { SITE } from "@/lib/site";

export const metadata = { title: "Refund & Cancellation Policy – கட்டண கணக்கு" };

export default function Refund() {
  return (
    <div className="card legal">
      <h1>Refund &amp; Cancellation Policy</h1>
      <p className="mute">Last updated: {SITE.updated}</p>
      <ul>
        <li>The yearly subscription is ₹200 per institution. There is no automatic renewal, so there is nothing to cancel — access simply ends after 12 months unless you pay again.</li>
        <li><b>7-day refund:</b> if you are not satisfied, email {SITE.email} within 7 days of payment with your username and we will refund the full ₹200.</li>
        <li><b>Duplicate or failed payments:</b> if you were charged twice, or money was debited but the account was not activated, we will refund the extra amount in full.</li>
        <li>After 7 days, payments are non-refundable.</li>
        <li>Approved refunds are made to the original payment method within 5–7 working days.</li>
      </ul>
      <p>பணம் செலுத்திய 7 நாட்களுக்குள் கேட்டால் ₹200 முழுமையாக திருப்பி தரப்படும். இருமுறை கட்டணம் பிடிக்கப்பட்டால் கூடுதல் தொகை திருப்பி தரப்படும்.</p>
      <p>This service is digital software; there is no physical shipping or delivery. Access is given immediately after successful payment.</p>
    </div>
  );
}
