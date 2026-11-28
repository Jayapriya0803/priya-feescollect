import { SITE } from "@/lib/site";

export const metadata = { title: "Contact Us – கட்டண கணக்கு" };

export default function Contact() {
  return (
    <div className="card legal">
      <h1>Contact Us / தொடர்பு கொள்ள</h1>
      <p><b>{SITE.brand}</b> is a product of <b>{SITE.company}</b> (Proprietor: {SITE.owner}).</p>
      <p>Email: <a href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
      <p>Location: {SITE.location}</p>
      <p>We reply to all queries within 2 working days. / அனைத்து கேள்விகளுக்கும் 2 வேலை நாட்களுக்குள் பதில் அளிக்கப்படும்.</p>
    </div>
  );
}
