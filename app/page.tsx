import Link from "next/link";
import { redirect } from "next/navigation";
import { getGroup, isActive } from "@/lib/db";
import { sessionGroupId } from "@/lib/session";
import { inApp } from "@/lib/app";

export default async function Home() {
  const gid = await sessionGroupId();
  const g = gid ? await getGroup(gid) : null;
  if (g) redirect(isActive(g) ? "/fees.html" : "/pay");
  const app = await inApp();

  return (
    <>
      <div className="card">
        <h1>மாணவர் கட்டண கணக்கு<br /><span style={{ fontSize: "0.7em" }}>Student Fees Collection</span></h1>
        <p className="mute">
          Tuition, school class (9th, 10th…), silambam, dance — எந்த வகுப்பாக இருந்தாலும் மாதக் கட்டண வசூல், நிலுவை,
          மாணவர் அறிக்கை எல்லாம் ஒரே இடத்தில்.
          <br />
          Record monthly fees for any class or batch — month-wise total collected, pending dues and each student&apos;s report.
        </p>
        <ul className="mute" style={{ paddingLeft: 20 }}>
          <li>வகுப்பு / பிரிவு சேர்க்கவும் · Add classes / batches</li>
          <li>மாணவர் பெயர், மாதக் கட்டணம் · Student name &amp; monthly fee</li>
          <li>மாதம், வருடம் தேர்வு செய்து வசூல் பதிவு · Pick month &amp; year, enter amount collected</li>
          <li>மாத மொத்த வசூல் &amp; மாணவர் அறிக்கை · Monthly total &amp; per-student report</li>
          <li>WhatsApp ரசீது · WhatsApp receipt</li>
        </ul>
        <div className="stack">
          <Link className="btn" href="/login">உள்நுழை (Login)</Link>
          <Link className="btn ghost" href="/signup">புதிய நிறுவனம் பதிவு (Register)</Link>
        </div>
      </div>
      <div className="card" style={{ textAlign: "center" }}>
        <h2 style={{ marginTop: 0, fontSize: 18 }}>▶ எப்படி வேலை செய்கிறது · See how it works</h2>
        <video
          src="/demo.mp4"
          poster="/demo-poster.jpg"
          controls
          playsInline
          preload="none"
          width={720}
          height={1558}
          style={{ display: "block", margin: "0 auto", width: "100%", maxWidth: 300, height: "auto", aspectRatio: "720 / 1558", objectFit: "contain", borderRadius: 12, background: "#000" }}
        />
        <p className="mute" style={{ margin: "8px 0 0", fontSize: 13 }}>1 நிமிட வீடியோ · 1-minute demo (English)</p>
      </div>
      <p className="mute" style={{ textAlign: "center" }}>
        🎁 முதல் 30 நாள் இலவசம் · First 30 days free{!app && " · பிறகு வருடத்திற்கு ₹200 / then ₹200 per year · GPay / UPI"}
      </p>
      <p className="mute" style={{ textAlign: "center", fontSize: 13 }}>A product of <b>P Square Enterprises</b>, Thanjavur</p>
    </>
  );
}

export const instant = false;
