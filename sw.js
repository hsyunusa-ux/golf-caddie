const C = "golfcaddie-v1";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const cached = () => caches.match(e.request, {ignoreSearch: true}).then(r => r || (e.request.mode === "navigate" ? caches.match("./index.html") : Response.error()));
  const net = fetch(e.request.mode === "navigate" ? new Request(e.request.url, {cache: "no-cache"}) : e.request).then(r => { if (r && (r.ok || r.type === "opaque")) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)).catch(() => {}); } return r; });
  const slow = new Promise(res => setTimeout(res, 3000)).then(() => caches.match(e.request, {ignoreSearch: true}));
  e.respondWith(Promise.race([net.catch(() => null), slow]).then(r => r || net.catch(cached)).then(r => r || cached()));
});
