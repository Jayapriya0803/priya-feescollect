// Builds public/fees.html from src/fees.html, converting the app script to
// older JavaScript so it runs on older phone browsers (e.g. built-in browsers on Oppo/Vivo/Redmi).
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { join, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { transformSync } from "esbuild";

const src = readFileSync(new URL("../src/fees.html", import.meta.url), "utf8");
const start = src.lastIndexOf("<script>"), end = src.lastIndexOf("</script>");
const code = src.slice(start + "<script>".length, end);
const { code: out } = transformSync("window.__feesOk = true;\n" + code, {
  loader: "js", target: ["chrome58", "safari11", "firefox57"], legalComments: "none",
});

// Plain ES5 guard: if the app script cannot run, show a helpful message instead of a blank page.
const guard = `<script>
(function () {
  function show(extra) {
    if (window.__feesOk) return;
    var app = document.getElementById('app');
    if (!app) return;
    app.innerHTML = '<div class="card"><h2>இந்த browser-ல் திறக்க முடியவில்லை</h2>' +
      '<p>உங்கள் phone-ல் உள்ள browser பழைய version. <b>Google Chrome</b> app-ஐ Play Store-ல் update செய்து, அதில் இந்த website-ஐ திறக்கவும்.</p>' +
      '<p class="mute" style="font-size:12px">' + (extra || '') + '</p></div>';
  }
  window.onerror = function (msg) { show(String(msg)); };
  window.addEventListener('load', function () { setTimeout(function () { show(''); }, 1500); });
})();
</script>`;

const html = src.slice(0, start) + guard + "\n<script>\n" + out + src.slice(end);
writeFileSync(new URL("../public/fees.html", import.meta.url), html);
console.log("built public/fees.html");

// Language files: src/lang.json (Tamil phrase -> one translation per language) becomes
// public/lang/<code>.json, which the page loads when that language is picked in the header.
// Help sentences are looked up whole (H('...') in fees.html); other Tamil text phrase by phrase.
const L = JSON.parse(readFileSync(new URL("../src/lang.json", import.meta.url), "utf8"));
const H_RE = /\$\{H\('(.*?)'\)\}/g;
const helpKeys = [...src.matchAll(H_RE)].map((m) => m[1]);
const rest = src.replace(H_RE, "").replace(/<select id="lang"[\s\S]*?<\/select>/, "");
// The website pages (app/, lib/) are translated in the browser the same way (app/lang.tsx).
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(join(dir, e.name)) : /\.tsx?$/.test(e.name) && e.name !== "lang.tsx" && e.name !== "langs.ts" ? [join(dir, e.name)] : []);
const root = fileURLToPath(new URL("..", import.meta.url));
const pages = ["app", "lib"].flatMap((d) => walk(join(root, d))).filter((f) => !f.includes(`${sep}admin${sep}`)).map((f) => readFileSync(f, "utf8"));
const RUN_RE = /[஀-௿]+(?:[ .,?!]*[஀-௿]+)*/g;
const runKeys = [...new Set([rest, ...pages].flatMap((t) => t.match(RUN_RE) || []))];
const missing = [...runKeys.filter((k) => !L.runs[k]), ...helpKeys.filter((k) => !L.help[k])];
if (missing.length) console.warn(`⚠ ${missing.length} Tamil phrase(s) have no translation in src/lang.json (they will stay in Tamil):\n  ` + missing.join("\n  "));
mkdirSync(new URL("../public/lang/", import.meta.url), { recursive: true });
L.langs.forEach((code, i) => {
  const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o[k] && o[k][i]).map((k) => [k, o[k][i]]));
  const d = { runs: pick(L.runs, runKeys), help: pick(L.help, helpKeys) };
  writeFileSync(new URL(`../public/lang/${code}.json`, import.meta.url), JSON.stringify(d));
});
console.log(`built public/lang/{${L.langs.join(",")}}.json`);
