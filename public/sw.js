const STATIC_CACHE = 'ruangrasa-static-v2';
const OFFLINE_URL = '/offline.html';
const PRECACHE_ASSETS = [
  OFFLINE_URL,
  '/favicon.svg',
  '/manifest.webmanifest',
  '/images/logo.svg',
  '/images/icons/icon-192.png',
  '/images/icons/icon-512.png',
];

// Rute privat/sensitif yang TIDAK BOLEH pernah disimpan di cache Service Worker.
const PRIVATE_PREFIXES = [
  '/dashboard',
  '/curhat',
  '/jurnal',
  '/perasaan',
  '/kalender',
  '/riwayat',
  '/pengaturan',
  '/profil',
  '/eksplorasi',
  '/musik',
  '/masuk',
  '/daftar',
  '/keluar',
  '/lupa-password',
  '/reset-password',
  '/email',
  '/moderasi',
  '/internal',
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(function (cache) { return cache.addAll(PRECACHE_ASSETS); })
      .catch(function () {})
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== STATIC_CACHE; })
            .map(function (k) { return caches.delete(k); })
      );
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') { return; }

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) { return; }

  // 1. Navigasi HTML: selalu utamakan jaringan, tampilkan offline.html bila terputus.
  //    Jangan pernah meng-cache halaman autentikasi atau data pribadi pengguna.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(function () {
        return caches.match(OFFLINE_URL);
      })
    );
    return;
  }

  // 2. Tolak caching untuk endpoint privat, JSON, atau dinamis.
  const isPrivatePath = PRIVATE_PREFIXES.some(function (prefix) {
    return url.pathname.startsWith(prefix);
  });
  if (isPrivatePath || (req.headers.get('accept') || '').includes('application/json')) {
    return;
  }

  // 3. Aset statis publik (css, js, gambar, ikon, manifest) -> cache-first aman + revalidate.
  const isStaticAsset = /\.(?:css|js|svg|png|jpg|jpeg|webp|woff2?|webmanifest)$/i.test(url.pathname);
  if (isStaticAsset) {
    event.respondWith(
      caches.match(req).then(function (cached) {
        const networkFetch = fetch(req).then(function (response) {
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(STATIC_CACHE).then(function (cache) { cache.put(req, copy); }).catch(function () {});
          }
          return response;
        }).catch(function () {
          return cached;
        });
        return cached || networkFetch;
      })
    );
  }
});

self.addEventListener('push', function (event) {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (_) {}
  const url = data.url || '/dashboard';
  const options = {
    body: data.body || 'RuangRasa punya pengingat untukmu.',
    icon: data.icon || '/images/icons/icon-192.png',
    badge: data.icon || '/images/icons/icon-192.png',
    data: { url: url },
    tag: data.tag || 'ruangrasa-daily-reminder',
    renotify: false,
    timestamp: Date.now(),
    vibrate: [80, 40, 80],
    requireInteraction: false
  };
  if (typeof Notification !== 'undefined' && 'action' in Notification.prototype) {
    options.actions = [
      { action: 'open', title: 'Buka RuangRasa', icon: '/images/icons/icon-192.png' }
    ];
  }
  event.waitUntil(self.registration.showNotification(data.title || 'RuangRasa', options));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  const target = new URL(event.notification.data?.url || '/dashboard', self.location.origin).href;
  event.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (windows) {
    for (const client of windows) {
      if (client.url.startsWith(self.location.origin) && 'focus' in client) {
        client.navigate(target);
        return client.focus();
      }
    }
    return clients.openWindow(target);
  }));
});
