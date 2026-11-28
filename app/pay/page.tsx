import { redirect } from "next/navigation";
import { getGroup, isActive } from "@/lib/db";
import { sessionGroupId } from "@/lib/session";
import { PRICE_PAISE, UPI_ID, upiLink, appLinks, qrDataUrl } from "@/lib/upi";
import CopyUpi from "./copy-upi";
import { phonepeConfigured, phonepeLive } from "@/lib/phonepe";
import { razorpayConfigured } from "@/lib/razorpay";
import { inApp } from "@/lib/app";
import { SITE } from "@/lib/site";

const d = (s: string) => new Date(s).toLocaleDateString("en-IN");

export default async function Pay({ searchParams }: { searchParams: Promise<{ e?: string; pending?: string; test?: string }> }) {
  const { e, pending, test } = await searchParams;
  const gid = await sessionGroupId();
  const g = gid ? await getGroup(gid) : null;
  if (!g) redirect("/login");
  const active = isActive(g);

  // Inside the Google Play app: no prices, no payment buttons, no links to pay elsewhere.
  if (await inApp()) {
    return (
      <div className="card">
        <h1>{g.name}</h1>
        {active ? (
          <p>{g.trial ? "🎁 இலவச சோதனை காலம் / Free trial" : "✅ செல்லுபடியாகும் தேதி / Valid till"}: <b>{d(g.paid_until!)}</b> வரை</p>
        ) : g.paid_until ? (
          <p className="err">{g.trial ? "உங்கள் 30 நாள் இலவச சோதனை காலம்" : "உங்கள் சந்தா"} {d(g.paid_until)} அன்று முடிந்தது.</p>
        ) : (
          <p className="err">உங்கள் கட்டண கணக்கு இன்னும் செயல்படுத்தப்படவில்லை.</p>
        )}
        {!active && (
          <p className="mute">
            கணக்கை செயல்படுத்த எங்களைத் தொடர்பு கொள்ளவும்: <b>{SITE.email}</b> (பயனர் பெயர்: <b>{g.username}</b>).
            செயல்படுத்தியவுடன் இந்த app-ல் உள்நுழைந்து பயன்படுத்தலாம்.
          </p>
        )}
        <div className="stack">
          {active && <a className="btn ghost" href="/fees.html">கணக்கு பக்கத்திற்கு செல் / Go to fees page</a>}
          {!active && <a className="btn ghost" href="/pay">மீண்டும் சரிபார் (Refresh)</a>}
          <form action="/api/auth/logout" method="post"><button className="btn ghost">வெளியேறு (Logout)</button></form>
        </div>
      </div>
    );
  }

  const rupees = PRICE_PAISE / 100;
  const note = `Fees ${g.username}`;
  const link = upiLink(note);
  const qr = await qrDataUrl(link);
  // Sandbox (test) checkout is only shown with ?test=1 so real customers never land on a test page.
  const phonepe = phonepeConfigured() && (phonepeLive() || test === "1");
  // Razorpay is the main gateway; PhonePe is used only when Razorpay isn't set up.
  const gatewayAction = razorpayConfigured() ? "/api/pay/start" : phonepe ? "/api/pay/phonepe/start" : null;
  const gateway = !!gatewayAction;

  return (
    <div className="card">
      <h1>{g.name}</h1>
      {active ? (
        g.trial ? <p>🎁 இலவச சோதனை காலம்: <b>{d(g.paid_until!)}</b> வரை. இப்போதே செலுத்தினால், அந்த தேதிக்குப் பிறகு 1 வருடம் சேர்க்கப்படும்.</p>
          : <p>✅ செல்லுபடியாகும் தேதி: <b>{d(g.paid_until!)}</b></p>
      ) : g.paid_until ? (
        <p className="err">{g.trial ? "உங்கள் 30 நாள் இலவச சோதனை காலம்" : "உங்கள் சந்தா"} {d(g.paid_until)} அன்று முடிந்தது. தொடர்ந்து பயன்படுத்த ₹200 செலுத்தவும். Pay ₹200 to continue.</p>
      ) : (
        <p className="mute">கணக்கைத் தொடங்க வருட கட்டணம் செலுத்தவும். Pay the yearly fee to start.</p>
      )}
      <div className="price">₹{rupees} <span className="mute" style={{ fontSize: 16 }}>/ வருடம்</span></div>

      {pending && (
        <p className="err">Payment இன்னும் உறுதியாகவில்லை. <a href={`/api/pay/phonepe/return?id=${encodeURIComponent(pending)}`}>மீண்டும் சரிபார்</a></p>
      )}
      {gateway && (
        <>
          <form method="post" action={gatewayAction!}>
            {e && <p className="err" style={{ margin: 0 }}>{e}</p>}
            <button className="btn" style={{ fontSize: 18, padding: 16 }}>{active ? `₹${rupees} செலுத்தி 1 வருடம் நீட்டி` : `₹${rupees} செலுத்து`}</button>
          </form>
          <p className="mute" style={{ fontSize: 13, margin: "6px 0 16px", textAlign: "center" }}>
            GPay · PhonePe · Paytm · எந்த UPI app · Card — பணம் செலுத்தியவுடன் கணக்கு தானாக தொடங்கும்.
            {!razorpayConfigured() && !phonepeLive() && " (TEST MODE)"}
          </p>
        </>
      )}
      <details open={!gateway}>
        <summary style={{ cursor: "pointer", color: "var(--accent)", fontWeight: 600, display: gateway ? undefined : "none" }}>வேறு வழி: UPI ID / QR மூலம் செலுத்தி Transaction ID உள்ளிடவும்</summary>
      <p style={{ marginBottom: 8 }}><b>1. ₹{rupees} செலுத்தவும்</b></p>
      <a className="btn" href={link} style={{ fontSize: 18, padding: 16 }}>📱 UPI மூலம் ₹{rupees} செலுத்து</a>
      <p className="mute" style={{ fontSize: 13, margin: "6px 0 0" }}>PhonePe, Paytm போன்ற app பட்டியல் வரும் — ஒன்றை தேர்வு செய்யவும். பெயர்: Jayapriya Prabu என்று காட்டும்.</p>

      <p style={{ margin: "16px 0 6px" }}>App திறக்கவில்லையா? உங்கள் app-ஐ தேர்வு செய்யவும்:</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {appLinks(note).slice(0, 2).map((a) => <a key={a.name} className="btn ghost" href={a.href} style={{ padding: "10px 4px" }}>{a.name}</a>)}
      </div>

      <p style={{ margin: "16px 0 6px", padding: 10, borderRadius: 10, background: "var(--bg)", border: "1px solid var(--line)" }}>
        <b>Google Pay பயன்படுத்துபவர்கள்:</b> மேலே உள்ள button GPay-ல் &quot;limit exceeded&quot; என்று வரும். கீழே UPI ID-ஐ <b>Copy</b> செய்து,
        GPay-ல் <b>Pay UPI ID or number</b> → paste → ₹{rupees} அனுப்பவும்.
      </p>
      <p style={{ margin: "16px 0 6px" }}>அல்லது UPI ID-ஐ copy செய்து, app-ல் <b>&quot;Pay UPI ID&quot;</b>-ல் paste செய்து ₹{rupees} அனுப்பவும்:</p>
      <CopyUpi id={UPI_ID} />

      <details style={{ margin: "16px 0" }}>
        <summary style={{ cursor: "pointer", color: "var(--accent)", fontWeight: 600 }}>வேறு phone-ல் இருந்து செலுத்த QR காட்டு</summary>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={qr} alt="UPI QR code" style={{ display: "block", width: "100%", maxWidth: 260, margin: "12px auto 8px", borderRadius: 10, background: "#fff" }} />
        <a className="btn ghost" href={qr} download="fees-upi-qr.png">QR-ஐ download செய் (gallery-ல் இருந்து scan செய்ய)</a>
      </details>

      <form method="post" action="/api/pay/upi">
        <label>
          <span><b style={{ color: "var(--ink)" }}>2.</b> பணம் செலுத்திய பின் வரும் 12 இலக்க <b>UPI Transaction ID / UTR</b>-ஐ இங்கே உள்ளிடவும்</span>
          <input name="utr" inputMode="numeric" pattern="\s*(\d\s*){12}" maxLength={20} required placeholder="எ.கா. 431234567890" autoComplete="off" />
        </label>
        {e && !gateway && <p className="err" style={{ margin: 0 }}>{e}</p>}
        <button className="btn">{active ? "இன்னும் 1 வருடம் நீட்டி" : "சமர்ப்பி — கணக்கைத் தொடங்கு"}</button>
      </form>
      <p className="mute" style={{ fontSize: 13 }}>உடனே பயன்படுத்தலாம். நாங்கள் வங்கியில் சரிபார்ப்போம்; பணம் வரவில்லை என்றால் கணக்கு நிறுத்தப்படும்.</p>
      </details>

      <div className="stack">
        {active && <a className="btn ghost" href="/fees.html">கணக்கு பக்கத்திற்கு செல் / Go to fees page</a>}
        <form action="/api/auth/logout" method="post"><button className="btn ghost">வெளியேறு (Logout)</button></form>
      </div>
    </div>
  );
}

export const instant = false;
