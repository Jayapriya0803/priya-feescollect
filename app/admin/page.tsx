import { connection } from "next/server";
import { randomInt } from "node:crypto";
import { listPayments, listFeedback, listResetRequests, appStats, listGroups, langStats, adminOverview, TRIAL_DAYS } from "@/lib/db";
import { LANGS } from "@/lib/langs";

export const metadata = { title: "Admin – Payments, Passwords & Feedback" };

// Easy to read out on the phone: 6 digits, no look-alike letters.
const tempPassword = () => String(randomInt(100000, 1000000));

const d = (s: string) => new Date(s).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
const langName = (c?: string | null) => { const l = LANGS.find(([k]) => k === c); return l ? `${l[1]} ${l[2]}` : ""; };
const rs = (paise: number) => "₹" + Math.round(paise / 100).toLocaleString("en-IN");
function Tiles({ items }: { items: [string, string | number][] }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(110px,1fr))", gap: 10, textAlign: "center" }}>
      {items.map(([t, n]) => (
        <div key={t} className="card" style={{ margin: 0, padding: 12 }}><div style={{ fontSize: 28, fontWeight: 700 }}>{n}</div><div className="mute">{t}</div></div>
      ))}
    </div>
  );
}
const label: Record<string, string> = { submitted: "⏳ Check bank", verified: "✅ Verified", rejected: "❌ Rejected", paid: "✅ Paid online (auto)" };

// Protected by HTTP Basic auth in proxy.ts (ADMIN_PASSWORD).
export default async function Admin({ searchParams }: { searchParams: Promise<{ pwok?: string; pwerr?: string }> }) {
  await connection();
  const { pwok, pwerr } = await searchParams;
  const [rows, fb, resets, app, groups, langs, ov] = await Promise.all([listPayments(), listFeedback(), listResetRequests(), appStats(), listGroups(), langStats(), adminOverview()]);
  const pending = rows.filter((r) => r.status === "submitted").length;
  return (
    <div className="card legal" data-notr>
      <h1>📊 Overview</h1>
      <Tiles items={[["Institutions", ov.groups.total], ["New this week", ov.groups.new_week], ["Used today", ov.groups.used_day], ["Used last 7 days", ov.groups.used_week]]} />
      <div style={{ height: 10 }} />
      <Tiles items={[["✅ Paid", ov.groups.paid], ["🎁 On free trial", ov.groups.trial], ["⛔ Expired / not active", ov.groups.stopped]]} />
      <div style={{ height: 10 }} />
      <Tiles items={[["Payments received", ov.payments.ok], ["Total received", rs(ov.payments.ok_paise)], ["⏳ UPI to check", ov.payments.to_check], ["Amount to check", rs(ov.payments.to_check_paise)]]} />
      <p className="mute">
        &ldquo;Used&rdquo; = the institution saved something in the app (fees, attendance, students) in that time. &ldquo;Payments
        received&rdquo; = paid online, or UPI payments you verified; UPI ones you have not checked yet are counted separately.
      </p>

      <h1 style={{ marginTop: 32 }}>📱 Play app phones</h1>
      <Tiles items={[["Total phones", app.total], ["Opened today", app.day], ["Last 7 days", app.week], ["Logged in", app.logged_in]]} />
      <p className="mute">
        Each phone that opened the Google Play app is counted once (an anonymous id, no names or numbers). Updates
        straight away. Testers only count after they open the app once. A phone that uninstalls stays in the total.
      </p>
      {app.recent.length > 0 && (
        <details><summary>Phones ({app.recent.length})</summary>
          <div className="scroll"><table style={{ width: "100%", fontSize: 14 }}>
            <thead><tr><th style={{ textAlign: "left" }}>First opened</th><th style={{ textAlign: "left" }}>Last opened</th><th>Opens</th><th style={{ textAlign: "left" }}>Group</th></tr></thead>
            <tbody>{app.recent.map((r, k) => (
              <tr key={k}><td>{d(r.first_seen)}</td><td>{d(r.last_seen)}</td><td style={{ textAlign: "center" }}>{r.opens}</td>
                <td>{r.group_name ? `${r.group_name} (${r.username})` : <span className="mute">not logged in</span>}</td></tr>
            ))}</tbody>
          </table></div>
        </details>
      )}
      <h1 id="langs" style={{ marginTop: 32 }}>🌐 Languages</h1>
      <div className="scroll"><table style={{ width: "100%", fontSize: 15 }}>
        <thead><tr><th style={{ textAlign: "left" }}>Language</th><th>Institutions</th><th>Play app phones</th></tr></thead>
        <tbody>
          {[...LANGS.map(([c]) => c), ""].map((c) => (
            <tr key={c || "none"}><td>{c ? langName(c) : <span className="mute">Not reported yet</span>}</td>
              <td style={{ textAlign: "center" }}>{langs.groups[c] ?? 0}</td><td style={{ textAlign: "center" }}>{langs.phones[c] ?? 0}</td></tr>
          ))}
        </tbody>
      </table></div>
      <p className="mute">
        The language each institution last used in the app (top-bar dropdown). It is reported when the app is opened, so
        &ldquo;Not reported yet&rdquo; means they have not opened the app since this was added.
      </p>
      <h1 id="groups" style={{ marginTop: 32 }}>🏫 Institutions ({groups.length})</h1>
      <p className="mute">
        New institutions get {TRIAL_DAYS} days free. After someone pays you directly (UPI, cash), press <b>Activate 1 year</b>. The
        year is added after any days they still have.
      </p>
      <div className="stack">
        {groups.map((g) => {
          const end = g.paid_until ? new Date(g.paid_until) : null;
          const live = !!end && end > new Date();
          const days = end ? Math.ceil((end.getTime() - Date.now()) / 864e5) : 0;
          const status = !end ? "⛔ Not activated" : !live ? (g.trial ? "⛔ Trial ended " : "⛔ Expired ") + end.toLocaleDateString("en-IN")
            : (g.trial ? "🎁 Trial till " : "✅ Paid till ") + end.toLocaleDateString("en-IN") + (days <= 30 ? ` (${days} days left)` : "");
          return (
            <div key={g.id} className="card" style={{ margin: 0, padding: 14 }}>
              <div><b>{g.name}</b> <span className="mute">({g.username}{g.phone ? `, ${g.phone}` : ""})</span>
                {g.lang && <span className="mute"> · 🌐 {langName(g.lang)}</span>}</div>
              <div className={live ? "mute" : "err"}>{status} · joined {new Date(g.created_at).toLocaleDateString("en-IN")}</div>
              <form method="post" action="/api/admin" style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 10 }}>
                <input type="hidden" name="id" value={g.id} />
                <button className="btn" name="action" value="activate-year">Activate 1 year</button>
                <button className="btn ghost" name="action" value="add-trial">+{TRIAL_DAYS} days free</button>
              </form>
            </div>
          );
        })}
      </div>
      <h1 style={{ marginTop: 32 }}>UPI payments</h1>
      <p className="mute">
        {pending} to check. Look for each UTR in your bank / GPay history. If the ₹ came in, press Verify. If not, press
        Reject. That removes the year of access it gave.
      </p>
      <div className="stack">
        {rows.map((r) => (
          <div key={r.order_id} className="card" style={{ margin: 0, padding: 14 }}>
            <div><b>{r.name}</b> <span className="mute">({r.username}{r.phone ? `, ${r.phone}` : ""})</span></div>
            <div>UTR: <b style={{ fontFamily: "monospace", fontSize: 18 }}>{r.payment_id}</b> · ₹{r.amount / 100}</div>
            <div className="mute">{d(r.created_at)} · {label[r.status] ?? r.status}
              {r.paid_until ? ` · access till ${new Date(r.paid_until).toLocaleDateString("en-IN")}` : ""}</div>
            {r.status === "submitted" && (
              <form method="post" action="/api/admin" style={{ flexDirection: "row", marginTop: 10 }}>
                <input type="hidden" name="id" value={r.order_id} />
                <button className="btn" name="action" value="verify">Verify</button>
                <button className="btn ghost" name="action" value="reject">Reject</button>
              </form>
            )}
          </div>
        ))}
        {!rows.length && <p className="mute">No payments yet.</p>}
      </div>
      <h1 id="reset" style={{ marginTop: 32 }}>🔑 Password reset requests ({resets.length})</h1>
      <p className="mute">
        Call the <b>registered</b> phone number shown in green (not just the number they typed). Ask the institution name and
        members to be sure. Then set a new password, tell it to them, and ask them to log in.
      </p>
      {pwok && <p style={{ color: "var(--accent)" }}>✅ Password changed for <b>{pwok}</b>. All their devices are logged out. Tell them the new password.</p>}
      {pwerr && <p className="err">{pwerr}</p>}
      <div className="stack">
        {resets.map((r) => (
          <div key={r.id} className="card" style={{ margin: 0, padding: 14 }}>
            <div>Phone typed: <b>{r.phone}</b>{r.username ? <> · username typed: <b>{r.username}</b></> : ""}</div>
            {r.note && <div>Note: {r.note}</div>}
            <div className="mute">{d(r.created_at)}</div>
            {r.matches.length ? r.matches.map((g) => (
              <form key={g.id} method="post" action="/api/admin" style={{ marginTop: 10, borderTop: "1px solid var(--line)", paddingTop: 10 }}>
                <div style={{ color: "var(--accent)" }}>✅ Registered phone matches: <b>{g.name}</b> (username <b>{g.username}</b>, 📞 {g.phone})
                  {r.username && !g.sameUsername ? <span className="err"> · typed username differs</span> : ""}</div>
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="username" value={g.username} />
                <label>New password<input name="password" defaultValue={tempPassword()} required minLength={6} /></label>
                <button className="btn" name="action" value="set-password">Set this password for {g.username}</button>
              </form>
            )) : <div className="err" style={{ marginTop: 8 }}>❌ No institution has this phone number registered. Do not reset unless you are sure (use the form below).</div>}
            <form method="post" action="/api/admin" style={{ marginTop: 8 }}>
              <input type="hidden" name="id" value={r.id} />
              <button className="btn ghost" name="action" value="dismiss">Dismiss (no reset)</button>
            </form>
          </div>
        ))}
        {!resets.length && <p className="mute">No pending requests.</p>}
        <details className="card" style={{ margin: 0, padding: 14 }}>
          <summary>Reset any institution&apos;s password by username</summary>
          <form method="post" action="/api/admin" style={{ marginTop: 10 }}>
            <label>Username<input name="username" required autoCapitalize="none" /></label>
            <label>New password<input name="password" defaultValue={tempPassword()} required minLength={6} /></label>
            <button className="btn" name="action" value="set-password">Set password</button>
          </form>
        </details>
      </div>
      <h1 style={{ marginTop: 32 }}>💬 Feedback ({fb.length})</h1>
      <div className="stack">
        {fb.map((f) => (
          <div key={f.id} className="card" style={{ margin: 0, padding: 14 }}>
            <div>{f.rating ? "⭐".repeat(f.rating) : <span className="mute">no rating</span>}
              <span className="mute"> · {d(f.created_at)}{f.from_app ? " · 📱 app" : " · 🌐 web"}</span></div>
            <p style={{ whiteSpace: "pre-wrap", margin: "8px 0" }}>{f.message}</p>
            <div className="mute">{[f.name, f.contact, f.group_name && `inst: ${f.group_name} (${f.username})`].filter(Boolean).join(" · ") || "anonymous"}</div>
          </div>
        ))}
        {!fb.length && <p className="mute">No feedback yet.</p>}
      </div>
    </div>
  );
}

export const instant = false;
