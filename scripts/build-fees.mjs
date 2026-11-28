// Builds public/fees.html from src/fees.html, converting the app script to
// older JavaScript so it runs on older phone browsers (e.g. built-in browsers on Oppo/Vivo/Redmi).
import { readFileSync, writeFileSync } from "node:fs";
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
