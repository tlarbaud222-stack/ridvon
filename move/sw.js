// Opens the app without a connection: pages from the network first, built files (their names change with their content) from the cache.
const CACHE = "ridvon-move";
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.add("./")).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const keep = (res) => {
    if (res.ok) {
      const copy = res.clone();
      e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request.mode === "navigate" ? "./" : e.request, copy)));
    }
    return res;
  };
  if (e.request.mode === "navigate") e.respondWith(
    // Always asks the server whether the page is still current: an old page names files of an old version.
    // An address only the app knows (one record, one challenge) is a 404 on the server: the app itself answers it.
    fetch(e.request.url, { cache: "no-cache", credentials: "same-origin" }).then(async (res) => (res.ok ? keep(res) : (await caches.match("./")) || res)).catch(() => caches.match("./")),
  );
  else if (/\/(_expo|assets|vendor)\//.test(url.pathname)) e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then(keep)));
});
