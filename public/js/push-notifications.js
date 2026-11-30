(function () {
  const controls = document.getElementById('push-device-controls');
  if (!controls) { return; }

  const status = document.getElementById('push-status');
  const enableButton = document.getElementById('push-enable');
  const disableButton = document.getElementById('push-disable');
  const preferenceInputs = Array.from(document.querySelectorAll('[data-auto-reminder]'));
  const csrf = document.querySelector('meta[name="csrf-token"]')?.content || '';

  function say(message, active) {
    if (!status) { return; }
    status.textContent = message;
    status.classList.toggle('text-success', active === true);
    status.classList.toggle('text-muted', active !== true);
  }

  function applicationServerKey(encoded) {
    const padding = '='.repeat((4 - encoded.length % 4) % 4);
    const base64 = (encoded + padding).replace(/-/g, '+').replace(/_/g, '/');
    const raw = atob(base64);
    return Uint8Array.from(raw, function (character) { return character.charCodeAt(0); });
  }

  async function send(url, method, body) {
    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-CSRF-TOKEN': csrf
      },
      body: JSON.stringify(body || {})
    });
    if (!response.ok) {
      let message = 'Permintaan tidak berhasil.';
      try {
        const payload = await response.json();
        if (payload.message) { message = payload.message; }
      } catch (_) {}
      throw new Error(message);
    }
    return response.json();
  }

  async function saveSubscription(registration) {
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
  }

  async function refreshDeviceStatus() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      say('Browser atau perangkat ini belum mendukung notifikasi web. Gunakan Chrome/Edge Android atau PWA RuangRasa di iOS/iPadOS 16.4+.', false);
      enableButton?.setAttribute('disabled', 'disabled');
      disableButton?.setAttribute('hidden', '');
      return;
    }
    if (!window.isSecureContext) {
      say('Aktifkan notifikasi melalui situs RuangRasa yang menggunakan HTTPS.', false);
      enableButton?.setAttribute('disabled', 'disabled');
      return;
    }

    const registration = await navigator.serviceWorker.getRegistration('/');
    const subscription = registration ? await registration.pushManager.getSubscription() : null;

    if (Notification.permission === 'granted' && subscription) {
      await saveSubscription(registration);
      say('Notifikasi aktif. RuangRasa akan mengingatkanmu secara otomatis.', true);
      enableButton?.setAttribute('hidden', '');
      disableButton?.removeAttribute('hidden');
    } else {
      if (Notification.permission === 'denied') {
        say('Izin notifikasi diblokir. Buka pengaturan izin browser/perangkat untuk mengaktifkannya lagi.', false);
      } else {
        say('Aktifkan notifikasi agar kamu tidak melewatkan waktu untuk dirimu sendiri.', false);
      }
      enableButton?.removeAttribute('hidden');
      enableButton?.removeAttribute('disabled');
      disableButton?.setAttribute('hidden', '');
    }
  }

  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (timezone) {
    send(controls.dataset.timezoneUrl, 'PUT', { timezone }).catch(function () {});
  }

  preferenceInputs.forEach(function (input) {
    input.addEventListener('change', function () {
      const body = {};
      preferenceInputs.forEach(function (item) { body[item.name] = item.checked ? 1 : 0; });
      send(controls.dataset.remindersUrl, 'PUT', body)
        .then(function () {
          say('Pilihan pengingat tersimpan otomatis.', status?.classList.contains('text-success') === true);
        })
        .catch(function (error) { say(error.message || 'Pilihan pengingat belum berhasil disimpan.', false); });
    });
  });

  enableButton?.addEventListener('click', async function () {
    try {
      enableButton.disabled = true;
      if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
        throw new Error('Browser atau perangkat ini belum mendukung notifikasi web.');
      }
      if (!window.isSecureContext) { throw new Error('Notifikasi perlu situs HTTPS.'); }
      if (Notification.permission === 'denied') {
        throw new Error('Izin notifikasi diblokir. Ubah izin di pengaturan browser/perangkat.');
      }
      const permission = Notification.permission === 'granted'
        ? 'granted'
        : await Notification.requestPermission();
      if (permission !== 'granted') { throw new Error('Izin notifikasi belum diberikan.'); }

      const registration = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
      await navigator.serviceWorker.ready;
      await saveSubscription(registration);
      say('Notifikasi aktif. RuangRasa akan mengingatkanmu secara otomatis.', true);
      enableButton.setAttribute('hidden', '');
      disableButton?.removeAttribute('hidden');
    } catch (error) {
      say(error.message || 'Notifikasi belum berhasil diaktifkan.', false);
    } finally {
      enableButton.disabled = false;
    }
  });

  disableButton?.addEventListener('click', async function () {
    try {
      disableButton.disabled = true;
      const registration = await navigator.serviceWorker.getRegistration('/');
      const subscription = registration ? await registration.pushManager.getSubscription() : null;
      if (subscription) {
        await send(controls.dataset.deleteUrl, 'DELETE', { endpoint: subscription.endpoint });
        await subscription.unsubscribe();
      } else {
        await send(controls.dataset.deleteUrl, 'DELETE', {});
      }
      say('Pengingat perangkat ini sudah dinonaktifkan. Pilihan pengingat tetap tersimpan.', false);
      disableButton.setAttribute('hidden', '');
      enableButton?.removeAttribute('hidden');
    } catch (error) {
      say(error.message || 'Notifikasi belum berhasil dinonaktifkan.', false);
    } finally {
      disableButton.disabled = false;
    }
  });

  refreshDeviceStatus().catch(function () {
    say('Status notifikasi perangkat belum dapat diperiksa.', false);
  });
})();
