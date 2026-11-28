// Minimal service worker: makes the site installable (Add to Home screen / Play Store app)
// and shows a friendly page when there is no internet. Data is never cached here —
// the accounts page keeps its own copy in localStorage and syncs with /api/data.
const CACHE = "fees-v1";
const OFFLINE = "/offline.html";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll([OFFLINE, "/fees.html"])).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || req.mode !== "navigate") return; // APIs, assets: straight to network
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (new URL(req.url).pathname === "/fees.html" && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put("/fees.html", copy));
        }
        return res;
      })
      .catch(async () => {
        const c = await caches.open(CACHE);
        if (new URL(req.url).pathname === "/fees.html") return (await c.match("/fees.html")) || c.match(OFFLINE);
        return c.match(OFFLINE);
      }),
  );
});
