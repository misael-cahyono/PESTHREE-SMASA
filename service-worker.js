// ============================================
// PESTHREE-SMASA | service-worker.js (Online-First)
// ============================================

const SW_VERSION = "pesthree-online-v2";

self.addEventListener("install", () => {
  // Langsung aktifkan versi service worker terbaru tanpa menunggu lama
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== SW_VERSION)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  // Hanya tangani permintaan GET berbasis HTTP/HTTPS secara langsung ke jaringan
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  if (!url.protocol.startsWith("http")) return;

  event.respondWith(fetch(event.request));
});
