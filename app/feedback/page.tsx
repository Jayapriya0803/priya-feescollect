import { getGroup } from "@/lib/db";
import { sessionGroupId } from "@/lib/session";

export const metadata = { title: "கருத்து / Feedback – கட்டண கணக்கு" };

export default async function Feedback({ searchParams }: { searchParams: Promise<{ sent?: string; e?: string }> }) {
  const { sent, e } = await searchParams;
  const gid = await sessionGroupId();
  const g = gid ? await getGroup(gid) : null;

  if (sent)
    return (
      <div className="card legal">
        <h1>நன்றி! 🙏</h1>
        <p>உங்கள் கருத்து எங்களுக்கு கிடைத்தது. App-ஐ மேம்படுத்த இது உதவும்.</p>
        <p>Thank you! We received your feedback.</p>
        <div className="stack">
          <a className="btn" href={g ? "/fees.html" : "/"}>← கணக்குக்கு திரும்ப</a>
          <a className="btn ghost" href="/feedback">இன்னொரு கருத்து எழுத</a>
        </div>
      </div>
    );

  return (
    <div className="card legal">
      <h1>💬 கருத்து / Feedback</h1>
      <p className="mute">App பற்றி உங்கள் கருத்து, பிரச்சனை, அல்லது புதிய வசதி யோசனை எதுவாக இருந்தாலும் எழுதுங்கள்.</p>
      <form method="post" action="/api/feedback">
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend style={{ fontSize: 14, color: "var(--mute)", marginBottom: 6 }}>App எப்படி இருக்கிறது?</legend>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {[["5", "😍 மிக நன்று"], ["4", "🙂 நன்று"], ["3", "😐 பரவாயில்லை"], ["2", "🙁 சரியில்லை"], ["1", "😞 மோசம்"]].map(([v, t]) => (
              <label key={v} style={{ flexDirection: "row", alignItems: "center", gap: 6, border: "1px solid var(--line)", borderRadius: 10, padding: "8px 10px", color: "var(--ink)" }}>
                <input type="radio" name="rating" value={v} style={{ margin: 0 }} /> {t}
              </label>
            ))}
          </div>
        </fieldset>
        <label>உங்கள் கருத்து *
          <textarea name="message" required minLength={3} maxLength={3000} rows={5}
            style={{ font: "inherit", color: "var(--ink)", background: "var(--bg)", border: "1px solid var(--line)", borderRadius: 10, padding: "10px 12px" }} />
        </label>
        <label>பெயர் (விருப்பம்)<input name="name" maxLength={100} defaultValue={g?.name ?? ""} /></label>
        <label>Phone / Email (பதில் வேண்டுமெனில்)<input name="contact" maxLength={100} /></label>
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: -9999 }} />
        {e && <div className="err">{e}</div>}
        <button className="btn">அனுப்பு / Send</button>
      </form>
    </div>
  );
}

export const instant = false;
