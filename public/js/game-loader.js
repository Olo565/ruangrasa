/* Load the mini-game engine only while an Exploration game is open. */
(function () {
  'use strict';

  const fallbackEngineUrl = new URL('minigames.js', document.currentScript?.src || window.location.href).href;
  const fallbackCampaignsUrl = new URL('minigames-batch5.js', document.currentScript?.src || window.location.href).href;
  const fallbackArtUrl = new URL('minigames-art.js', document.currentScript?.src || window.location.href).href;
  const fallbackSimUrl = new URL('minigames-sim.js', document.currentScript?.src || window.location.href).href;
  const fallbackAudioUrl = new URL('game-audio.js', document.currentScript?.src || window.location.href).href;
  let enginePromise = null;
  let campaignsPromise = null;
  let artPromise = null;
  let simPromise = null;
  let audioPromise = null;
  let launcherPlaceholder = null;

  function placeMusicLauncher(gameRoot) {
    const launcher = document.getElementById('music-player-launcher');
    if (!launcher) { return; }
    if (gameRoot) {
      if (!launcherPlaceholder && launcher.parentNode) {
        launcherPlaceholder = document.createComment('RuangRasa music launcher position');
        launcher.parentNode.insertBefore(launcherPlaceholder, launcher);
      }
      const controls = gameRoot.querySelector('.rr-game-topbar .d-flex.align-items-center.gap-2');
      if (controls && launcher.parentNode !== controls) { controls.appendChild(launcher); }
      launcher.classList.add('rr-player-launcher-game-inline');
      return;
    }
    if (launcherPlaceholder?.parentNode) {
      launcherPlaceholder.parentNode.insertBefore(launcher, launcherPlaceholder);
      launcherPlaceholder.remove();
      launcherPlaceholder = null;
    }
    launcher.classList.remove('rr-player-launcher-game-inline');
  }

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

    if (!window.RRGameAudio && !audioPromise) {
      audioPromise = new Promise(function (resolve, reject) {
        const script = document.createElement('script');
        script.src = gameRoot?.dataset.audioModuleUrl || fallbackAudioUrl;
        script.async = true;
        script.onload = resolve;
        script.onerror = function () { audioPromise = null; reject(new Error('Audio game gagal dimuat.')); };
        document.head.appendChild(script);
      });
    }

    if (!window.RRBatch5 && !campaignsPromise) {
      campaignsPromise = new Promise(function (resolve, reject) {
        const script = document.createElement('script');
        script.src = gameRoot?.dataset.campaignsModuleUrl || fallbackCampaignsUrl;
        script.async = true;
        script.onload = resolve;
        script.onerror = function () { campaignsPromise = null; reject(new Error('Data kampanye game gagal dimuat.')); };
        document.head.appendChild(script);
      });
    }

    if (!window.RRGameArt && !artPromise) {
      artPromise = new Promise(function (resolve, reject) {
        const script = document.createElement('script');
        script.src = gameRoot?.dataset.artModuleUrl || fallbackArtUrl;
        script.async = true;
        script.onload = resolve;
        script.onerror = function () { artPromise = null; reject(new Error('Ilustrasi game gagal dimuat.')); };
        document.head.appendChild(script);
      });
    }

    if (!window.RRGameSim && !simPromise) {
      simPromise = new Promise(function (resolve, reject) {
        const script = document.createElement('script');
        script.src = gameRoot?.dataset.simModuleUrl || fallbackSimUrl;
        script.async = true;
        script.onload = resolve;
        script.onerror = function () { simPromise = null; reject(new Error('Modul simulasi game gagal dimuat.')); };
        document.head.appendChild(script);
      });
    }

    enginePromise = Promise.all([
      Promise.resolve(audioPromise).catch(function () {
        // Audio is optional; a blocked audio asset must not block gameplay.
      }),
      Promise.resolve(artPromise).catch(function () {
        // Visual art helper is optional; fallback keeps core gameplay functional.
      }),
      Promise.resolve(simPromise).catch(function () {
        // Simulation helper is optional; fallback keeps core gameplay functional.
      }),
      Promise.resolve(campaignsPromise),
    ]).then(function () { return new Promise(function (resolve, reject) {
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
    }); });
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
    const gameRoot = document.getElementById('rr-game-root');
    placeMusicLauncher(gameRoot);
    if (gameRoot) {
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
