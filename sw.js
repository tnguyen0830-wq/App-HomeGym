/* Service worker: chạy khi mất mạng. Đổi VERSION mỗi lần sửa file để máy tải bản mới. */
const VERSION = 'homegym-v7';
const FILES = ['./', 'index.html', 'css/app.css', 'js/figure.js', 'js/data.js', 'js/logic.js', 'js/store.js', 'js/app.js', 'js/figure3d.js', 'js/musclemap.js', 'vendor/three.module.min.js', 'vendor/three.core.min.js',
  'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'];
const FONT_CACHE = 'homegym-fonts';
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION && k !== FONT_CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Font Google: lưu lại lần đầu, sau đó dùng bản đã lưu. Mất mạng thì dùng font hệ thống.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONT_CACHE).then(async (c) => {
      const hit = await c.match(req); if (hit) return hit;
      try { const res = await fetch(req); if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }
      catch { return new Response('', { status: 504 }); }
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  // Video tập: không lưu vào bộ nhớ (file lớn), để trình duyệt tự tải và tua
  if (url.pathname.includes('/videos/')) return;
  // File của app: lấy từ bộ nhớ trước, mở trang khi mất mạng thì trả index.html
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).catch(() => req.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});
