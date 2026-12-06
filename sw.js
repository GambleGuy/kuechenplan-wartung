// Nur die App-Hülle zwischenspeichern; Daten kommen immer frisch von Supabase.
// Seiten-Dateien werden immer am Server neu geholt (kein Browser-Cache),
// der Zwischenspeicher dient nur als Notlösung ohne Netz.
const CACHE = "wartung-v22";
const SHELL = ["./", "index.html", "manifest.webmanifest", "wartung-icon-180.png", "wartung-icon-192.png", "wartung-icon-512.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: "no-store" }).then((r) => {
      const copy = r.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request))
  );
});
