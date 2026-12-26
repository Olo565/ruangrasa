/* RuangRasa — Lazy-Loading Mini Games Lifecycle Manager (SPA/PJAX Safe) */
(function () {
  'use strict';

  window.RRGames = window.RRGames || {};
  const loadedScripts = {};
  let active = null;

  function loadScript(url) {
    if (!url) { return Promise.reject(new Error('URL modul game tidak tersedia.')); }
    if (loadedScripts[url]) { return loadedScripts[url]; }
    loadedScripts[url] = new Promise(function (resolve, reject) {
      const s = document.createElement('script');
      s.src = url;
      s.async = true;
      s.onload = resolve;
      s.onerror = function () {
        delete loadedScripts[url];
        reject(new Error('Gagal memuat skrip permainan.'));
      };
      document.head.appendChild(s);
    });
    return loadedScripts[url];
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function starsHtml(count) {
    let out = '';
    for (let i = 1; i <= 3; i++) {
      out += '<i class="bi ' + (i <= count ? 'bi-star-fill' : 'bi-star') + '"></i>';
    }
    return out;
  }

  function destroyActive() {
    if (!active) { return; }
    try { active.destroy(); } catch (_) {}
    active = null;
    window.RRGameAudio?.stopAll?.();
    window.RRGameAudio?.stopMusic();
  }

  function initializeActive() {
    destroyActive();
    const root = document.getElementById('rr-game-root');
    if (!root) { return; }

    const slug = root.dataset.gameSlug;
    const title = root.dataset.gameTitle || slug;
    const icon = root.dataset.gameIcon || 'bi-controller';
    const audioTheme = root.dataset.audioTheme || 'puzzle';
    const maxLevel = Math.max(1, Number(root.dataset.maxLevel || 15));
    const hasPause = root.dataset.hasPause === '1';
    const startUrl = root.dataset.startUrl;
    const saveUrl = root.dataset.saveUrl;
    const audioUrl = root.dataset.audioUrl;
    const moduleUrl = root.dataset.moduleUrl;
    const csrf = document.querySelector('meta[name="csrf-token"]')?.content || '';

    const boardEl = document.getElementById('game-board');
    const statusEl = document.getElementById('game-status-text');
    const extraControlsEl = document.getElementById('game-extra-controls');
    const hudLevel = document.getElementById('hud-level');
    const hudScore = document.getElementById('hud-score');
    const hudBest = document.getElementById('hud-best');
    const hudExtraLabel = document.getElementById('hud-extra-label');
    const hudExtra = document.getElementById('hud-extra');
    const hudTime = document.getElementById('hud-time');
    const startBtn = document.getElementById('game-start-btn');
    const pauseBtn = document.getElementById('game-pause-btn');
    const restartBtn = document.getElementById('game-restart-btn');
    const levelsBtn = document.getElementById('game-levels-btn');
    const levelMap = document.getElementById('game-level-map');
    const levelGrid = document.getElementById('game-level-grid');
    const levelMapClose = document.getElementById('game-level-map-close');
    const levelProgSummary = document.getElementById('level-progress-summary');
    const overlay = document.getElementById('game-overlay');
    const overlayIcon = document.getElementById('overlay-icon');
    const overlayTitle = document.getElementById('overlay-title');
    const overlayDesc = document.getElementById('overlay-desc');
    const overlayStats = document.getElementById('overlay-stats');
    const overlayStars = document.getElementById('overlay-stars');
    const overlaySaveStatus = document.getElementById('overlay-save-status');
    const overlayPrimaryBtn = document.getElementById('overlay-primary-btn');
    const overlayLevelsBtn = document.getElementById('overlay-levels-btn');
    const diffButtons = Array.from(root.querySelectorAll('[data-difficulty]'));
    const historyList = document.getElementById('game-history-list');
    const historyEmpty = document.getElementById('game-history-empty');

    const sideUnlocked = document.getElementById('side-unlocked');
    const sideCompleted = document.getElementById('side-completed');
    const sidePlays = document.getElementById('side-plays');
    const sideWins = document.getElementById('side-wins');

    const audioToggle = document.getElementById('game-audio-toggle');
    const audioPanel = document.getElementById('game-audio-panel');
    const muteBtn = document.getElementById('game-mute-btn');
    const musicVol = document.getElementById('game-music-vol');
    const sfxVol = document.getElementById('game-sfx-vol');
    const musicVolVal = document.getElementById('game-music-vol-val');
    const sfxVolVal = document.getElementById('game-sfx-vol-val');

    let serverAudioPref = null;
    try { serverAudioPref = JSON.parse(root.dataset.audioPref || 'null'); } catch (_) {}
    if (serverAudioPref && window.RRGameAudio) {
      window.RRGameAudio.applyPreferences(serverAudioPref);
    }

    let completions = {};
    try { completions = JSON.parse(root.dataset.completions || '{}') || {}; } catch (_) { completions = {}; }
    let bestMap = {};
    try { bestMap = JSON.parse(hudBest?.dataset.bestMap || '{}') || {}; } catch (_) { bestMap = {}; }
    let levelWorlds = [];
    try { levelWorlds = JSON.parse(root.dataset.levelWorlds || '[]') || []; } catch (_) { levelWorlds = []; }

    const ac = new AbortController();
    const sig = ac.signal;

    const state = {
      slug,
      level: Math.max(1, Number(root.dataset.initialLevel || 1)),
      maxLevel,
      highestUnlocked: Math.max(1, Number(root.dataset.highestUnlocked || 1)),
      highestCompleted: Math.max(0, Number(root.dataset.highestCompleted || 0)),
      bestScore: Math.max(0, Number(root.dataset.bestScore || 0)),
      difficulty: diffButtons[0]?.dataset.difficulty || 'mudah',
      sessionToken: null,
      running: false,
      paused: false,
      finished: false,
      loading: false,
      score: 0,
      moves: 0,
      seconds: 0,
      timerId: null,
      gameCleanup: null,
      pauseHandler: null,
      nextLevelReady: null,
      destroyed: false,
    };

    function syncAudioUi() {
      if (!window.RRGameAudio) { return; }
      const p = window.RRGameAudio.getPreferences();
      if (audioToggle) {
        audioToggle.innerHTML = '<i class="bi ' + (p.muted ? 'bi-volume-mute-fill' : 'bi-volume-up-fill') + '" aria-hidden="true"></i>';
      }
      if (muteBtn) {
        muteBtn.innerHTML = '<i class="bi ' + (p.muted ? 'bi-volume-mute-fill' : 'bi-volume-up-fill') + ' me-1"></i><span>' + (p.muted ? 'Suara Mati' : 'Suara Aktif') + '</span>';
      }
      if (musicVol) { musicVol.value = String(p.music_volume); }
      if (sfxVol) { sfxVol.value = String(p.sfx_volume); }
      if (musicVolVal) { musicVolVal.textContent = p.music_volume + '%'; }
      if (sfxVolVal) { sfxVolVal.textContent = p.sfx_volume + '%'; }
    }

    let audioSaveTimer = null;
    function persistAudioPrefs() {
      if (!window.RRGameAudio || !audioUrl) { return; }
      const p = window.RRGameAudio.getPreferences();
      if (audioSaveTimer) { window.clearTimeout(audioSaveTimer); }
      audioSaveTimer = window.setTimeout(function () {
        fetch(audioUrl, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-CSRF-TOKEN': csrf },
          body: JSON.stringify(p),
        }).catch(function () {});
      }, 300);
    }

    function updateHud() {
      if (hudLevel) { hudLevel.textContent = state.level + '/' + state.maxLevel; }
      if (hudScore) { hudScore.textContent = Number(Math.round(state.score)).toLocaleString('id-ID'); }
      if (hudExtra) { hudExtra.textContent = String(state.moves); }
      if (hudTime) { hudTime.textContent = formatTime(state.seconds); }
      if (hudBest) {
        const b = Math.max(state.bestScore, Number(bestMap[state.difficulty] || 0));
        hudBest.textContent = b.toLocaleString('id-ID');
      }
    }

    function renderLevelMap() {
      if (!levelGrid) { return; }
      if (levelProgSummary) {
        levelProgSummary.textContent = 'Terbuka hingga Level ' + state.highestUnlocked + ' · Selesai ' + state.highestCompleted + '/' + state.maxLevel;
      }
      levelGrid.innerHTML = '';
      for (let lv = 1; lv <= state.maxLevel; lv++) {
        if (state.maxLevel === 60 && (lv === 1 || lv === 21 || lv === 41)) {
          const world = Math.ceil(lv / 20);
          const label = document.createElement('div');
          label.className = 'rr-level-world-label rr-level-world-' + world;
          const fallbackWorlds = state.slug === 'number-riddle' ? ['Kebun Pola', 'Observatorium Angka', 'Arsip Runtut'] : [];
          const worldName = levelWorlds[world - 1] || fallbackWorlds[world - 1] || 'Dunia ' + world;
          label.innerHTML = '<span>Dunia ' + world + '</span><strong>' + worldName + '</strong><small>Level ' + lv + '–' + (lv + 19) + '</small>';
          levelGrid.appendChild(label);
        }
        const unlocked = lv <= state.highestUnlocked;
        const comp = completions[String(lv)] || completions[lv] || null;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'rr-level-tile' +
          (lv === state.level ? ' is-current' : '') +
          (comp ? ' is-done' : '') +
          (!unlocked ? ' is-locked' : '');
        btn.disabled = !unlocked;
        if (unlocked) {
          btn.innerHTML = '<span>' + lv + '</span>' + (comp ? '<span class="rr-level-stars">' + starsHtml(comp.stars || 1) + '</span>' : '');
          btn.addEventListener('click', function () {
            window.RRGameAudio?.sfx('click');
            state.level = lv;
            if (levelMap) { levelMap.hidden = true; }
            renderLevelMap();
            updateHud();
            start();
          });
        } else {
          btn.innerHTML = '<i class="bi bi-lock-fill"></i><span style="font-size:.66rem">' + lv + '</span>';
          btn.title = 'Selesaikan level ' + (lv - 1) + ' untuk membuka';
        }
        levelGrid.appendChild(btn);
      }
    }

    function setStatus(html) {
      if (statusEl) { statusEl.innerHTML = html; }
    }

    function stopTimer() {
      if (state.timerId) {
        window.clearInterval(state.timerId);
        state.timerId = null;
      }
    }

    function startTimer() {
      stopTimer();
      state.timerId = window.setInterval(function () {
        if (!state.destroyed && state.running && !state.paused && !state.finished) {
          state.seconds++;
          if (hudTime) { hudTime.textContent = formatTime(state.seconds); }
        }
      }, 1000);
    }

    function showOverlay(opts) {
      if (!overlay) { return; }
      if (overlayTitle) { overlayTitle.textContent = opts.title || ''; }
      if (overlayDesc) { overlayDesc.textContent = opts.desc || ''; }
      if (overlayIcon && opts.icon) {
        overlayIcon.innerHTML = '<i class="bi ' + opts.icon + '" aria-hidden="true"></i>';
      }
      if (overlayStats) {
        if (opts.stats && opts.stats.length) {
          overlayStats.hidden = false;
          overlayStats.innerHTML = opts.stats.map(function (st) {
            return '<div><span>' + st.label + '</span><strong>' + st.value + '</strong></div>';
          }).join('');
        } else {
          overlayStats.hidden = true;
          overlayStats.innerHTML = '';
        }
      }
      if (overlayStars) {
        if (opts.stars && opts.stars > 0) {
          overlayStars.hidden = false;
          overlayStars.innerHTML = starsHtml(opts.stars);
        } else {
          overlayStars.hidden = true;
          overlayStars.innerHTML = '';
        }
      }
      if (overlaySaveStatus) {
        if (opts.saveMessage) {
          overlaySaveStatus.hidden = false;
          overlaySaveStatus.textContent = opts.saveMessage;
          overlaySaveStatus.className = 'small mb-3 ' + (opts.saveOk ? 'text-success fw-semibold' : 'text-muted');
        } else {
          overlaySaveStatus.hidden = true;
          overlaySaveStatus.textContent = '';
        }
      }
      if (overlayPrimaryBtn) {
        overlayPrimaryBtn.innerHTML = opts.btnHtml || '<i class="bi bi-play-fill me-1"></i>Mulai Level ' + state.level;
        overlayPrimaryBtn.dataset.mode = opts.mode || 'start';
        overlayPrimaryBtn.disabled = Boolean(opts.btnDisabled);
      }
      overlay.hidden = false;
    }

    function hideOverlay() {
      if (overlay) { overlay.hidden = true; }
    }

    function addControlButton(label, iconName, onClick) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-soft btn-sm';
      btn.innerHTML = (iconName ? '<i class="bi ' + iconName + ' me-1"></i>' : '') + label;
      btn.addEventListener('click', function () {
        window.RRGameAudio?.sfx('click');
        onClick(btn);
      });
      extraControlsEl?.appendChild(btn);
      return btn;
    }

    function cleanupGame() {
      if (typeof state.gameCleanup === 'function') {
        try { state.gameCleanup(); } catch (_) {}
        state.gameCleanup = null;
      }
      state.pauseHandler = null;
      stopTimer();
      if (extraControlsEl) { extraControlsEl.innerHTML = ''; }
      if (boardEl) { boardEl.innerHTML = ''; }
    }

    async function requestSession() {
      try {
        const res = await fetch(startUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-CSRF-TOKEN': csrf },
          body: JSON.stringify({ difficulty: state.difficulty, level: state.level }),
        });
        if (!res.ok) { return null; }
        const data = await res.json();
        return data.session_token || null;
      } catch (_) {
        return null;
      }
    }

    function prependHistoryRow(record) {
      if (!historyList) { return; }
      if (historyEmpty) { historyEmpty.remove(); }
      const row = document.createElement('div');
      row.className = 'rr-exp-history-row';
      const outcomeLabel = record.outcome === 'won' ? 'Menang' : (record.outcome === 'lost' ? 'Berakhir' : 'Selesai');
      const diffLabel = record.difficulty.charAt(0).toUpperCase() + record.difficulty.slice(1);
      row.innerHTML =
        '<div class="min-w-0"><strong class="small d-block">' + Number(record.score).toLocaleString('id-ID') +
        (record.level ? ' <span class="rr-gc-diff-chip ms-1">Lv ' + record.level + '</span>' : '') +
        (record.is_high_score ? ' <span class="rr-exp-tag ms-1">Rekor</span>' : '') +
        '</strong><span class="small text-muted">' + diffLabel + ' · ' + outcomeLabel +
        '</span></div><span class="small text-muted flex-shrink-0">' + (record.played_at || 'Baru saja') + '</span>';
      historyList.prepend(row);
    }

    async function finish(outcome, extra) {
      if (state.destroyed || state.finished) { return; }
      state.finished = true;
      state.running = false;
      state.paused = false;
      stopTimer();
      window.RRGameAudio?.stopAll?.();
      window.RRGameAudio?.stopMusic();
      if (pauseBtn) { pauseBtn.disabled = true; }

      const finalScore = Math.max(0, Math.round(state.score));
      const stars = outcome === 'won' ? Math.max(1, Math.min(3, Number(extra?.stars || 2))) : 0;
      const stats = [
        { label: 'Skor', value: finalScore.toLocaleString('id-ID') },
        { label: hudExtraLabel?.textContent || 'Progres', value: String(state.moves) },
        { label: 'Waktu', value: formatTime(state.seconds) },
      ];

      if (outcome === 'won') {
        window.RRGameAudio?.sfx('win');
      } else {
        window.RRGameAudio?.sfx('lose');
      }

      const nextLvl = Math.min(state.maxLevel, state.level + 1);
      const canNext = outcome === 'won' && state.level < state.maxLevel;
      state.nextLevelReady = canNext ? nextLvl : null;

      showOverlay({
        title: outcome === 'won' ? 'Level ' + state.level + ' Selesai!' : 'Permainan Berakhir',
        desc: extra?.message || (outcome === 'won' ? 'Kerja bagus! Kamu berhasil menuntaskan tantangan ini.' : 'Tidak apa-apa, coba lagi dengan strategi berbeda.'),
        icon: outcome === 'won' ? 'bi-trophy-fill' : 'bi-arrow-repeat',
        stats,
        stars,
        saveMessage: state.sessionToken ? 'Menyimpan progres & skor ke akunmu...' : 'Mode lokal (sesi server tidak aktif).',
        saveOk: false,
        btnHtml: canNext
          ? '<i class="bi bi-arrow-right-circle me-1"></i>Lanjut Level ' + nextLvl
          : '<i class="bi bi-arrow-repeat me-1"></i>Main Lagi',
        mode: canNext ? 'next' : 'restart',
      });

      if (!state.sessionToken) { return; }
      const token = state.sessionToken;
      state.sessionToken = null;

      try {
        const res = await fetch(saveUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-CSRF-TOKEN': csrf },
          body: JSON.stringify({
            session_token: token,
            difficulty: state.difficulty,
            level: state.level,
            score: finalScore,
            outcome,
            stars: stars || 1,
            duration_seconds: Math.max(1, state.seconds),
            moves: state.moves,
          }),
        });
        const payload = await res.json();
        if (state.destroyed) { return; }
        if (!res.ok) {
          if (overlaySaveStatus) {
            overlaySaveStatus.textContent = payload.message || 'Skor belum berhasil disimpan.';
            overlaySaveStatus.className = 'small mb-3 text-muted';
          }
          return;
        }
        if (payload.record) {
          state.bestScore = Math.max(state.bestScore, Number(payload.record.best_score || 0));
          bestMap[payload.record.difficulty] = Math.max(Number(bestMap[payload.record.difficulty] || 0), Number(payload.record.best_score || 0));
          if (outcome === 'won') {
            completions[String(state.level)] = {
              level: state.level,
              stars: Math.max(Number(completions[String(state.level)]?.stars || 0), stars),
              best_score: Math.max(Number(completions[String(state.level)]?.best_score || 0), finalScore),
            };
          }
          if (payload.progress) {
            state.highestUnlocked = Math.max(state.highestUnlocked, Number(payload.progress.highest_unlocked_level || 1));
            state.highestCompleted = Math.max(state.highestCompleted, Number(payload.progress.highest_completed_level || 0));
            if (sideUnlocked) { sideUnlocked.textContent = state.highestUnlocked + '/' + state.maxLevel; }
            if (sideCompleted) { sideCompleted.textContent = state.highestCompleted + '/' + state.maxLevel; }
            if (sidePlays) { sidePlays.textContent = String(payload.progress.total_plays); }
            if (sideWins) { sideWins.textContent = String(payload.progress.total_wins); }
            if (payload.progress.level_unlocked) {
              window.RRGameAudio?.sfx('levelUnlock');
            }
          }
          updateHud();
          renderLevelMap();
          prependHistoryRow(payload.record);

          let msg = payload.record.is_high_score ? 'Rekor tertinggi baru tersimpan!' : 'Progres tersimpan di akunmu.';
          if (payload.progress?.level_unlocked) {
            msg = 'Level ' + payload.progress.highest_unlocked_level + ' terbuka! ' + msg;
          }
          if (payload.unlocked && payload.unlocked.length) {
            msg += ' Lencana baru: ' + payload.unlocked.map(function (a) { return a.title; }).join(', ') + '!';
          }
          if (overlaySaveStatus) {
            overlaySaveStatus.textContent = msg;
            overlaySaveStatus.className = 'small mb-3 text-success fw-semibold';
          }
        }
      } catch (_) {
        if (overlaySaveStatus) {
          overlaySaveStatus.textContent = 'Koneksi terputus saat menyimpan progres.';
          overlaySaveStatus.className = 'small mb-3 text-muted';
        }
      }
    }

    async function start() {
      if (state.destroyed || state.loading) { return; }
      window.RRGameAudio?.unlock();
      window.RRGameAudio?.sfx('start');

      cleanupGame();
      state.loading = true;
      state.score = 0;
      state.moves = 0;
      state.seconds = 0;
      state.finished = false;
      state.paused = false;
      state.running = false;
      state.nextLevelReady = null;
      if (levelMap) { levelMap.hidden = true; }
      updateHud();

      showOverlay({
        title: 'Menyiapkan Level ' + state.level + '…',
        desc: 'Memuat komponen permainan secara ringan.',
        icon,
        btnHtml: '<span class="spinner-border spinner-border-sm me-1"></span>Memuat...',
        mode: 'loading',
        btnDisabled: true,
      });

      try {
        if (!window.RRGames[slug]) {
          await loadScript(moduleUrl);
        }
        if (state.destroyed) { return; }
        const factory = window.RRGames[slug];
        if (typeof factory !== 'function') {
          throw new Error('Modul permainan tidak tersedia.');
        }

        state.running = true;
        hideOverlay();
        if (pauseBtn) {
          pauseBtn.disabled = false;
          pauseBtn.innerHTML = '<i class="bi bi-pause-fill me-1"></i>Jeda';
        }

        const api = {
          root,
          boardEl,
          extraControlsEl,
          hudExtraLabel,
          state,
          setStatus,
          updateHud,
          addControlButton,
          finish,
          pause: togglePause,
          sfx: function (n) { window.RRGameAudio?.sfx(n); },
          registerCleanup: function (fn) { state.gameCleanup = fn; },
          registerPauseHandler: function (fn) { state.pauseHandler = fn; },
        };

        const cleanup = factory(api);
        if (typeof cleanup === 'function') { state.gameCleanup = cleanup; }

        startTimer();
        window.RRGameAudio?.startMusic(audioTheme);
        state.sessionToken = await requestSession();
      } catch (err) {
        if (!state.destroyed) {
          showOverlay({
            title: 'Gagal Memuat Permainan',
            desc: err?.message || 'Coba tekan ulang beberapa saat lagi.',
            icon: 'bi-exclamation-triangle',
            btnHtml: '<i class="bi bi-arrow-repeat me-1"></i>Coba Lagi',
            mode: 'restart',
          });
        }
      } finally {
        state.loading = false;
      }
    }

    function pause() {
      if (!hasPause || !state.running || state.finished || state.paused) { return; }
      state.paused = true;
      window.RRGameAudio?.stopMusic();
      if (typeof state.pauseHandler === 'function') { state.pauseHandler(true); }
      if (pauseBtn) { pauseBtn.innerHTML = '<i class="bi bi-play-fill me-1"></i>Lanjut'; }
      showOverlay({
        title: 'Permainan Dijeda',
        desc: 'Tarik napas sebentar. Lanjutkan kapan pun kamu siap.',
        icon: 'bi-pause-circle',
        btnHtml: '<i class="bi bi-play-fill me-1"></i>Lanjutkan',
        mode: 'resume',
      });
    }

    function resume() {
      if (!state.paused || state.finished) { return; }
      state.paused = false;
      window.RRGameAudio?.startMusic(audioTheme);
      if (typeof state.pauseHandler === 'function') { state.pauseHandler(false); }
      if (pauseBtn) { pauseBtn.innerHTML = '<i class="bi bi-pause-fill me-1"></i>Jeda'; }
      hideOverlay();
    }

    function togglePause() {
      if (state.paused) { resume(); } else { pause(); }
    }

    function reset() {
      start();
    }

    function destroy() {
      if (state.destroyed) { return; }
      state.destroyed = true;
      state.running = false;
      ac.abort();
      if (audioSaveTimer) { window.clearTimeout(audioSaveTimer); }
      cleanupGame();
      window.RRGameAudio?.stopAll?.();
      window.RRGameAudio?.stopMusic();
    }

    // Bind semua kontrol menggunakan AbortSignal agar bersih 100% saat destroy()
    diffButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.RRGameAudio?.sfx('click');
        state.difficulty = btn.dataset.difficulty;
        diffButtons.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
        updateHud();
        if (state.running || state.finished) { start(); }
      }, { signal: sig });
    });

    startBtn?.addEventListener('click', function () {
      if (state.paused) { resume(); } else { start(); }
    }, { signal: sig });
    restartBtn?.addEventListener('click', reset, { signal: sig });
    pauseBtn?.addEventListener('click', togglePause, { signal: sig });

    levelsBtn?.addEventListener('click', function () {
      window.RRGameAudio?.sfx('click');
      if (levelMap) { levelMap.hidden = !levelMap.hidden; }
    }, { signal: sig });
    overlayLevelsBtn?.addEventListener('click', function () {
      window.RRGameAudio?.sfx('click');
      hideOverlay();
      if (levelMap) { levelMap.hidden = false; }
    }, { signal: sig });
    levelMapClose?.addEventListener('click', function () {
      if (levelMap) { levelMap.hidden = true; }
      if (!state.running && !state.finished) {
        showOverlay({
          title: title + ' · Level ' + state.level,
          desc: 'Tekan Mulai untuk memulai permainan.',
          icon,
          btnHtml: '<i class="bi bi-play-fill me-1"></i>Mulai Level ' + state.level,
          mode: 'start',
        });
      }
    }, { signal: sig });

    overlayPrimaryBtn?.addEventListener('click', function () {
      const mode = overlayPrimaryBtn.dataset.mode;
      if (mode === 'resume') { resume(); }
      else if (mode === 'next' && state.nextLevelReady) {
        state.level = state.nextLevelReady;
        renderLevelMap();
        start();
      } else if (mode !== 'loading') {
        start();
      }
    }, { signal: sig });

    audioToggle?.addEventListener('click', function () {
      if (audioPanel) { audioPanel.hidden = !audioPanel.hidden; }
      window.RRGameAudio?.sfx('click');
    }, { signal: sig });

    muteBtn?.addEventListener('click', function () {
      if (!window.RRGameAudio) { return; }
      const p = window.RRGameAudio.getPreferences();
      window.RRGameAudio.applyPreferences(Object.assign({}, p, { muted: !p.muted }));
      syncAudioUi();
      persistAudioPrefs();
    }, { signal: sig });

    musicVol?.addEventListener('input', function () {
      if (!window.RRGameAudio) { return; }
      const val = Number(musicVol.value);
      const p = window.RRGameAudio.getPreferences();
      window.RRGameAudio.applyPreferences(Object.assign({}, p, { music_volume: val, muted: val === 0 && p.sfx_volume === 0 }));
      if (musicVolVal) { musicVolVal.textContent = val + '%'; }
      persistAudioPrefs();
    }, { signal: sig });

    sfxVol?.addEventListener('input', function () {
      if (!window.RRGameAudio) { return; }
      const val = Number(sfxVol.value);
      const p = window.RRGameAudio.getPreferences();
      window.RRGameAudio.applyPreferences(Object.assign({}, p, { sfx_volume: val, muted: val === 0 && p.music_volume === 0 }));
      if (sfxVolVal) { sfxVolVal.textContent = val + '%'; }
      persistAudioPrefs();
    }, { signal: sig });

    syncAudioUi();
    renderLevelMap();
    updateHud();

    // Prefetch modul game saat browser senggang agar klik Mulai terasa instan
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(function () { loadScript(moduleUrl).catch(function () {}); });
    }

    active = { initialize: initializeActive, start, pause, resume, reset, destroy };
  }

  window.RRGameManager = {
    initialize: initializeActive,
    destroy: destroyActive,
    getActive: function () { return active; },
  };

  window.addEventListener('rr:before-navigate', destroyActive);
  window.addEventListener('pagehide', destroyActive);
  window.addEventListener('rr:page-loaded', initializeActive);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeActive);
  } else {
    initializeActive();
  }
})();
