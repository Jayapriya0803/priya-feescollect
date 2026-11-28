import Link from "next/link";
import AuthForm from "../auth-form";

export default function Login() {
  return (
    <div className="card">
      <h1>உள்நுழை / Login</h1>
      <p className="mute">ஆசிரியர் / நிறுவனத்தின் username, password · Teacher / institution username and password</p>
      <AuthForm mode="login" />
      <p className="mute"><Link href="/forgot">Password மறந்துவிட்டதா? / Forgot password?</Link></p>
      <p className="mute">புதிய நிறுவனமா? New here? <Link href="/signup">பதிவு செய்யுங்கள் / Register</Link></p>
    </div>
  );
}
