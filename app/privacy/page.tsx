import { SITE } from "@/lib/site";

export const metadata = { title: "Privacy Policy – கட்டண கணக்கு" };

export default function Privacy() {
  return (
    <div className="card legal">
      <h1>Privacy Policy</h1>
      <p className="mute">Last updated: {SITE.updated}</p>
      <h2>What we collect</h2>
      <ul>
        <li>Account details: institution name, username, phone number (optional) and password (stored only in encrypted/hashed form).</li>
        <li>Records you enter: class / batch names, student names, phone numbers and monthly fee amounts collected.</li>
        <li>Payment records: Razorpay order and payment IDs (or the UPI transaction ID you enter), the amount and the date. Card, UPI and bank details are handled by Razorpay; we never see or store them.</li>
      </ul>
      <h2>How we use it</h2>
      <p>Only to provide the service: to log you in, save and show your institution&apos;s fee records, and activate your yearly subscription. We do not sell, rent or share your data with anyone, and we do not show advertisements.</p>
      <h2>Where it is stored</h2>
      <p>Data is stored securely with our hosting providers (Vercel and Neon) and is accessible only after logging in to your institution&apos;s account. A session cookie is used to keep you logged in. In the Android app, a random device id cookie is used only to count how many phones use the app (it contains no name, phone number or account data).</p>
      <h2>Your choices</h2>
      <p>You can download a backup of your data from the app at any time. To delete your account and all its data, email us at {SITE.email} from your registered details and we will delete it within 7 days.</p>
      <h2>Contact</h2>
      <p>{SITE.company} (Proprietor: {SITE.owner}), {SITE.location} — {SITE.email}</p>
    </div>
  );
}
