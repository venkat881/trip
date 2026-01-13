
const CACHE = "trip-expense-v3";
self.addEventListener("install", e => {
  e.waitUntil(
    caches.open("trip-expense-cache").then(cache =>
      cache.addAll([
        "/",
        "/index.html",
        "/manifest.json",
        "/css/style.css",
        "/js/app.js",
        "/js/db.js"
      ])
    )
  );
});

self.addEventListener("fetch", e => {
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
