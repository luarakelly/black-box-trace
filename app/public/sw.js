// Service worker for the installed app (and the site): pages you've opened, and everything they load,
// stay on the device, so they open fast and still work offline. Only this site's own files are kept.
// Bump VERSION when this file's caching rules change; content updates need no bump (pages are fetched
// fresh whenever there is a connection).
const VERSION = "v4";
const CACHE = `lab-${VERSION}`;
const OFFLINE = { en: "/offline/", fi: "/fi/offline/" };
const PRECACHE = ["/", "/fi/", OFFLINE.en, OFFLINE.fi, "/fi/words.js", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("lab-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const put = (request, response) => {
  if (response.ok && response.type === "basic") {
    const copy = response.clone();
    caches.open(CACHE).then((c) => c.put(request, copy));
  }
  return response;
};

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  // Pages: the latest from the network; the kept copy (or the offline page) without a connection
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => put(request, res))
        .catch(async () => (await caches.match(request)) || (await caches.match(/^\/fi(\/|$)/.test(url.pathname) ? OFFLINE.fi : OFFLINE.en))),
    );
    return;
  }

  // Built scripts and styles have the content hash in their name, so a kept copy never goes stale
  if (url.pathname.startsWith("/_astro/")) {
    event.respondWith(caches.match(request).then((hit) => hit || fetch(request).then((res) => put(request, res))));
    return;
  }

  // Everything else (images, models, fonts): the kept copy at once, refreshed in the background
  event.respondWith(
    caches.match(request).then((hit) => {
      const fresh = fetch(request).then((res) => put(request, res)).catch(() => hit);
      return hit || fresh;
    }),
  );
});
