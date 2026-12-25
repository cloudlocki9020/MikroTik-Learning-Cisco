// سرویس‌ورکر: درس‌ها و صفحه‌ها بعد از اولین بازدید بدون اینترنت هم باز می‌شوند
const V = 'mk-v59';
const STATIC = ['/', '/index.html', '/style.css', '/js/esc.js', '/js/app.js', '/js/auth.js', '/js/cmd.js', '/js/lab.js', '/js/exam.js', '/js/admin.js', '/js/profile.js', '/js/about.js', '/js/project.js', '/js/sandbox.js', '/js/feedback.js', '/js/icons.js', '/js/cats.js', '/js/palette.js', '/js/theme.js', '/js/onboarding.js', '/js/pwa.js', '/manifest.json', '/icon-192.png', '/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(STATIC)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.startsWith('/api/')) {
    // فقط فهرست درس‌ها و ماموریت‌ها برای حالت آفلاین ذخیره می‌شود؛ حساب کاربر و آزمون هرگز
    if (/^\/api\/(lessons|scenarios)/.test(url.pathname)) {
      e.respondWith(fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(req, c)); } return r; }).catch(() => caches.match(req)));   // پاسخ خطا هرگز ذخیره نمی‌شود
    }
    return;
  }
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(req, c)); } return r; })
      .catch(() => hit || caches.match('/index.html'));
    return hit || net;
  }));
});
