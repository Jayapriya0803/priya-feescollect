import { getGroup } from "@/lib/db";
import { sessionGroupId } from "@/lib/session";

export const metadata = { title: "Password மாற்று – கட்டண கணக்கு" };

export default async function ChangePassword({ searchParams }: { searchParams: Promise<{ ok?: string; e?: string }> }) {
  const { ok, e } = await searchParams;
  const gid = await sessionGroupId();
  const g = gid ? await getGroup(gid) : null;

  if (ok)
    return (
      <div className="card legal">
        <h1>✅ Password மாற்றப்பட்டது</h1>
        <p>அடுத்த முறை உள்நுழையும்போது புதிய password-ஐ பயன்படுத்துங்கள்.</p>
        <p>🔒 இந்த கணக்கில் உள்நுழைந்திருந்த மற்ற phone / கணினிகள் அனைத்தும் வெளியேற்றப்பட்டன. இந்த phone மட்டும் உள்நுழைந்தே இருக்கும்.</p>
        <p className="mute">Your password has been changed. All other phones and computers logged in to this account have been logged out; this one stays logged in.</p>
        <a className="btn" href="/fees.html">← கணக்குக்கு திரும்ப</a>
      </div>
    );

  return (
    <div className="card">
      <h1>🔑 Password மாற்று</h1>
      {g && <p className="mute">{g.name} · username: <b>{g.username}</b></p>}
      <form method="post" action="/api/auth/password">
        <label>இப்போதைய password<input name="current" type="password" required autoComplete="current-password" /></label>
        <label>புதிய password (குறைந்தது 6 எழுத்து)<input name="password" type="password" required minLength={6} autoComplete="new-password" /></label>
        <label>புதிய password மீண்டும்<input name="confirm" type="password" required minLength={6} autoComplete="new-password" /></label>
        {e && <div className="err">{e}</div>}
        <button className="btn">மாற்று / Change</button>
      </form>
      <p className="mute"><a href="/fees.html">← கணக்குக்கு திரும்ப</a></p>
    </div>
  );
}

export const instant = false;
