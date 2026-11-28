import { SITE } from "@/lib/site";

export const metadata = { title: "Delete account – கட்டண கணக்கு" };

export default function DeleteAccount() {
  const subject = encodeURIComponent("Delete my Fees Kanakku account");
  return (
    <div className="card legal">
      <h1>Delete your account</h1>
      <p className="mute">{SITE.brand} · {SITE.company}</p>
      <h2>How to request deletion</h2>
      <ol>
        <li>Email <a href={`mailto:${SITE.email}?subject=${subject}`}>{SITE.email}</a> with the subject <b>&quot;Delete my Fees Kanakku account&quot;</b>.</li>
        <li>Include your <b>institution name</b> and <b>username</b>. Send it from the email address or phone number you registered with, if you gave one.</li>
        <li>We confirm and delete the account within <b>7 days</b>.</li>
      </ol>
      <p>Before deleting, you can download a backup of your data from the app (காப்பு / Backup section).</p>
      <h2>What is deleted</h2>
      <ul>
        <li>Your login (username and password).</li>
        <li>All records: classes, student names, phone numbers and monthly fee entries.</li>
      </ul>
      <h2>What is kept</h2>
      <p>Payment records (payment ID, amount and date) are kept for up to 8 years because Indian tax and accounting laws require it. They are not used for anything else.</p>
      <h2>கணக்கை நீக்க</h2>
      <p>உங்கள் நிறுவன பெயர் மற்றும் பயனர் பெயருடன் {SITE.email} என்ற முகவரிக்கு மின்னஞ்சல் அனுப்பவும். 7 நாட்களுக்குள் உங்கள் கணக்கு மற்றும் அனைத்து விவரங்களும் நீக்கப்படும்.</p>
    </div>
  );
}
