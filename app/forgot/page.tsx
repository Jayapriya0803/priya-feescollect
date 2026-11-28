import Link from "next/link";
import { SITE } from "@/lib/site";

export const metadata = { title: "Password மறந்துவிட்டதா? – கட்டண கணக்கு" };

export default async function Forgot({ searchParams }: { searchParams: Promise<{ sent?: string; e?: string }> }) {
  const { sent, e } = await searchParams;

  if (sent)
    return (
      <div className="card legal">
        <h1>கோரிக்கை கிடைத்தது 🙏</h1>
        <p>பதிவு செய்த Phone எண்ணுக்கு நாங்கள் அழைத்து சரிபார்த்து, புதிய password தருவோம்.</p>
        <p className="mute">We received your request. We will call your registered phone number, verify it, and give you a new password.</p>
        <Link className="btn" href="/login">← உள்நுழைவுக்கு திரும்ப</Link>
      </div>
    );

  return (
    <div className="card">
      <h1>Password மறந்துவிட்டதா?</h1>
      <p className="mute">
        பதிவு செய்யும்போது கொடுத்த Phone எண்ணை எழுதுங்கள். நாங்கள் அந்த எண்ணுக்கு அழைத்து சரிபார்த்து, புதிய password தருவோம்.
      </p>
      <form method="post" action="/api/auth/forgot">
        <label>Username (நினைவில் இருந்தால்)<input name="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="username" maxLength={30} /></label>
        <label>பதிவு செய்த Phone எண் *<input name="phone" inputMode="tel" required minLength={10} maxLength={20} autoComplete="tel" /></label>
        <label>நிறுவனத்தின் பெயர் (Tuition / Class name) / குறிப்பு (விருப்பம்)<input name="note" maxLength={200} /></label>
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: -9999 }} />
        {e && <div className="err">{e}</div>}
        <button className="btn">அனுப்பு / Send</button>
      </form>
      <p className="mute">அவசரமா? <Link href="/contact">எங்களை தொடர்பு கொள்ளுங்கள்</Link> ({SITE.company})</p>
    </div>
  );
}

export const instant = false;
