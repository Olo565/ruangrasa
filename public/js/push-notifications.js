(function () {
  const controls = document.getElementById('push-device-controls');
  if (!controls) { return; }
  const status = document.getElementById('push-status');
  const csrf = document.querySelector('meta[name="csrf-token"]')?.content || '';

  function say(message) {
    if (status) { status.textContent = message; }
  }

  function applicationServerKey(encoded) {
    const padding = '='.repeat((4 - encoded.length % 4) % 4);
    const base64 = (encoded + padding).replace(/-/g, '+').replace(/_/g, '/');
    const raw = atob(base64);
    return Uint8Array.from(raw, function (character) { return character.charCodeAt(0); });
  }

  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (timezone) {
    send(controls.dataset.timezoneUrl, 'PUT', { timezone }).catch(function () {
      say('Zona waktu perangkat belum tersinkron. Pengingat akan memakai zona waktu situs untuk sementara.');
    });
  }

  async function send(url, method, body) {
    const response = await fetch(url, {
      method: method,
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-CSRF-TOKEN': csrf },
      body: JSON.stringify(body || {})
    });
    if (!response.ok) { throw new Error('Permintaan tidak berhasil. Muat ulang halaman dan coba lagi.'); }
    return response.json();
  }

  document.getElementById('push-enable')?.addEventListener('click', async function () {
    try {
      if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
        throw new Error('Browser ini belum mendukung notifikasi web. Coba Chrome, Edge, atau Safari terbaru.');
      }
      if (!window.isSecureContext) { throw new Error('Notifikasi perlu situs HTTPS.'); }
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') { throw new Error('Izin notifikasi belum diberikan di pengaturan browser.'); }
      const registration = await navigator.serviceWorker.register('/sw.js');
      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: applicationServerKey(controls.dataset.publicKey)
        });
      }
      const serialized = subscription.toJSON();
      await send(controls.dataset.storeUrl, 'POST', {
        endpoint: serialized.endpoint,
        keys: serialized.keys,
        contentEncoding: 'aes128gcm'
      });
      say('Notifikasi aktif di perangkat ini. Pastikan pilihan pengingat sudah disimpan.');
    } catch (error) {
      say(error.message || 'Notifikasi belum berhasil diaktifkan.');
    }
  });

  document.getElementById('push-disable')?.addEventListener('click', async function () {
    try {
      const registration = await navigator.serviceWorker.getRegistration('/');
      const subscription = registration && await registration.pushManager.getSubscription();
      if (!subscription) { say('Notifikasi belum aktif di perangkat ini.'); return; }
      await send(controls.dataset.deleteUrl, 'DELETE', { endpoint: subscription.endpoint });
      await subscription.unsubscribe();
      say('Notifikasi sudah dinonaktifkan di perangkat ini.');
    } catch (error) {
      say(error.message || 'Notifikasi belum berhasil dinonaktifkan.');
    }
  });
})();
