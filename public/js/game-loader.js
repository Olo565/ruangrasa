/* Load the mini-game engine only while an Exploration game is open. */
(function () {
  'use strict';

  const fallbackEngineUrl = new URL('minigames.js', document.currentScript?.src || window.location.href).href;
  let enginePromise = null;

  function loadEngine() {
    if (window.RRMiniGameBoot) {
      window.RRMiniGameBoot();
      return Promise.resolve();
    }
    if (enginePromise) { return enginePromise; }

    const gameRoot = document.getElementById('rr-game-root');
    const startButton = gameRoot?.querySelector('#game-start-btn');
    const status = gameRoot?.querySelector('#game-status-text');
    if (startButton) { startButton.disabled = true; }
    if (status) { status.textContent = 'Memuat komponen permainan…'; }

    enginePromise = new Promise(function (resolve, reject) {
      const script = document.createElement('script');
      const root = document.getElementById('rr-game-root');
      script.src = root?.dataset.moduleUrl || fallbackEngineUrl;
      script.async = true;
      script.onload = function () {
        if (typeof window.RRMiniGameBoot !== 'function') {
          enginePromise = null;
          reject(new Error('Modul game tidak menyediakan fungsi mulai.'));
          return;
        }
        try {
          window.RRMiniGameBoot();
        } catch (error) {
          console.error('[RuangRasa game bootstrap]', error);
          enginePromise = null;
          reject(error);
          return;
        }
        const currentStart = document.getElementById('game-start-btn');
        if (currentStart) { currentStart.disabled = false; }
        resolve();
      };
      script.onerror = function () {
        enginePromise = null;
        reject(new Error('Modul game gagal dimuat.'));
      };
      document.head.appendChild(script);
    });
    enginePromise.catch(function (error) {
      console.error('[RuangRasa game module]', error);
      const root = document.getElementById('rr-game-root');
      const status = document.getElementById('game-status-text');
      const start = document.getElementById('game-start-btn');
      if (start) { start.disabled = false; }
      if (root && status) { status.textContent = 'Game gagal dimuat. Periksa koneksi lalu buka game kembali.'; }
    });
    return enginePromise;
  }

  function syncGamePage() {
    if (document.getElementById('rr-game-root')) {
      loadEngine().catch(function () {});
    } else {
      window.RRMiniGameDestroy?.();
    }
  }

  window.addEventListener('rr:before-navigate', function () {
    window.RRMiniGameDestroy?.();
  });
  window.addEventListener('rr:page-loaded', syncGamePage);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncGamePage, { once: true });
  } else {
    syncGamePage();
  }
})();
