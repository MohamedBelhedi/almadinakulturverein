/**
 * Service Worker – macht die Webseite als App installierbar und offline nutzbar.
 *
 * - Seiten und Inhalte (inhalte.json): zuerst aus dem Netz, damit Neuigkeiten vom
 *   Telegram-Bot sofort erscheinen; ohne Internet aus dem Zwischenspeicher.
 * - CSS, JavaScript, Bilder: sofort aus dem Zwischenspeicher, im Hintergrund aktualisiert.
 * - Fremde Server (z. B. Gebetszeiten-API): werden nicht zwischengespeichert.
 */
const CACHE = "almadina-v1";
const START = ["./", "./index.html", "./routing/arabic.html", "./manifest.webmanifest", "./assets/img/icon-192.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(START)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const networkFirst = async (request) => {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request, { ignoreSearch: request.mode !== "navigate" });
    if (cached) return cached;
    if (request.mode === "navigate") return (await cache.match("./index.html")) || Response.error();
    throw error;
  }
};

const staleWhileRevalidate = async (request) => {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  const update = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => cached);
  return cached || update;
};

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // fremde Server nicht anfassen

  if (request.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname.endsWith("/inhalte.json")) {
    event.respondWith(networkFirst(request));
  } else {
    event.respondWith(staleWhileRevalidate(request));
  }
});
