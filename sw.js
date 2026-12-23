/**
 * Service Worker – macht die Webseite als App installierbar und offline nutzbar.
 *
 * - Seiten und Inhalte (inhalte.json): zuerst aus dem Netz, damit Neuigkeiten vom
 *   Telegram-Bot sofort erscheinen; ohne Internet aus dem Zwischenspeicher.
 * - CSS, JavaScript, Bilder: sofort aus dem Zwischenspeicher, im Hintergrund aktualisiert.
 * - Fremde Server (z. B. Gebetszeiten-API): werden nicht zwischengespeichert.
 * - Mitteilungen (Push über Firebase Cloud Messaging): werden angezeigt, ein Tippen öffnet die Seite.
 */
const CACHE = "almadina-v3";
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

/* Mitteilungen: Der Telegram-Bot sendet über Firebase Cloud Messaging eine Datennachricht
   { titel, text, link, sprache }; hier wird sie als Benachrichtigung angezeigt. */
self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { data: { text: event.data ? event.data.text() : "" } };
  }
  const data = payload.data || {};
  const notification = payload.notification || {};
  const arabisch = data.sprache === "ar";
  event.waitUntil(
    self.registration.showNotification(data.titel || notification.title || "Almadina Kulturverein e.V.", {
      body: data.text || notification.body || "",
      icon: "assets/img/icon-192.png",
      lang: arabisch ? "ar" : "de",
      dir: arabisch ? "rtl" : "auto",
      data: { link: data.link || "./" },
      // gleiche Kennung (z. B. "gebet") ersetzt die vorige Mitteilung statt sie zu stapeln
      ...(data.tag ? { tag: data.tag, renotify: true } : {}),
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  let url = new URL(event.notification.data?.link || "./", self.registration.scope);
  if (url.origin !== self.location.origin) url = new URL("./", self.registration.scope); // nur eigene Seiten öffnen
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((fenster) => {
      const offen = fenster.find((client) => client.url.startsWith(self.registration.scope));
      if (!offen) return self.clients.openWindow(url.href);
      return offen.focus().then((client) => (client.navigate ? client.navigate(url.href).catch(() => client) : client));
    })
  );
});
