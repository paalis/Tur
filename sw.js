// Lagrer appen på telefonen så den åpner selv med dårlig eller ingen dekning.
// Nettet prøves først (så nytt innhold kommer fram), med lagret kopi som reserve.
const VERSJON = "reise-v1";
const FILER = [
  "./", "index.html", "stil.css", "js/innhold.js", "js/app.js", "manifest.webmanifest",
  "fonter/fonter.css", "fonter/big-shoulders-display-832b15.woff2", "fonter/overpass-9b4bf3.woff2", "fonter/overpass-068c70.woff2",
  "ikon.svg", "ikon-180.png", "ikon-192.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSJON).then((c) => c.addAll(FILER)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((navn) => Promise.all(navn.filter((n) => n !== VERSJON).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const fonter = req.url.includes("/fonter/");
  e.respondWith((async () => {
    const lager = await caches.open(VERSJON);
    if (fonter) { const treff = await lager.match(req); if (treff) return treff; }
    try {
      const svar = await Promise.race([
        fetch(req),
        new Promise((_, nei) => setTimeout(() => nei(new Error("tidsavbrudd")), 4000)),
      ]);
      if (svar.ok) lager.put(req, svar.clone());
      return svar;
    } catch {
      const treff = (await lager.match(req)) || (await lager.match(req, { ignoreSearch: true }))
        || (req.mode === "navigate" ? await lager.match("index.html") : undefined);
      return treff || Response.error();
    }
  })());
});
