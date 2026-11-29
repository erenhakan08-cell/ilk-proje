// Basit çevrimdışı destek: önce ağ, olmazsa önbellek.
// HER GÜNCELLEMEDE bu sürümü (ve app.js'teki APP_VERSION'ı) artır:
// tarayıcı sw.js'in değiştiğini görünce açık uygulamayı otomatik yeniler.
const VERSION = '1.5.0';
const CACHE = 'siradaki-' + VERSION;
const IMG_CACHE = 'siradaki-kapaklar'; // internetten gelen kapaklar (sürümle silinmez)
const SHELL = ['./', 'index.html', 'styles.css', 'app.js', 'icon.svg', 'manifest.webmanifest'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== IMG_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;

  // Başka sitelerden gelen kapak resimleri: bir kez indir, sonra hep önbellekten (anında) göster
  if (req.destination === 'image' && new URL(req.url).origin !== self.location.origin) {
    e.respondWith(
      caches.open(IMG_CACHE).then(async (c) => {
        const hit = await c.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok || res.type === 'opaque') c.put(req, res.clone()).catch(() => {});
        return res;
      })
    );
    return;
  }

  if (new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' }) // her seferinde sunucuya sor, eski dosyada takılma
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match('index.html')))
  );
});
