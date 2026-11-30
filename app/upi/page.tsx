import type { Metadata } from "next";
import { isUpiId, payLink, qrDataUrl } from "@/lib/upi";
import CopyUpi from "../pay/copy-upi";

// Public "pay the teacher" page, linked from the fee reminder WhatsApp message.
// WhatsApp only makes https:// links tappable (not upi://), so the message links here and this
// page opens the parent's UPI app. Nothing is stored; the money goes straight to the teacher.
// /upi?pa=<teacher UPI ID>&pn=<name>&am=<rupees>&tn=<note>

export const metadata: Metadata = { title: "UPI மூலம் செலுத்து / Pay by UPI", robots: { index: false, follow: false } };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v ?? "").trim();

export default async function UpiPay({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const pa = one(q.pa), pn = one(q.pn).slice(0, 60) || pa, tn = one(q.tn).slice(0, 60) || "Fees";
  const amNum = Number(one(q.am));
  const am = Number.isFinite(amNum) && amNum >= 1 && amNum <= 100000 ? Math.round(amNum * 100) / 100 : 0;

  if (!isUpiId(pa)) {
    return (
      <div className="card">
        <h1>இணைப்பு சரியில்லை / Link not valid</h1>
        <p className="mute">இந்த payment link முழுமையாக இல்லை. அனுப்பியவரிடம் மீண்டும் கேட்கவும். / This payment link is incomplete. Please ask the sender again.</p>
      </div>
    );
  }

  const p = { pa, pn, am, tn };
  const link = payLink(p);
  const qr = await qrDataUrl(link);
  const apps = [
    { name: "Google Pay", href: payLink(p, "tez://upi/pay") },
    { name: "PhonePe", href: payLink(p, "phonepe://pay") },
    { name: "Paytm", href: payLink(p, "paytmmp://pay") },
  ];

  return (
    <div className="card" style={{ textAlign: "center" }}>
      <p className="mute" style={{ margin: 0 }}>செலுத்த வேண்டியது / Pay to</p>
      <h1 style={{ margin: "4px 0" }}>{pn}</h1>
      <p className="mute" style={{ marginTop: 0 }}>{tn}</p>
      {am > 0 && <p style={{ fontSize: 34, fontWeight: 800, margin: "8px 0 16px" }}>₹{am.toLocaleString("en-IN")}</p>}

      <div className="stack">
        <a className="btn" href={link} style={{ fontSize: 18 }}>📲 UPI app-ல் செலுத்து / Pay now</a>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
          {apps.map((a) => (
            <a key={a.name} className="btn ghost" href={a.href} style={{ flex: "1 1 30%" }}>{a.name}</a>
          ))}
        </div>
      </div>

      <h2 style={{ marginTop: 24, fontSize: 16 }}>வேறு phone-ல் இருந்து scan செய்யவும் / Or scan from another phone</h2>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={qr} alt="UPI QR code" width={240} height={240} style={{ maxWidth: "100%", height: "auto", background: "#fff", borderRadius: 12 }} />

      <p className="mute" style={{ marginBottom: 6 }}>அல்லது UPI ID-ஐ copy செய்யவும் / Or copy the UPI ID</p>
      <CopyUpi id={pa} />

      <p className="mute" style={{ fontSize: 13, marginTop: 18 }}>
        பணம் நேரடியாக மேலே உள்ள UPI ID-க்கு செல்லும். செலுத்தும் முன் உங்கள் UPI app-ல் பெயரை சரிபார்க்கவும். செலுத்திய பின் screenshot அனுப்பவும்.
        <br />
        Money goes directly to the UPI ID above. Check the name in your UPI app before paying, and send a screenshot after paying.
      </p>
    </div>
  );
}

export const instant = false;
