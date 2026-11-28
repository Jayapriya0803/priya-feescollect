import Link from "next/link";
import AuthForm from "../auth-form";
import { inApp } from "@/lib/app";

export default async function Signup() {
  const app = await inApp();
  return (
    <div className="card">
      <h1>புதிய நிறுவனம் பதிவு / Register</h1>
      <p className="mute">🎁 பதிவு செய்தவுடன் <b>30 நாள் இலவசமாக</b> பயன்படுத்தலாம். Free for the first 30 days.{!app && " பிறகு ₹200 செலுத்தினால் 1 வருடம் · then ₹200 for 1 year."}</p>
      <AuthForm mode="signup" />
      <p className="mute">ஏற்கனவே கணக்கு உள்ளதா? Already registered? <Link href="/login">உள்நுழை / Login</Link></p>
    </div>
  );
}

export const instant = false;
