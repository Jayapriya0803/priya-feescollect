"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { LANGS } from "@/lib/langs";

// Language for the website pages. The pages are written in Tamil + English; for another language every
// Tamil phrase is swapped in the browser using /lang/<code>.json (built from src/lang.json by
// scripts/build-fees.mjs). The choice is kept in localStorage "feesLang", shared with /fees.html.
// The first time someone opens the site (no choice saved yet) a language picker is shown.
const KEY = "feesLang", DATA = "feesLangData";
type Dict = { runs: Record<string, string> };

const get = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch {} };
const loadDict = (code: string): Promise<Dict> =>
  fetch(`/lang/${code}.json`, { cache: "no-cache" }).then((r) => { if (!r.ok) throw new Error(); return r.json(); })
    .then((d: Dict) => { set(DATA, JSON.stringify({ lang: code, d })); return d; });
const cachedDict = (code: string): Dict | null => {
  try { const c = JSON.parse(get(DATA) || "null"); return c && c.lang === code && c.d?.runs ? c.d : null; } catch { return null; }
};

const TAMIL = /[஀-௿]/;
let re: RegExp | null = null, runs: Record<string, string> = {}, observer: MutationObserver | null = null;
const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const tr = (s: string) => (re ? s.replace(re, (_m, pre: string, k: string) => pre + runs[k]) : s);
function trNode(n: Node) {
  if (n.nodeType === 3) { const v = n.nodeValue || ""; if (TAMIL.test(v)) { const t = tr(v); if (t !== v) n.nodeValue = t; } return; }
  if (n.nodeType !== 1) return;
  const el = n as Element;
  if (el.hasAttribute("data-notr")) return;
  for (const a of ["placeholder", "title", "aria-label"]) { const v = el.getAttribute(a); if (v && TAMIL.test(v)) { const t = tr(v); if (t !== v) el.setAttribute(a, t); } }
  for (let c = el.firstChild; c; c = c.nextSibling) trNode(c);
}
function apply(code: string, d: Dict) {
  runs = d.runs;
  const keys = Object.keys(runs).sort((a, b) => b.length - a.length).map(escRe);
  re = keys.length ? new RegExp("(^|[^\\u0B80-\\u0BFF])(" + keys.join("|") + ")(?![\\u0B80-\\u0BFF])", "g") : null;
  document.documentElement.lang = code;
  trNode(document.body);
  document.title = tr(document.title);
  if (!observer && window.MutationObserver) {
    observer = new MutationObserver((ms) => ms.forEach((m) => { if (m.type === "childList") m.addedNodes.forEach(trNode); else trNode(m.target); }));
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["placeholder", "title", "aria-label"] });
    // Client-side page changes update the tab title too.
    new MutationObserver(() => { const t = tr(document.title); if (t !== document.title) document.title = t; })
      .observe(document.head, { childList: true, subtree: true, characterData: true });
  }
}
const show = () => document.documentElement.classList.remove("lt-hide");

// The saved choice, read from localStorage ("" = never chosen). On the server it is treated as Tamil.
const listeners = new Set<() => void>();
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
const save = (code: string) => { set(KEY, code); listeners.forEach((f) => f()); };

export default function Lang() {
  const stored = useSyncExternalStore(subscribe, () => get(KEY) ?? "", () => "ta");
  // Parents opening a teacher's pay link (/upi) are not app users: never block that page with the picker.
  const path = usePathname();
  const lang = stored || "ta", pick = stored === "" && path !== "/upi";
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const code = get(KEY);
    if (!code || code === "ta") return show();
    // Wait until React has finished hydrating the whole page (its parts hydrate after this header does);
    // changing text before that makes React throw the page away and draw it again.
    const go = () => setTimeout(() => {
      const c = cachedDict(code);
      if (c) { apply(code, c); show(); }
      loadDict(code).then((d) => { apply(code, d); show(); }).catch(show);
    }, 50);
    if (document.readyState === "complete") go(); else window.addEventListener("load", go, { once: true });
  }, []);

  const choose = (code: string) => {
    const was = get(KEY) || "ta";
    if (code === was) return save(code);
    if (code === "ta") { save(code); location.reload(); return; }
    setBusy(true);
    loadDict(code).then((d) => {
      // From Tamil the page can be translated in place; from another language, reload to start from Tamil again.
      if (was === "ta") { apply(code, d); save(code); setBusy(false); } else { set(KEY, code); location.reload(); }
    }).catch(() => { setBusy(false); alert("Internet needed to change language. Please try again."); });
  };

  return (
    <>
      <select className="langsel" data-notr aria-label="Language" title="Language" value={lang} disabled={busy}
        onChange={(e) => choose(e.target.value)}>
        {LANGS.map(([c, n]) => <option key={c} value={c}>{n}</option>)}
      </select>
      {pick && (
        <div className="langpick" data-notr role="dialog" aria-modal="true" aria-labelledby="langpick-h">
          <div className="card">
            <h2 id="langpick-h">🌐 Choose your language</h2>
            <p className="mute">மொழி · भाषा · ഭാഷ · भाषा · భాష · ಭಾಷೆ</p>
            <div className="langgrid">
              {LANGS.map(([c, n]) => <button key={c} type="button" className="btn ghost" disabled={busy} onClick={() => choose(c)}>{n}</button>)}
            </div>
            <p className="mute" style={{ fontSize: 13, margin: "12px 0 0" }}>You can change it any time from the top bar.</p>
          </div>
        </div>
      )}
    </>
  );
}
