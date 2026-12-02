const CACHE_NAME = "pesthree-smasa-v1";

// Daftar file kerangka utama yang disimpan ringan di memori HP agar cepat dibuka
const ASSETS_TO_CACHE = [
    "./",
    "./index.html",
    "./style.css",
    "./app.js",
    "./manifest.json"
];

// 1. Tahap Install: Menyimpan kerangka tampilan ke memori browser
self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(ASSETS_TO_CACHE);
        })
    );
    self.skipWaiting();
});

// 2. Tahap Aktivasi: Membersihkan cache versi lama jika nanti kamu update aplikasi
self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cache) => {
                    if (cache !== CACHE_NAME) {
                        return caches.delete(cache);
                    }
                })
            );
        })
    );
    self.clients.claim();
});

// 3. Tahap Fetch: Mengambil data dari jaringan terlebih dahulu (agar chat selalu terbaru),
// jika sinyal sedang lemah, gunakan kerangka tampilan dari memori HP.
self.addEventListener("fetch", (event) => {
    event.respondWith(
        fetch(event.request).catch(() => {
            return caches.match(event.request);
        })
    );
});
