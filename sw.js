// Tăng số phiên bản mỗi khi bạn cập nhật file để điện thoại tải bản mới
const V = "than-so-hoc-v23";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./config.js", "./du-lieu-bo-so.js", "./noi-dung-mien-phi.js", "./html2pdf.bundle.min.js", "./page-flip.browser.js", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png", "./logo-nen.png", "./logo-chim-trang.png", "./logo-chim-co.png", "./logo-tron.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (u.pathname.endsWith("ref.enc.json") || u.pathname.endsWith("noi-dung.enc.json")) return;            // luôn lấy bản mới từ mạng
  e.respondWith(
    fetch(e.request).then(r => { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); return r; })
      .catch(() => caches.match(e.request).then(m => m || caches.match("./index.html")))
  );
});
