self.addEventListener('push', function (event) {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (_) {}
  const url = data.url || '/dashboard';
  const options = {
    body: data.body || 'RuangRasa punya pengingat untukmu.',
    icon: data.icon || '/favicon.svg',
    badge: data.icon || '/favicon.svg',
    data: { url: url },
    tag: data.tag || 'ruangrasa-daily-reminder',
    renotify: false,
    timestamp: Date.now(),
    vibrate: [80, 40, 80],
    requireInteraction: false
  };
  if (typeof Notification !== 'undefined' && 'action' in Notification.prototype) {
    options.actions = [
      { action: 'open', title: 'Buka RuangRasa', icon: '/favicon.svg' }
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
