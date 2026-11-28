"use client";
import { useEffect, useState } from "react";

// Plain HTML form post: works on every phone browser (older built-in browsers included),
// and the server sets the login cookie on a normal page navigation.
export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const e = new URLSearchParams(window.location.search).get("e");
    if (e) setErr(e);
  }, []);

  return (
    <form method="post" action={`/api/auth/${mode}`} onSubmit={() => setBusy(true)}>
      {mode === "signup" && (
        <>
          <label>நிறுவனத்தின் பெயர் / Institution name (Tuition, Class, Academy)<input name="name" required /></label>
          <label>Phone எண் / Phone number<input name="phone" inputMode="tel" /></label>
        </>
      )}
      <label>Username<input name="username" required autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="username" /></label>
      <label>Password<input name="password" type="password" required minLength={6}
        autoComplete={mode === "login" ? "current-password" : "new-password"} /></label>
      {err && <div className="err">{err}</div>}
      <button className="btn" disabled={busy}>{busy ? "…" : mode === "login" ? "உள்நுழை / Login" : "பதிவு செய் / Register"}</button>
    </form>
  );
}
