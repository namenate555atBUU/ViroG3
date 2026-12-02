// Service worker: ทำให้ติดตั้งเป็นแอปได้ และเก็บไฟล์ที่ไม่เปลี่ยน (ฟอนต์ ไอคอน three.js) ไว้ในเครื่อง
// ไม่แตะคำขอไปยังเซิร์ฟเวอร์ Apps Script (คนละโดเมน) ข้อมูลคะแนนจึงสดใหม่เสมอ
const V = 'viro-aa681a37';
const PRE = ["./", "index.html", "config.js", "assets/app.css", "assets/app.js", "assets/bg3d.js", "assets/three.module.min.js", "manifest.webmanifest", "assets/fonts/inter-latin-wght-normal.woff2", "assets/fonts/noto-sans-thai-thai-400-normal.woff2", "assets/fonts/noto-sans-thai-thai-500-normal.woff2", "assets/fonts/noto-sans-thai-thai-600-normal.woff2", "assets/fonts/noto-sans-thai-thai-700-normal.woff2", "assets/icon-192.png", "assets/icon-512.png", "assets/apple-touch-icon.png"];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => Promise.all(PRE.map(u => c.add(u).catch(() => 0)))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const STATIC = /\/assets\/(fonts\/|pdfjs\/|three\.module|icon|apple|favicon)/;
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (STATIC.test(u.pathname)) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(x => { const k = x.clone(); caches.open(V).then(c => c.put(r, k)); return x; })));
    return;
  }
  e.respondWith(fetch(r).then(x => { const k = x.clone(); caches.open(V).then(c => c.put(r, k)); return x; })
    .catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('index.html'))));
});
