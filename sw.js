const CACHE_VERSION = "no-contact-days-v5";
const PRECACHE_URLS = [
  "/",
  "/index.html",
  "/texting/",
  "/guides/",
  "/no-contact-tracker-printable/",
  "/styles.css",
  "/date-utils.js",
  "/daily-stages.js",
  "/recovery-insights.js",
  "/milestone-card.js",
  "/app.js",
  "/analytics.js",
  "/pwa.js",
  "/share-tool.js",
  "/manifest.webmanifest",
  "/favicon.ico",
  "/assets/moonlit-mist-lake.jpg",
  "/assets/moonlit-brand-moon.png",
  "/assets/favicon-32.png",
  "/assets/icon-192.png",
  "/want-to-text-your-ex/",
  "/no-contact-calculator/",
  "/no-contact-milestone-card/",
  "/breakup-recovery-timeline/"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const isImage = request.destination === "image" || /\.(?:png|jpg|jpeg|ico|webp)$/i.test(url.pathname);

  if (isImage) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
          }
          return response;
        });
      })
    );
    return;
  }

  // Network-first for HTML/CSS/JS so live updates appear immediately, with offline fallback.
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(request, { ignoreSearch: true }).then((cached) => {
          if (cached) return cached;
          if (request.mode === "navigate") {
            return caches.match("/");
          }
          return new Response("Offline", { status: 503, statusText: "Offline" });
        })
      )
  );
});
