// Garde la page sur l'appareil pour l'ouvrir sans Internet.
const NOM = "ambiance-asso-v11";
const FICHIERS = ["./", "index.html", "ecoute.html", "config.js", "lame.min.js", "manifest.webmanifest", "icone.png", "favicon.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(NOM).then(c => Promise.allSettled(FICHIERS.map(f => c.add(f))))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(l => Promise.all(l.filter(n => n.startsWith("ambiance-asso-") && n !== NOM).map(n => caches.delete(n))))
  .then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(NOM);
    try {
      const r = await fetch(e.request, { signal: AbortSignal.timeout(6000) });
      if (r.ok) await c.put(e.request, r.clone());
      return r;
    } catch (x) {
      return (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === "navigate" && await c.match("./")) || Response.error();
    }
  })());
});
