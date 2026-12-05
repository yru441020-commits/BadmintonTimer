const CACHE_NAME = "badminton-timer-v1";

const FILES = [
  "./",
  "./taiama-.html",
  "./taima-.css",
  "./taima-.js",
  "./manifest.json",
  "./taima-.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(FILES))
  );
});

self.addEventListener("fetch", event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      return response || fetch(event.request);
    })
  );
});