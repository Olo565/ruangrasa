/* RuangRasa — 11 Mini Games Engine (Original Vanilla JS, Zero External Deps) */
(function () {
  'use strict';

  const root = document.getElementById('rr-game-root');
  if (!root) { return; }

  const slug = root.dataset.gameSlug;
  const startUrl = root.dataset.startUrl;
  const saveUrl = root.dataset.saveUrl;
  const hasPause = root.dataset.hasPause === '1';
  const csrf = document.querySelector('meta[name="csrf-token"]')?.content || '';

  const boardEl = document.getElementById('game-board');
  const statusEl = document.getElementById('game-status-text');
  const extraControlsEl = document.getElementById('game-extra-controls');
  const hudScore = document.getElementById('hud-score');
  const hudBest = document.getElementById('hud-best');
  const hudExtraLabel = document.getElementById('hud-extra-label');
  const hudExtra = document.getElementById('hud-extra');
  const hudTime = document.getElementById('hud-time');
  const startBtn = document.getElementById('game-start-btn');
  const pauseBtn = document.getElementById('game-pause-btn');
  const restartBtn = document.getElementById('game-restart-btn');
  const overlay = document.getElementById('game-overlay');
  const overlayIcon = document.getElementById('overlay-icon');
  const overlayTitle = document.getElementById('overlay-title');
  const overlayDesc = document.getElementById('overlay-desc');
  const overlayStats = document.getElementById('overlay-stats');
  const overlaySaveStatus = document.getElementById('overlay-save-status');
  const overlayPrimaryBtn = document.getElementById('overlay-primary-btn');
  const diffButtons = Array.from(document.querySelectorAll('[data-difficulty]'));
  const historyList = document.getElementById('game-history-list');
  const historyEmpty = document.getElementById('game-history-empty');

  let bestMap = {};
  try { bestMap = JSON.parse(hudBest?.dataset.bestMap || '{}') || {}; } catch (_) { bestMap = {}; }
  let levelCompletions = {};
  try { levelCompletions = JSON.parse(root.dataset.completions || '{}') || {}; } catch (_) { levelCompletions = {}; }
  let audioPref = { muted: false, music_volume: 35, sfx_volume: 65 };
  try { audioPref = Object.assign(audioPref, JSON.parse(root.dataset.audioPref || '{}') || {}); } catch (_) {}

  const state = {
    difficulty: diffButtons[0]?.dataset.difficulty || 'mudah',
    sessionToken: null,
    running: false,
    paused: false,
    finished: false,
    score: 0,
    moves: 0,
    level: Math.max(1, Number(root.dataset.initialLevel || 1)),
    seconds: 0,
    timerId: null,
    cleanupFn: null,
    pauseHandler: null,
  };

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function saveAudioPref() {
    localStorage.setItem('rr_game_audio_pref_v1', JSON.stringify(audioPref));
    if (!audioUrl) { return; }
    fetch(audioUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-CSRF-TOKEN': csrf },
      body: JSON.stringify(audioPref),
    }).catch(function () {});
  }

  function syncAudioUi() {
    const muteBtn = document.getElementById('game-mute-btn');
    const toggleBtn = document.getElementById('game-audio-toggle');
    const music = document.getElementById('game-music-vol');
    const sfx = document.getElementById('game-sfx-vol');
    const musicVal = document.getElementById('game-music-vol-val');
    const sfxVal = document.getElementById('game-sfx-vol-val');
    if (music) { music.value = String(audioPref.music_volume); }
    if (sfx) { sfx.value = String(audioPref.sfx_volume); }
    if (musicVal) { musicVal.textContent = audioPref.music_volume + '%'; }
    if (sfxVal) { sfxVal.textContent = audioPref.sfx_volume + '%'; }
    const icon = audioPref.muted ? 'bi-volume-mute-fill' : 'bi-volume-up-fill';
    if (toggleBtn) { toggleBtn.innerHTML = '<i class="bi ' + icon + '" aria-hidden="true"></i>'; }
    if (muteBtn) { muteBtn.innerHTML = '<i class="bi ' + icon + ' me-1"></i><span>' + (audioPref.muted ? 'Suara Mati' : 'Suara Aktif') + '</span>'; }
  }

  function initAudioUi() {
    audio?.applyPreferences?.(audioPref);
    syncAudioUi();
    const panel = document.getElementById('game-audio-panel');
    document.getElementById('game-audio-toggle')?.addEventListener('click', function () {
      if (!panel) { return; }
      panel.hidden = !panel.hidden;
      audio?.unlock?.();
    });
    document.getElementById('game-mute-btn')?.addEventListener('click', function () {
      audioPref.muted = !audioPref.muted;
      audio?.applyPreferences?.(audioPref);
      syncAudioUi();
      saveAudioPref();
    });
    document.getElementById('game-music-vol')?.addEventListener('input', function (e) {
      audioPref.music_volume = Number(e.target.value || 0);
      audio?.applyPreferences?.(audioPref);
      syncAudioUi();
      saveAudioPref();
      if (!audioPref.muted) { audio?.startMusic?.(audioTheme); }
    });
    document.getElementById('game-sfx-vol')?.addEventListener('input', function (e) {
      audioPref.sfx_volume = Number(e.target.value || 0);
      audio?.applyPreferences?.(audioPref);
      syncAudioUi();
      saveAudioPref();
    });
  }

  function updateHud() {
    if (hudScore) { hudScore.textContent = Number(state.score).toLocaleString('id-ID'); }
    if (hudExtra) { hudExtra.textContent = String(state.moves); }
    if (hudTime) { hudTime.textContent = formatTime(state.seconds); }
    const hudLevel = document.getElementById('hud-level');
    if (hudLevel) { hudLevel.textContent = state.level + '/' + String(Number(root.dataset.maxLevel || 15)); }
    if (hudBest) {
      const b = Number(bestMap[state.difficulty] || 0);
      hudBest.textContent = b.toLocaleString('id-ID');
    }
  }

  function setStatus(html) {
    if (statusEl) { statusEl.innerHTML = html; }
  }

  function startTimer() {
    stopTimer();
    state.timerId = window.setInterval(function () {
      if (state.running && !state.paused && !state.finished) {
        state.seconds++;
        if (hudTime) { hudTime.textContent = formatTime(state.seconds); }
      }
    }, 1000);
  }

  function stopTimer() {
    if (state.timerId) {
      window.clearInterval(state.timerId);
      state.timerId = null;
    }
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
      overlayPrimaryBtn.innerHTML = opts.btnHtml || '<i class="bi bi-play-fill me-1"></i>Mulai Bermain';
      overlayPrimaryBtn.dataset.mode = opts.mode || 'start';
    }
    overlay.hidden = false;
  }

  function hideOverlay() {
    if (overlay) { overlay.hidden = true; }
  }

  async function requestSession() {
    try {
      const res = await fetch(startUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-CSRF-TOKEN': csrf,
        },
        body: JSON.stringify({ difficulty: state.difficulty, level: state.level }),
      });
      const data = await res.json().catch(function () { return null; });
      if (!res.ok) {
        if (data?.highest_unlocked_level) {
          root.dataset.highestUnlocked = String(data.highest_unlocked_level);
          state.level = Number(data.highest_unlocked_level);
          updateHud();
        }
        setStatus(data?.message || 'Level belum siap dimulai.');
        return null;
      }
      return data?.session_token || null;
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
      '<div><strong class="small d-block">' + Number(record.score).toLocaleString('id-ID') +
      (record.is_high_score ? ' <span class="rr-exp-tag ms-1">Rekor</span>' : '') +
      '</strong><span class="small text-muted">' + diffLabel + ' · ' + outcomeLabel +
      '</span></div><span class="small text-muted">' + (record.played_at || 'Baru saja') + '</span>';
    historyList.prepend(row);
  }

  async function finishGame(outcome, extra) {
    if (state.finished) { return; }
    state.finished = true;
    state.running = false;
    state.paused = false;
    stopTimer();
    audio?.stopMusic?.();
    sfx(outcome === 'won' ? 'levelComplete' : (outcome === 'lost' ? 'lose' : 'click'));
    if (pauseBtn) { pauseBtn.disabled = true; }

    const finalScore = Math.max(0, Math.round(state.score));
    const stats = [
      { label: 'Skor', value: finalScore.toLocaleString('id-ID') },
      { label: hudExtraLabel?.textContent || 'Langkah', value: String(state.moves) },
      { label: 'Waktu', value: formatTime(state.seconds) },
      { label: 'Level', value: String(state.level) },
    ];

    const title = outcome === 'won' ? 'Hebat! Level Selesai' : (outcome === 'lost' ? 'Permainan Berakhir' : 'Sesi Selesai');
    const desc = (extra && extra.message) || (outcome === 'won'
      ? 'Kamu berhasil menyelesaikan tantangan ini dengan baik!'
      : 'Tidak apa-apa, coba lagi kapan pun kamu siap.');

    const maxLevel = Math.max(1, Number(root.dataset.maxLevel || 15));
    const canNext = outcome === 'won' && state.level < maxLevel;
    showOverlay({
      title,
      desc,
      icon: outcome === 'won' ? 'bi-trophy-fill' : 'bi-flag-fill',
      stats,
      btnHtml: canNext
        ? '<i class="bi bi-arrow-right-circle me-1"></i>Lanjut Level ' + (state.level + 1)
        : '<i class="bi bi-arrow-counterclockwise me-1"></i>Main Lagi',
      mode: canNext ? 'next' : 'start',
      saveMessage: 'Menyimpan skor...',
      saveOk: false,
    });

    if (!state.sessionToken) { return; }
    const token = state.sessionToken;
    state.sessionToken = null;

    try {
      const res = await fetch(saveUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-CSRF-TOKEN': csrf,
        },
        body: JSON.stringify({
          session_token: token,
          difficulty: state.difficulty,
          score: finalScore,
          outcome,
          duration_seconds: Math.max(1, state.seconds),
          moves: state.moves,
          level: state.level,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        if (overlaySaveStatus) {
          overlaySaveStatus.textContent = payload.message || 'Skor belum berhasil disimpan.';
          overlaySaveStatus.className = 'small mb-3 text-muted';
        }
        return;
      }
      if (payload.progress) {
        root.dataset.highestUnlocked = String(payload.progress.highest_unlocked_level || root.dataset.highestUnlocked || 1);
        root.dataset.highestCompleted = String(payload.progress.highest_completed_level || root.dataset.highestCompleted || 0);
        if (payload.record?.outcome === 'won') {
          levelCompletions[state.level] = levelCompletions[state.level] || {};
          levelCompletions[state.level].best_score = Math.max(Number(levelCompletions[state.level].best_score || 0), finalScore);
          levelCompletions[state.level].stars = Math.max(Number(levelCompletions[state.level].stars || 0), Number(payload.progress.stars || 0));
        }
        const summary = document.getElementById('level-progress-summary');
        const maxLevel = Number(root.dataset.maxLevel || 15);
        if (summary) { summary.textContent = 'Terbuka hingga Level ' + root.dataset.highestUnlocked + ' - Selesai ' + root.dataset.highestCompleted + '/' + maxLevel; }
      }
      if (payload.record) {
        bestMap[payload.record.difficulty] = Math.max(Number(bestMap[payload.record.difficulty] || 0), Number(payload.record.best_score || 0));
        updateHud();
        prependHistoryRow(payload.record);
        let msg = payload.record.is_high_score ? 'Rekor tertinggi baru tersimpan!' : 'Skor tersimpan ke riwayatmu.';
        if (payload.progress?.just_unlocked_level) {
          msg += ' Level ' + payload.progress.just_unlocked_level + ' terbuka!';
          sfx('levelUnlock');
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
        overlaySaveStatus.textContent = 'Tidak dapat terhubung ke server untuk menyimpan skor.';
        overlaySaveStatus.className = 'small mb-3 text-muted';
      }
    }
  }

  function cleanupCurrent() {
    if (typeof state.cleanupFn === 'function') {
      state.cleanupFn();
      state.cleanupFn = null;
    }
    state.pauseHandler = null;
    stopTimer();
    if (extraControlsEl) { extraControlsEl.innerHTML = ''; }
    if (boardEl) { boardEl.innerHTML = ''; }
  }

  function sfx(name) { audio?.sfx?.(name); }

  async function startGame(selectedLevel) {
    cleanupCurrent();
    state.score = 0;
    state.moves = 0;
    state.seconds = 0;
    const maxLevel = Math.max(1, Number(root.dataset.maxLevel || 15));
    const requested = Number(selectedLevel || state.level || root.dataset.initialLevel || 1);
    state.level = Math.max(1, Math.min(maxLevel, requested));
    root.dataset.initialLevel = String(state.level);
    state.finished = false;
    state.paused = false;
    state.running = true;
    updateHud();
    hideOverlay();
    updateOverlayStartLabel();
    const primary = document.getElementById('overlay-primary-btn');
    if (primary && primary.dataset.mode === 'start') { primary.innerHTML = '<i class="bi bi-play-fill me-1"></i>Mulai Level ' + state.level; }
    if (pauseBtn) {
      pauseBtn.disabled = false;
      pauseBtn.innerHTML = '<i class="bi bi-pause-fill me-1"></i>Jeda';
    }
    setStatus('Memuat Level ' + state.level + '...');

    const launcher = GAMES[slug];
    if (!launcher) {
      setStatus('Permainan tidak ditemukan.');
      return;
    }
    audio?.unlock?.();
    audio?.applyPreferences?.(audioPref);
    audio?.startMusic?.(audioTheme);
    sfx('start');
    state.cleanupFn = launcher() || null;
    startTimer();
    state.sessionToken = await requestSession();
    if (!state.sessionToken && saveUrl) {
      // keep playable locally, but warn softly
      setStatus('Mode latihan aktif. Koneksi skor belum tersimpan untuk sesi ini.');
    } else {
      setStatus('Level ' + state.level + ' dimulai. Fokus pelan-pelan, kamu bisa.');
    }
  }

  function togglePause() {
    if (!hasPause || !state.running || state.finished) { return; }
    state.paused = !state.paused;
    if (typeof state.pauseHandler === 'function') {
      state.pauseHandler(state.paused);
    }
    if (state.paused) {
      audio?.stopMusic?.();
      sfx('click');
      if (pauseBtn) { pauseBtn.innerHTML = '<i class="bi bi-play-fill me-1"></i>Lanjut'; }
      showOverlay({
        title: 'Permainan Dijeda',
        desc: 'Ambil napas sebentar. Tekan Lanjutkan kapan pun kamu siap.',
        icon: 'bi-pause-circle',
        btnHtml: '<i class="bi bi-play-fill me-1"></i>Lanjutkan',
        mode: 'resume',
      });
    } else {
      sfx('click');
      audio?.startMusic?.(audioTheme);
      if (pauseBtn) { pauseBtn.innerHTML = '<i class="bi bi-pause-fill me-1"></i>Jeda'; }
      hideOverlay();
    }
  }

  diffButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.difficulty = btn.dataset.difficulty;
      diffButtons.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
      sfx('click');
      updateHud();
      if (state.running || state.finished) {
        startGame(state.level);
      }
    });
  });

  const levelsBtn = document.getElementById('game-levels-btn');
  const levelMap = document.getElementById('game-level-map');
  const levelGrid = document.getElementById('game-level-grid');
  const levelMapClose = document.getElementById('game-level-map-close');

  function renderLevelMap() {
    if (!levelGrid) { return; }
    const maxLevel = Number(root.dataset.maxLevel || 15);
    const highestUnlocked = Math.max(1, Number(root.dataset.highestUnlocked || 1));
    const highestCompleted = Math.max(0, Number(root.dataset.highestCompleted || 0));
    levelGrid.innerHTML = '';
    for (let level = 1; level <= maxLevel; level++) {
      const button = document.createElement('button');
      button.type = 'button';
      const done = level <= highestCompleted || Boolean(levelCompletions[level]);
      const locked = level > highestUnlocked;
      button.className = 'rr-level-tile' + (level === state.level ? ' is-current' : '') + (locked ? ' is-locked' : '') + (done ? ' is-done' : '');
      button.disabled = locked;
      button.innerHTML = locked
        ? '<i class="bi bi-lock-fill"></i><span style="font-size:.66rem">' + level + '</span>'
        : (done ? '<i class="bi bi-star-fill"></i><span style="font-size:.66rem">' + level + '</span>' : '<span>' + level + '</span>');
      if (!locked) {
        button.addEventListener('click', function () {
          state.level = level;
          updateHud();
          if (levelMap) { levelMap.hidden = true; }
          sfx('click');
          startGame(level);
        });
      }
      levelGrid.appendChild(button);
    }
  }

  levelsBtn?.addEventListener('click', function () {
    renderLevelMap();
    if (levelMap) { levelMap.hidden = false; }
    sfx('click');
  });
  levelMapClose?.addEventListener('click', function () {
    if (levelMap) { levelMap.hidden = true; }
    sfx('click');
  });

  startBtn?.addEventListener('click', function () { sfx('click'); startGame(state.level); });
  restartBtn?.addEventListener('click', function () { sfx('click'); startGame(state.level); });
  pauseBtn?.addEventListener('click', togglePause);
  overlayPrimaryBtn?.addEventListener('click', function () {
    if (overlayPrimaryBtn.dataset.mode === 'resume') {
      togglePause();
    } else if (overlayPrimaryBtn.dataset.mode === 'next') {
      const maxLevel = Math.max(1, Number(root.dataset.maxLevel || 15));
      startGame(Math.min(maxLevel, state.level + 1));
    } else {
      startGame(state.level);
    }
  });

  function addControlButton(label, icon, onClick) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-soft btn-sm';
    btn.innerHTML = (icon ? '<i class="bi ' + icon + ' me-1"></i>' : '') + label;
    btn.addEventListener('click', function (e) { sfx('click'); onClick(e); });
    extraControlsEl?.appendChild(btn);
    return btn;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* =========================================================================
     1. BLOCK PUZZLE (8×8, Drag & Drop + Tap, Line Clear & Combo)
     ========================================================================= */
  function initBlockPuzzle() {
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Garis'; }
    const N = 8;
    const targetLines = levelScale(6, 10, 14);
    const COLORS = ['#4e6b52', '#82977a', '#b58b6b', '#5e9c9a', '#9a8fb5', '#d9a53a'];
    const SHAPES_EASY = [
      [[0, 0]],
      [[0, 0], [0, 1]],
      [[0, 0], [1, 0]],
      [[0, 0], [0, 1], [0, 2]],
      [[0, 0], [1, 0], [2, 0]],
      [[0, 0], [0, 1], [1, 0], [1, 1]],
    ];
    const SHAPES_MED = SHAPES_EASY.concat([
      [[0, 0], [0, 1], [0, 2], [0, 3]],
      [[0, 0], [1, 0], [2, 0], [3, 0]],
      [[0, 0], [1, 0], [1, 1]],
      [[0, 0], [0, 1], [1, 0]],
      [[0, 0], [0, 1], [0, 2], [1, 1]],
    ]);
    const SHAPES_HARD = SHAPES_MED.concat([
      [[0, 0], [1, 0], [2, 0], [2, 1]],
      [[0, 0], [0, 1], [1, 1], [1, 2]],
      [[0, 1], [1, 0], [1, 1], [1, 2]],
      [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]],
      [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]],
    ]);

    const pool = state.difficulty === 'sulit' ? SHAPES_HARD : (state.difficulty === 'sedang' ? SHAPES_MED : SHAPES_EASY);
    const grid = Array.from({ length: N }, function () { return Array(N).fill(null); });
    let tray = [];
    let selectedIdx = null;
    let draggingIdx = null;
    let linesCleared = 0;

    const gridEl = document.createElement('div');
    gridEl.className = 'bp-grid';
    const trayEl = document.createElement('div');
    trayEl.className = 'bp-tray';
    boardEl.appendChild(gridEl);
    boardEl.appendChild(trayEl);

    function randomPiece() {
      const shape = pool[Math.floor(Math.random() * pool.length)];
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      return { cells: shape, color, used: false };
    }

    function refillTray() {
      tray = [randomPiece(), randomPiece(), randomPiece()];
      selectedIdx = 0;
    }

    function canPlace(piece, r0, c0) {
      if (!piece || piece.used) { return false; }
      return piece.cells.every(function ([dr, dc]) {
        const r = r0 + dr;
        const c = c0 + dc;
        return r >= 0 && r < N && c >= 0 && c < N && !grid[r][c];
      });
    }

    function anyMoveAvailable() {
      return tray.some(function (piece) {
        if (piece.used) { return false; }
        for (let r = 0; r < N; r++) {
          for (let c = 0; c < N; c++) {
            if (canPlace(piece, r, c)) { return true; }
          }
        }
        return false;
      });
    }

    function clearPreview() {
      gridEl.querySelectorAll('.is-preview, .is-invalid').forEach(function (el) {
        el.classList.remove('is-preview', 'is-invalid');
      });
    }

    function showPreview(pieceIdx, r0, c0) {
      clearPreview();
      if (pieceIdx === null || !tray[pieceIdx] || tray[pieceIdx].used) { return; }
      const piece = tray[pieceIdx];
      const ok = canPlace(piece, r0, c0);
      piece.cells.forEach(function ([dr, dc]) {
        const r = r0 + dr;
        const c = c0 + dc;
        if (r >= 0 && r < N && c >= 0 && c < N) {
          const cell = gridEl.children[r * N + c];
          if (cell) { cell.classList.add(ok ? 'is-preview' : 'is-invalid'); }
        }
      });
    }

    function placePiece(pieceIdx, r0, c0) {
      const piece = tray[pieceIdx];
      if (!canPlace(piece, r0, c0)) { return false; }
      piece.cells.forEach(function ([dr, dc]) {
        grid[r0 + dr][c0 + dc] = piece.color;
      });
      piece.used = true;
      state.score += piece.cells.length * 10;

      const fullRows = [];
      const fullCols = [];
      for (let r = 0; r < N; r++) {
        if (grid[r].every(Boolean)) { fullRows.push(r); }
      }
      for (let c = 0; c < N; c++) {
        let full = true;
        for (let r = 0; r < N; r++) { if (!grid[r][c]) { full = false; break; } }
        if (full) { fullCols.push(c); }
      }
      fullRows.forEach(function (r) { for (let c = 0; c < N; c++) { grid[r][c] = null; } });
      fullCols.forEach(function (c) { for (let r = 0; r < N; r++) { grid[r][c] = null; } });

      const cleared = fullRows.length + fullCols.length;
      if (cleared > 0) {
        state.moves += cleared;
        state.score += cleared * 100 + (cleared > 1 ? cleared * 50 : 0);
        setStatus('Bagus! ' + cleared + ' garis berhasil dibersihkan.');
      } else {
        setStatus('Pilih balok lalu letakkan di papan.');
      }

      if (tray.every(function (p) { return p.used; })) {
        refillTray();
      } else {
        const nextIdx = tray.findIndex(function (p) { return !p.used; });
        selectedIdx = nextIdx >= 0 ? nextIdx : null;
      }

      updateHud();
      render();

      if (!anyMoveAvailable()) {
        finishGame('lost', { message: 'Tidak ada bentuk balok tersisa yang muat di papan.' });
      }
      return true;
    }

    function cellCoordsFromPoint(x, y) {
      const rect = gridEl.getBoundingClientRect();
      if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) { return null; }
      const c = Math.floor(((x - rect.left) / rect.width) * N);
      const r = Math.floor(((y - rect.top) / rect.height) * N);
      return { r: Math.max(0, Math.min(N - 1, r)), c: Math.max(0, Math.min(N - 1, c)) };
    }

    function render() {
      gridEl.innerHTML = '';
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          const cell = document.createElement('div');
          cell.className = 'bp-cell' + (grid[r][c] ? ' is-filled' : '');
          if (grid[r][c]) { cell.style.backgroundColor = grid[r][c]; }
          cell.addEventListener('pointerenter', function () {
            if (selectedIdx !== null) { showPreview(selectedIdx, r, c); }
          });
          cell.addEventListener('click', function () {
            if (selectedIdx !== null) { placePiece(selectedIdx, r, c); }
          });
          gridEl.appendChild(cell);
        }
      }
      gridEl.onpointerleave = clearPreview;

      trayEl.innerHTML = '';
      tray.forEach(function (piece, idx) {
        const slot = document.createElement('div');
        slot.className = 'bp-piece-slot' + (piece.used ? ' is-used' : '') + (selectedIdx === idx && !piece.used ? ' is-selected' : '');
        const maxR = Math.max.apply(null, piece.cells.map(function (p) { return p[0]; })) + 1;
        const maxC = Math.max.apply(null, piece.cells.map(function (p) { return p[1]; })) + 1;
        const mini = document.createElement('div');
        mini.className = 'bp-mini-grid';
        mini.style.gridTemplateColumns = 'repeat(' + maxC + ', 14px)';
        for (let r = 0; r < maxR; r++) {
          for (let c = 0; c < maxC; c++) {
            const b = document.createElement('div');
            b.className = 'bp-mini-block';
            const active = piece.cells.some(function ([dr, dc]) { return dr === r && dc === c; });
            b.style.backgroundColor = active ? piece.color : 'transparent';
            mini.appendChild(b);
          }
        }
        slot.appendChild(mini);
        slot.addEventListener('click', function () {
          if (piece.used) { return; }
          selectedIdx = idx;
          render();
        });
        slot.addEventListener('pointerdown', function (e) {
          if (piece.used) { return; }
          draggingIdx = idx;
          selectedIdx = idx;
          try { slot.setPointerCapture(e.pointerId); } catch (_) {}
        });
        slot.addEventListener('pointermove', function (e) {
          if (draggingIdx !== idx) { return; }
          const pos = cellCoordsFromPoint(e.clientX, e.clientY);
          if (pos) { showPreview(idx, pos.r, pos.c); } else { clearPreview(); }
        });
        slot.addEventListener('pointerup', function (e) {
          if (draggingIdx !== idx) { return; }
          const pos = cellCoordsFromPoint(e.clientX, e.clientY);
          draggingIdx = null;
          clearPreview();
          if (pos) { placePiece(idx, pos.r, pos.c); }
        });
        trayEl.appendChild(slot);
      });
    }

    refillTray();
    render();
    setStatus('Seret balok ke papan, atau ketuk balok lalu ketuk kotak tujuan.');
    return null;
  }

  /* =========================================================================
     2. NUMBER MERGE (2048 style)
     ========================================================================= */
  function initNumberMerge() {
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Geser'; }
    const N = state.difficulty === 'sulit' ? 5 : 4;
    const TARGET = state.difficulty === 'sulit' ? Math.min(8192, 2048 * Math.pow(2, Math.floor((state.level - 1) / 5))) : (state.difficulty === 'mudah' ? Math.min(2048, 256 * Math.pow(2, Math.floor((state.level - 1) / 4))) : Math.min(4096, 1024 * Math.pow(2, Math.floor((state.level - 1) / 4))));
    let achievedTarget = false;
    const grid = Array.from({ length: N }, function () { return Array(N).fill(0); });

    const TILE_STYLE = {
      0: ['#e3ddd0', '#7c8279'],
      2: ['#f7f4ec', '#344638'],
      4: ['#ebe4d1', '#344638'],
      8: ['#d6e2d0', '#27362b'],
      16: ['#b8ceb0', '#233026'],
      32: ['#82977a', '#fff'],
      64: ['#5e785b', '#fff'],
      128: ['#d9b76c', '#27362b'],
      256: ['#c99e46', '#fff'],
      512: ['#b37c47', '#fff'],
      1024: ['#8a5743', '#fff'],
      2048: ['#344638', '#f7f4ec'],
      4096: ['#223025', '#f7f4ec'],
    };

    const gridEl = document.createElement('div');
    gridEl.className = 'nm-grid';
    gridEl.style.gridTemplateColumns = 'repeat(' + N + ', 1fr)';
    boardEl.appendChild(gridEl);

    const dpad = document.createElement('div');
    dpad.className = 'nm-dpad';
    dpad.innerHTML =
      '<span></span><button type="button" data-dir="up" aria-label="Geser atas"><i class="bi bi-arrow-up"></i></button><span></span>' +
      '<button type="button" data-dir="left" aria-label="Geser kiri"><i class="bi bi-arrow-left"></i></button>' +
      '<button type="button" data-dir="down" aria-label="Geser bawah"><i class="bi bi-arrow-down"></i></button>' +
      '<button type="button" data-dir="right" aria-label="Geser kanan"><i class="bi bi-arrow-right"></i></button>';
    boardEl.appendChild(dpad);

    addControlButton('Selesai & Simpan', 'bi-check2', function () {
      finishGame(achievedTarget ? 'won' : 'completed', { message: 'Skor Number Merge kamu berhasil direkam.' });
    });

    function spawn() {
      const empties = [];
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) { if (grid[r][c] === 0) { empties.push([r, c]); } }
      }
      if (!empties.length) { return; }
      const [r, c] = empties[Math.floor(Math.random() * empties.length)];
      grid[r][c] = Math.random() < 0.9 ? 2 : 4;
    }

    function slideRow(row) {
      const filtered = row.filter(Boolean);
      const out = [];
      let gain = 0;
      for (let i = 0; i < filtered.length; i++) {
        if (filtered[i] === filtered[i + 1]) {
          const v = filtered[i] * 2;
          out.push(v);
          gain += v;
          if (v >= TARGET) { achievedTarget = true; }
          i++;
        } else {
          out.push(filtered[i]);
        }
      }
      while (out.length < N) { out.push(0); }
      return { out, gain };
    }

    function canMove() {
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          if (grid[r][c] === 0) { return true; }
          if (c + 1 < N && grid[r][c] === grid[r][c + 1]) { return true; }
          if (r + 1 < N && grid[r][c] === grid[r + 1][c]) { return true; }
        }
      }
      return false;
    }

    function move(dir) {
      if (!state.running || state.finished) { return; }
      let changed = false;
      let totalGain = 0;

      for (let i = 0; i < N; i++) {
        let line = [];
        for (let j = 0; j < N; j++) {
          if (dir === 'left') { line.push(grid[i][j]); }
          else if (dir === 'right') { line.push(grid[i][N - 1 - j]); }
          else if (dir === 'up') { line.push(grid[j][i]); }
          else if (dir === 'down') { line.push(grid[N - 1 - j][i]); }
        }
        const { out, gain } = slideRow(line);
        totalGain += gain;
        for (let j = 0; j < N; j++) {
          const val = out[j];
          if (dir === 'left') { if (grid[i][j] !== val) { changed = true; } grid[i][j] = val; }
          else if (dir === 'right') { if (grid[i][N - 1 - j] !== val) { changed = true; } grid[i][N - 1 - j] = val; }
          else if (dir === 'up') { if (grid[j][i] !== val) { changed = true; } grid[j][i] = val; }
          else if (dir === 'down') { if (grid[N - 1 - j][i] !== val) { changed = true; } grid[N - 1 - j][i] = val; }
        }
      }

      if (!changed) { return; }
      state.moves++;
      state.score += totalGain;
      spawn();
      updateHud();
      render();

      if (achievedTarget) {
        setStatus('Target ' + TARGET + ' tercapai! Lanjutkan atau tekan Selesai & Simpan.');
      }
      if (!canMove()) {
        finishGame(achievedTarget ? 'won' : 'lost', { message: 'Tidak ada langkah penggabungan tersisa.' });
      }
    }

    function render() {
      gridEl.innerHTML = '';
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          const v = grid[r][c];
          const [bg, fg] = TILE_STYLE[v] || ['#223025', '#fff'];
          const cell = document.createElement('div');
          cell.className = 'nm-cell';
          cell.style.backgroundColor = bg;
          cell.style.color = fg;
          cell.textContent = v ? String(v) : '';
          gridEl.appendChild(cell);
        }
      }
    }

    const onKey = function (e) {
      const map = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
      if (map[e.key]) {
        e.preventDefault();
        move(map[e.key]);
      }
    };
    window.addEventListener('keydown', onKey);

    let sx = 0, sy = 0;
    gridEl.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; });
    gridEl.addEventListener('pointerup', function (e) {
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) { return; }
      move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    });
    dpad.querySelectorAll('button[data-dir]').forEach(function (btn) {
      btn.addEventListener('click', function () { move(btn.dataset.dir); });
    });

    spawn();
    spawn();
    render();
    setStatus('Target: capai ubin <strong>' + TARGET + '</strong> dengan menggeser papan.');

    return function () { window.removeEventListener('keydown', onKey); };
  }

  /* =========================================================================
     3. SUDOKU (9×9, Generator valid acak, 3 kesulitan, Hint & Error indicator)
     ========================================================================= */
  function initSudoku() {
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Salah'; }
    const blanks = state.difficulty === 'sulit' ? 50 : (state.difficulty === 'sedang' ? 42 : 34);
    let hintsLeft = state.difficulty === 'sulit' ? 3 : 5;

    // Generator Sudoku valid via permutasi baris/kolom dalam band & simbol
    const base = Array.from({ length: 9 }, function (_, r) {
      return Array.from({ length: 9 }, function (_, c) {
        return ((r * 3 + Math.floor(r / 3) + c) % 9) + 1;
      });
    });
    const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const rowGroups = shuffle([0, 1, 2]).flatMap(function (g) { return shuffle([0, 1, 2]).map(function (i) { return g * 3 + i; }); });
    const colGroups = shuffle([0, 1, 2]).flatMap(function (g) { return shuffle([0, 1, 2]).map(function (i) { return g * 3 + i; }); });
    const solution = rowGroups.map(function (r) {
      return colGroups.map(function (c) { return nums[base[r][c] - 1]; });
    });

    const puzzle = solution.map(function (r) { return r.slice(); });
    const given = Array.from({ length: 9 }, function () { return Array(9).fill(true); });
    const indices = shuffle(Array.from({ length: 81 }, function (_, i) { return i; })).slice(0, blanks);
    indices.forEach(function (idx) {
      const r = Math.floor(idx / 9);
      const c = idx % 9;
      puzzle[r][c] = 0;
      given[r][c] = false;
    });

    let selected = null;
    const gridEl = document.createElement('div');
    gridEl.className = 'sdk-grid';
    const padEl = document.createElement('div');
    padEl.className = 'sdk-keypad';
    boardEl.appendChild(gridEl);
    boardEl.appendChild(padEl);

    const hintBtn = addControlButton('Petunjuk (' + hintsLeft + ')', 'bi-lightbulb', function () {
      if (hintsLeft <= 0 || state.finished || state.paused) { return; }
      const empties = [];
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (puzzle[r][c] !== solution[r][c]) { empties.push([r, c]); }
        }
      }
      if (!empties.length) { return; }
      const target = selected && puzzle[selected[0]][selected[1]] !== solution[selected[0]][selected[1]]
        ? selected
        : empties[Math.floor(Math.random() * empties.length)];
      puzzle[target[0]][target[1]] = solution[target[0]][target[1]];
      hintsLeft--;
      hintBtn.innerHTML = '<i class="bi bi-lightbulb me-1"></i>Petunjuk (' + hintsLeft + ')';
      selected = target;
      render();
      checkWin();
    });

    function hasConflict(r, c, val) {
      if (!val) { return false; }
      for (let i = 0; i < 9; i++) {
        if (i !== c && puzzle[r][i] === val) { return true; }
        if (i !== r && puzzle[i][c] === val) { return true; }
      }
      const br = Math.floor(r / 3) * 3;
      const bc = Math.floor(c / 3) * 3;
      for (let dr = 0; dr < 3; dr++) {
        for (let dc = 0; dc < 3; dc++) {
          if ((br + dr !== r || bc + dc !== c) && puzzle[br + dr][bc + dc] === val) { return true; }
        }
      }
      return false;
    }

    function setValue(val) {
      if (!selected || state.finished || state.paused) { return; }
      const [r, c] = selected;
      if (given[r][c]) { return; }
      puzzle[r][c] = val;
      if (val !== 0) {
        if (val !== solution[r][c]) {
          state.moves++;
          setStatus('<span class="text-danger fw-semibold">Angka ' + val + ' kurang tepat pada kotak ini.</span>');
        } else {
          state.score += 20;
          setStatus('Tepat! Lanjutkan mengisi kotak berikutnya.');
        }
      }
      updateHud();
      render();
      checkWin();
    }

    function checkWin() {
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (puzzle[r][c] !== solution[r][c]) { return; }
        }
      }
      const timeBonus = Math.max(0, 600 - state.seconds);
      state.score += timeBonus + 300;
      finishGame('won', { message: 'Selamat! Papan Sudoku 9×9 selesai sempurna.' });
    }

    function render() {
      gridEl.innerHTML = '';
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          const val = puzzle[r][c];
          const cell = document.createElement('button');
          cell.type = 'button';
          cell.className = 'sdk-cell' +
            (c === 2 || c === 5 ? ' b-right' : '') +
            (r === 2 || r === 5 ? ' b-bottom' : '') +
            (given[r][c] ? ' is-given' : '') +
            (selected && selected[0] === r && selected[1] === c ? ' is-selected' : '') +
            (val && !given[r][c] && (hasConflict(r, c, val) || val !== solution[r][c]) ? ' is-error' : '');
          cell.textContent = val ? String(val) : '';
          cell.addEventListener('click', function () {
            selected = [r, c];
            render();
          });
          gridEl.appendChild(cell);
        }
      }
    }

    for (let n = 1; n <= 9; n++) {
      const k = document.createElement('button');
      k.type = 'button';
      k.className = 'sdk-key';
      k.textContent = String(n);
      k.addEventListener('click', function () { setValue(n); });
      padEl.appendChild(k);
    }
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'sdk-key';
    del.innerHTML = '<i class="bi bi-backspace"></i>';
    del.setAttribute('aria-label', 'Hapus angka');
    del.addEventListener('click', function () { setValue(0); });
    padEl.appendChild(del);

    const onKey = function (e) {
      if (state.paused || state.finished) { return; }
      if (/^[1-9]$/.test(e.key)) { setValue(Number(e.key)); }
      else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') { setValue(0); }
    };
    window.addEventListener('keydown', onKey);

    render();
    setStatus('Pilih kotak kosong lalu isi angka 1–9.');
    return function () { window.removeEventListener('keydown', onKey); };
  }

  /* =========================================================================
     4. MINESWEEPER (First-click safe, Flag mode, Flood fill)
     ========================================================================= */
  function initMinesweeper() {
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Bendera'; }
    const cfg = state.difficulty === 'sulit' ? { n: 12, m: 24 } : (state.difficulty === 'sedang' ? { n: 10, m: 16 } : { n: 8, m: 10 });
    const N = cfg.n;
    const MINES = cfg.m;
    let firstClick = true;
    let flagMode = false;
    let flags = 0;

    const mines = Array.from({ length: N }, function () { return Array(N).fill(false); });
    const open = Array.from({ length: N }, function () { return Array(N).fill(false); });
    const flagged = Array.from({ length: N }, function () { return Array(N).fill(false); });
    const counts = Array.from({ length: N }, function () { return Array(N).fill(0); });

    const gridEl = document.createElement('div');
    gridEl.className = 'ms-grid';
    gridEl.style.gridTemplateColumns = 'repeat(' + N + ', 1fr)';
    boardEl.appendChild(gridEl);

    const flagBtn = addControlButton('Mode: Buka', 'bi-flag', function () {
      flagMode = !flagMode;
      flagBtn.innerHTML = flagMode ? '<i class="bi bi-flag-fill me-1"></i>Mode: Bendera' : '<i class="bi bi-flag me-1"></i>Mode: Buka';
      flagBtn.classList.toggle('btn-primary', flagMode);
      flagBtn.classList.toggle('btn-soft', !flagMode);
    });

    function placeMines(safeR, safeC) {
      let placed = 0;
      while (placed < MINES) {
        const r = Math.floor(Math.random() * N);
        const c = Math.floor(Math.random() * N);
        if (mines[r][c] || (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1)) { continue; }
        mines[r][c] = true;
        placed++;
      }
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          let cnt = 0;
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr, nc = c + dc;
              if (nr >= 0 && nr < N && nc >= 0 && nc < N && mines[nr][nc]) { cnt++; }
            }
          }
          counts[r][c] = cnt;
        }
      }
    }

    function reveal(r, c) {
      if (r < 0 || r >= N || c < 0 || c >= N || open[r][c] || flagged[r][c]) { return; }
      open[r][c] = true;
      state.score += 10;
      if (counts[r][c] === 0 && !mines[r][c]) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) { reveal(r + dr, c + dc); }
        }
      }
    }

    function checkWin() {
      let opened = 0;
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) { if (open[r][c]) { opened++; } }
      }
      if (opened === N * N - MINES) {
        state.score += Math.max(0, 500 - state.seconds * 2);
        finishGame('won', { message: 'Semua kotak aman berhasil dibuka tanpa menyentuh ranjau!' });
      }
    }

    const NUM_COLORS = ['', '#2c5d8f', '#3d7042', '#b04338', '#4b3f7a', '#8c3d2a', '#2f7a78', '#333', '#666'];

    function render(showAll) {
      gridEl.innerHTML = '';
      state.moves = flags;
      updateHud();
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'ms-cell';
          if (open[r][c] || (showAll && mines[r][c])) {
            btn.classList.add('is-open');
            if (mines[r][c]) {
              btn.classList.add('is-mine');
              btn.innerHTML = '<i class="bi bi-asterisk"></i>';
            } else if (counts[r][c] > 0) {
              btn.textContent = String(counts[r][c]);
              btn.style.color = NUM_COLORS[counts[r][c]] || '#344638';
            }
          } else if (flagged[r][c]) {
            btn.classList.add('is-flagged');
            btn.innerHTML = '<i class="bi bi-flag-fill"></i>';
          }

          btn.addEventListener('click', function () {
            if (state.finished || state.paused || open[r][c]) { return; }
            if (flagMode) {
              flagged[r][c] = !flagged[r][c];
              flags += flagged[r][c] ? 1 : -1;
              render(false);
              return;
            }
            if (flagged[r][c]) { return; }
            if (firstClick) {
              firstClick = false;
              placeMines(r, c);
            }
            if (mines[r][c]) {
              render(true);
              finishGame('lost', { message: 'Ups, kamu menyentuh ranjau!' });
              return;
            }
            reveal(r, c);
            render(false);
            checkWin();
          });

          btn.addEventListener('contextmenu', function (e) {
            e.preventDefault();
            if (state.finished || state.paused || open[r][c]) { return; }
            flagged[r][c] = !flagged[r][c];
            flags += flagged[r][c] ? 1 : -1;
            render(false);
          });

          gridEl.appendChild(btn);
        }
      }
    }

    render(false);
    setStatus('Total ranjau: <strong>' + MINES + '</strong>. Langkah pertama dijamin aman.');
    return null;
  }

  /* =========================================================================
     5. MEMORY CARDS (Flip pairs, Bootstrap Icons, Efficiency score)
     ========================================================================= */
  function initMemoryCards() {
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Langkah'; }
    const basePairs = state.difficulty === 'sulit' ? 10 : (state.difficulty === 'sedang' ? 8 : 6);
    const pairs = Math.min(12, basePairs + Math.floor((state.level - 1) / 4));
    const cols = pairs <= 6 ? 4 : 4;
    const ICONS = [
      'bi-sun', 'bi-moon-stars', 'bi-flower1', 'bi-tree', 'bi-cloud-rain', 'bi-cup-hot',
      'bi-music-note-beamed', 'bi-book', 'bi-heart', 'bi-compass', 'bi-feather', 'bi-star',
    ];
    const deck = shuffle(ICONS.slice(0, pairs).flatMap(function (icon, id) {
      return [{ id, icon, matched: false, flipped: false }, { id, icon, matched: false, flipped: false }];
    }));

    let openIdx = [];
    let matchedCount = 0;
    let locked = false;

    const gridEl = document.createElement('div');
    gridEl.className = 'mem-grid';
    gridEl.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
    boardEl.appendChild(gridEl);

    function render() {
      gridEl.innerHTML = '';
      deck.forEach(function (card, idx) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mem-card' + (card.flipped ? ' is-flipped' : '') + (card.matched ? ' is-matched' : '');
        btn.innerHTML = (card.flipped || card.matched)
          ? '<i class="bi ' + card.icon + '" aria-hidden="true"></i>'
          : '<i class="bi bi-leaf mem-back-mark" aria-hidden="true"></i>';
        btn.addEventListener('click', function () {
          if (locked || state.paused || state.finished || card.flipped || card.matched) { return; }
          card.flipped = true;
          openIdx.push(idx);
          render();

          if (openIdx.length === 2) {
            state.moves++;
            const [a, b] = openIdx;
            if (deck[a].id === deck[b].id) {
              deck[a].matched = deck[b].matched = true;
              matchedCount++;
              state.score += 120;
              openIdx = [];
              updateHud();
              render();
              setStatus('Cocok! ' + matchedCount + ' dari ' + pairs + ' pasangan ditemukan.');
              if (matchedCount === pairs) {
                const effBonus = Math.max(0, (pairs * 3 - state.moves) * 30);
                state.score += effBonus;
                finishGame('won', { message: 'Semua ' + pairs + ' pasangan berhasil kamu temukan!' });
              }
            } else {
              locked = true;
              window.setTimeout(function () {
                deck[a].flipped = deck[b].flipped = false;
                openIdx = [];
                locked = false;
                render();
              }, 650);
              updateHud();
            }
          }
        });
        gridEl.appendChild(btn);
      });
    }

    render();
    setStatus('Temukan ' + pairs + ' pasangan ikon yang sama.');
    return null;
  }

  /* =========================================================================
     6. FLOW CONNECT (Verified solvable color pair paths, SVG lines)
     ========================================================================= */
  function initFlowConnect() {
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Terhubung'; }
    const LEVELS = {
      mudah: [
        { n: 5, pairs: [['#c0645a', [0, 0], [4, 1]], ['#5e9c9a', [0, 2], [3, 2]], ['#d9a53a', [0, 4], [4, 3]], ['#4f8558', [1, 1], [3, 1]]] },
        { n: 5, pairs: [['#c0645a', [0, 0], [2, 2]], ['#4f8558', [0, 4], [4, 4]], ['#6f8faf', [1, 0], [4, 0]], ['#d9a53a', [1, 3], [3, 1]]] },
      ],
      sedang: [
        { n: 6, pairs: [['#c0645a', [0, 0], [5, 0]], ['#4f8558', [0, 1], [4, 4]], ['#d9a53a', [0, 5], [5, 3]], ['#6f8faf', [1, 2], [3, 5]], ['#9a8fb5', [2, 1], [5, 5]]] },
        { n: 6, pairs: [['#c0645a', [0, 0], [3, 3]], ['#5e9c9a', [0, 5], [5, 4]], ['#d9a53a', [1, 1], [5, 1]], ['#4f8558', [2, 4], [4, 2]], ['#9a8fb5', [0, 2], [2, 0]]] },
      ],
      sulit: [
        { n: 7, pairs: [['#c0645a', [0, 0], [6, 0]], ['#4f8558', [0, 1], [5, 5]], ['#d9a53a', [0, 6], [6, 3]], ['#6f8faf', [1, 2], [4, 6]], ['#9a8fb5', [2, 1], [6, 6]], ['#5e9c9a', [1, 4], [3, 3]]] },
      ],
    };
    const levelList = LEVELS[state.difficulty] || LEVELS.mudah;
    const lv = levelList[Math.floor(Math.random() * levelList.length)];
    const N = lv.n;

    const endpoints = {};
    const paths = {};
    lv.pairs.forEach(function ([color, a, b], idx) {
      endpoints[a[0] + ',' + a[1]] = idx;
      endpoints[b[0] + ',' + b[1]] = idx;
      paths[idx] = [];
    });

    let activeColorIdx = null;
    let drawing = false;

    const wrap = document.createElement('div');
    wrap.className = 'fc-wrap';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'fc-svg');
    svg.setAttribute('viewBox', '0 0 ' + (N * 100) + ' ' + (N * 100));
    const gridEl = document.createElement('div');
    gridEl.className = 'fc-grid';
    gridEl.style.gridTemplateColumns = 'repeat(' + N + ', 1fr)';
    wrap.appendChild(gridEl);
    wrap.appendChild(svg);
    boardEl.appendChild(wrap);

    addControlButton('Reset Jalur', 'bi-eraser', function () {
      Object.keys(paths).forEach(function (k) { paths[k] = []; });
      activeColorIdx = null;
      render();
    });

    function occupant(r, c) {
      const key = r + ',' + c;
      if (key in endpoints) { return endpoints[key]; }
      for (const idx of Object.keys(paths)) {
        if (paths[idx].some(function ([pr, pc]) { return pr === r && pc === c; })) { return Number(idx); }
      }
      return null;
    }

    function isConnected(idx) {
      const p = paths[idx];
      if (p.length < 2) { return false; }
      const [, a, b] = lv.pairs[idx];
      const first = p[0], last = p[p.length - 1];
      return (first[0] === a[0] && first[1] === a[1] && last[0] === b[0] && last[1] === b[1])
        || (first[0] === b[0] && first[1] === b[1] && last[0] === a[0] && last[1] === a[1]);
    }

    function stepTo(r, c) {
      if (activeColorIdx === null) { return; }
      const path = paths[activeColorIdx];
      if (!path.length) { return; }
      const last = path[path.length - 1];
      if (last[0] === r && last[1] === c) { return; }
      if (Math.abs(last[0] - r) + Math.abs(last[1] - c) !== 1) { return; }

      const backIdx = path.findIndex(function ([pr, pc]) { return pr === r && pc === c; });
      if (backIdx >= 0) {
        paths[activeColorIdx] = path.slice(0, backIdx + 1);
        render();
        return;
      }

      const occ = occupant(r, c);
      if (occ !== null && occ !== activeColorIdx) { return; }
      path.push([r, c]);
      if (isConnected(activeColorIdx)) {
        activeColorIdx = null;
        drawing = false;
      }
      render();
      checkWin();
    }

    function checkWin() {
      let done = 0;
      lv.pairs.forEach(function (_, idx) { if (isConnected(idx)) { done++; } });
      state.moves = done;
      state.score = done * 150;
      updateHud();
      if (done === lv.pairs.length) {
        state.score += Math.max(0, 400 - state.seconds * 2);
        finishGame('won', { message: 'Semua pasangan warna terhubung tanpa bertabrakan!' });
      }
    }

    function cellFromEvent(e) {
      const rect = gridEl.getBoundingClientRect();
      const c = Math.floor(((e.clientX - rect.left) / rect.width) * N);
      const r = Math.floor(((e.clientY - rect.top) / rect.height) * N);
      if (r < 0 || r >= N || c < 0 || c >= N) { return null; }
      return [r, c];
    }

    function render() {
      gridEl.innerHTML = '';
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          const cell = document.createElement('div');
          cell.className = 'fc-cell';
          const ep = endpoints[r + ',' + c];
          if (ep !== undefined) {
            const dot = document.createElement('div');
            dot.className = 'fc-dot';
            dot.style.backgroundColor = lv.pairs[ep][0];
            cell.appendChild(dot);
          }
          gridEl.appendChild(cell);
        }
      }

      svg.innerHTML = '';
      lv.pairs.forEach(function ([color], idx) {
        const p = paths[idx];
        if (p.length < 2) { return; }
        const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
        poly.setAttribute('points', p.map(function ([r, c]) { return (c * 100 + 50) + ',' + (r * 100 + 50); }).join(' '));
        poly.setAttribute('fill', 'none');
        poly.setAttribute('stroke', color);
        poly.setAttribute('stroke-width', '28');
        poly.setAttribute('stroke-linecap', 'round');
        poly.setAttribute('stroke-linejoin', 'round');
        poly.setAttribute('opacity', '0.88');
        svg.appendChild(poly);
      });
    }

    wrap.addEventListener('pointerdown', function (e) {
      const pos = cellFromEvent(e);
      if (!pos) { return; }
      const [r, c] = pos;
      const ep = endpoints[r + ',' + c];
      if (ep !== undefined) {
        activeColorIdx = ep;
        paths[ep] = [[r, c]];
        drawing = true;
        render();
      } else {
        const occ = occupant(r, c);
        if (occ !== null) {
          activeColorIdx = occ;
          const idx = paths[occ].findIndex(function ([pr, pc]) { return pr === r && pc === c; });
          if (idx >= 0) { paths[occ] = paths[occ].slice(0, idx + 1); }
          drawing = true;
          render();
        }
      }
    });
    wrap.addEventListener('pointermove', function (e) {
      if (!drawing) { return; }
      const pos = cellFromEvent(e);
      if (pos) { stepTo(pos[0], pos[1]); }
    });
    window.addEventListener('pointerup', function () { drawing = false; });

    render();
    setStatus('Seret dari titik berwarna menuju pasangannya (' + lv.pairs.length + ' pasangan).');
    return null;
  }

  /* =========================================================================
     7. UNBLOCK PUZZLE (6×6 sliding blocks, verified levels, move counter)
     ========================================================================= */
  function initUnblockPuzzle() {
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Gerakan'; }
    const N = 6;
    const LEVELS = {
      mudah: [
        [
          { id: 't', r: 2, c: 0, len: 2, dir: 'h', target: true, color: '#344638' },
          { id: 'a', r: 0, c: 2, len: 3, dir: 'v', color: '#b58b6b' },
          { id: 'b', r: 2, c: 4, len: 3, dir: 'v', color: '#6f8faf' },
          { id: 'c', r: 4, c: 1, len: 2, dir: 'h', color: '#9a8fb5' },
        ],
      ],
      sedang: [
        [
          { id: 't', r: 2, c: 1, len: 2, dir: 'h', target: true, color: '#344638' },
          { id: 'a', r: 0, c: 0, len: 2, dir: 'h', color: '#9a8fb5' },
          { id: 'b', r: 1, c: 3, len: 3, dir: 'v', color: '#b58b6b' },
          { id: 'c', r: 0, c: 5, len: 3, dir: 'v', color: '#6f8faf' },
          { id: 'd', r: 4, c: 3, len: 2, dir: 'h', color: '#c0645a' },
          { id: 'e', r: 3, c: 0, len: 3, dir: 'v', color: '#5e9c9a' },
        ],
      ],
      sulit: [
        [
          { id: 't', r: 2, c: 0, len: 2, dir: 'h', target: true, color: '#344638' },
          { id: 'a', r: 0, c: 2, len: 3, dir: 'v', color: '#b58b6b' },
          { id: 'b', r: 0, c: 3, len: 2, dir: 'h', color: '#9a8fb5' },
          { id: 'c', r: 1, c: 4, len: 3, dir: 'v', color: '#6f8faf' },
          { id: 'd', r: 3, c: 1, len: 2, dir: 'h', color: '#c0645a' },
          { id: 'e', r: 4, c: 2, len: 2, dir: 'v', color: '#5e9c9a' },
          { id: 'f', r: 4, c: 4, len: 2, dir: 'h', color: '#8a6f52' },
        ],
      ],
    };

    const initial = LEVELS[state.difficulty] ? LEVELS[state.difficulty][0] : LEVELS.mudah[0];
    let blocks = initial.map(function (b) { return Object.assign({}, b); });

    const wrap = document.createElement('div');
    wrap.className = 'ub-board-wrap';
    wrap.innerHTML = '<div class="ub-exit-gate" aria-hidden="true"></div><div class="ub-inner"></div>';
    const inner = wrap.querySelector('.ub-inner');
    boardEl.appendChild(wrap);

    addControlButton('Reset Posisi', 'bi-arrow-counterclockwise', function () {
      blocks = initial.map(function (b) { return Object.assign({}, b); });
      state.moves = 0;
      updateHud();
      render();
    });

    function occupiedBy(skipId) {
      const set = new Set();
      blocks.forEach(function (b) {
        if (b.id === skipId) { return; }
        for (let i = 0; i < b.len; i++) {
          const r = b.dir === 'h' ? b.r : b.r + i;
          const c = b.dir === 'h' ? b.c + i : b.c;
          set.add(r + ',' + c);
        }
      });
      return set;
    }

    function canSlide(b, newR, newC) {
      if (newR < 0 || newC < 0) { return false; }
      if (b.dir === 'h' && newC + b.len > N) { return false; }
      if (b.dir === 'v' && newR + b.len > N) { return false; }
      const occ = occupiedBy(b.id);
      for (let i = 0; i < b.len; i++) {
        const r = b.dir === 'h' ? newR : newR + i;
        const c = b.dir === 'h' ? newC + i : newC;
        if (occ.has(r + ',' + c)) { return false; }
      }
      return true;
    }

    function moveBlock(b, delta) {
      const step = delta > 0 ? 1 : -1;
      const steps = Math.abs(delta);
      let moved = false;
      for (let s = 0; s < steps; s++) {
        const nr = b.dir === 'v' ? b.r + step : b.r;
        const nc = b.dir === 'h' ? b.c + step : b.c;
        if (canSlide(b, nr, nc)) {
          b.r = nr;
          b.c = nc;
          moved = true;
        } else {
          break;
        }
      }
      if (moved) {
        state.moves++;
        updateHud();
        render();
        const target = blocks.find(function (x) { return x.target; });
        if (target && target.c + target.len === N) {
          state.score = Math.max(200, 1200 - state.moves * 25 - state.seconds * 2);
          finishGame('won', { message: 'Jalan keluar terbuka! Balok utama berhasil meluncur keluar.' });
        }
      }
    }

    function render() {
      inner.innerHTML = '';
      const pct = 100 / N;
      blocks.forEach(function (b) {
        const el = document.createElement('div');
        el.className = 'ub-block' + (b.target ? ' is-target' : '');
        el.style.backgroundColor = b.color;
        el.style.left = (b.c * pct + 0.6) + '%';
        el.style.top = (b.r * pct + 0.6) + '%';
        el.style.width = ((b.dir === 'h' ? b.len : 1) * pct - 1.2) + '%';
        el.style.height = ((b.dir === 'v' ? b.len : 1) * pct - 1.2) + '%';
        el.innerHTML = b.target ? '<i class="bi bi-arrow-right-circle-fill fs-5"></i>' : '';

        let sx = 0, sy = 0;
        el.addEventListener('pointerdown', function (e) {
          sx = e.clientX;
          sy = e.clientY;
          try { el.setPointerCapture(e.pointerId); } catch (_) {}
        });
        el.addEventListener('pointerup', function (e) {
          const rect = inner.getBoundingClientRect();
          const cellSize = rect.width / N;
          const deltaPx = b.dir === 'h' ? (e.clientX - sx) : (e.clientY - sy);
          const steps = Math.round(deltaPx / cellSize);
          if (steps !== 0) {
            moveBlock(b, steps);
          } else {
            // Ketuk untuk geser 1 langkah maju/mundur jika satu arah terbuka
            if (canSlide(b, b.r + (b.dir === 'v' ? 1 : 0), b.c + (b.dir === 'h' ? 1 : 0))) {
              moveBlock(b, 1);
            } else {
              moveBlock(b, -1);
            }
          }
        });
        inner.appendChild(el);
      });
    }

    render();
    setStatus('Geser balok penghalang agar balok hijau mencapai gerbang kanan.');
    return null;
  }

  /* =========================================================================
     8. WORD SEARCH (Grid huruf, Horizontal/Vertikal/Diagonal, Tema)
     ========================================================================= */
  function initWordSearch() {
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Kata'; }
    const THEMES = {
      mudah: { label: 'Alam & Tenang', n: 8, words: ['TENANG', 'HUJAN', 'DAUN', 'SENJA', 'ANGIN', 'LANGIT'] },
      sedang: { label: 'Perasaan & Jiwa', n: 10, words: ['SYUKUR', 'DAMAI', 'LEGA', 'SABAR', 'HANGAT', 'PEDULI', 'PULIH'] },
      sulit: { label: 'Pengembangan Diri', n: 11, words: ['FOKUS', 'TUMBUH', 'BERANI', 'JUJUR', 'REHAT', 'KREATIF', 'REFLEKSI'] },
    };
    const theme = THEMES[state.difficulty] || THEMES.mudah;
    const N = theme.n;
    const grid = Array.from({ length: N }, function () { return Array(N).fill(''); });
    const placedWords = [];
    const dirs = state.difficulty === 'sulit'
      ? [[0, 1], [1, 0], [1, 1], [1, -1], [0, -1], [-1, 0]]
      : [[0, 1], [1, 0], [1, 1]];

    theme.words.forEach(function (word) {
      for (let attempt = 0; attempt < 120; attempt++) {
        const [dr, dc] = dirs[Math.floor(Math.random() * dirs.length)];
        const r0 = Math.floor(Math.random() * N);
        const c0 = Math.floor(Math.random() * N);
        const rEnd = r0 + dr * (word.length - 1);
        const cEnd = c0 + dc * (word.length - 1);
        if (rEnd < 0 || rEnd >= N || cEnd < 0 || cEnd >= N) { continue; }
        let ok = true;
        const coords = [];
        for (let i = 0; i < word.length; i++) {
          const r = r0 + dr * i, c = c0 + dc * i;
          if (grid[r][c] && grid[r][c] !== word[i]) { ok = false; break; }
          coords.push([r, c]);
        }
        if (ok) {
          coords.forEach(function ([r, c], i) { grid[r][c] = word[i]; });
          placedWords.push({ word, coords, found: false });
          break;
        }
      }
    });

    const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (!grid[r][c]) { grid[r][c] = alpha[Math.floor(Math.random() * alpha.length)]; }
      }
    }

    const wordsEl = document.createElement('div');
    wordsEl.className = 'ws-words';
    const gridEl = document.createElement('div');
    gridEl.className = 'ws-grid';
    gridEl.style.gridTemplateColumns = 'repeat(' + N + ', 1fr)';
    boardEl.appendChild(wordsEl);
    boardEl.appendChild(gridEl);

    let startCell = null;
    const foundKeys = new Set();

    function lineCoords(a, b) {
      const dr = b[0] - a[0], dc = b[1] - a[1];
      if (!(dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))) { return null; }
      const steps = Math.max(Math.abs(dr), Math.abs(dc));
      const sr = dr === 0 ? 0 : dr / Math.abs(dr);
      const sc = dc === 0 ? 0 : dc / Math.abs(dc);
      const out = [];
      for (let i = 0; i <= steps; i++) { out.push([a[0] + sr * i, a[1] + sc * i]); }
      return out;
    }

    function checkSelection(a, b) {
      const coords = lineCoords(a, b);
      if (!coords || coords.length < 2) { return; }
      const str = coords.map(function ([r, c]) { return grid[r][c]; }).join('');
      const rev = str.split('').reverse().join('');
      const match = placedWords.find(function (w) { return !w.found && (w.word === str || w.word === rev); });
      if (match) {
        match.found = true;
        match.coords.forEach(function ([r, c]) { foundKeys.add(r + ',' + c); });
        state.moves++;
        state.score += match.word.length * 40;
        updateHud();
        setStatus('Menemukan kata <strong>' + match.word + '</strong>!');
        if (placedWords.every(function (w) { return w.found; })) {
          state.score += Math.max(0, 400 - state.seconds * 2);
          finishGame('won', { message: 'Semua kata tema "' + theme.label + '" berhasil ditemukan!' });
        }
      }
    }

    function render() {
      wordsEl.innerHTML = '';
      placedWords.forEach(function (w) {
        const span = document.createElement('span');
        span.className = 'ws-word' + (w.found ? ' is-found' : '');
        span.textContent = w.word;
        wordsEl.appendChild(span);
      });

      gridEl.innerHTML = '';
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          const cell = document.createElement('div');
          const key = r + ',' + c;
          cell.className = 'ws-cell' +
            (foundKeys.has(key) ? ' is-found' : '') +
            (startCell && startCell[0] === r && startCell[1] === c ? ' is-selected' : '');
          cell.textContent = grid[r][c];
          cell.addEventListener('click', function () {
            if (!startCell) {
              startCell = [r, c];
              render();
            } else {
              checkSelection(startCell, [r, c]);
              startCell = null;
              render();
            }
          });
          gridEl.appendChild(cell);
        }
      }
    }

    render();
    setStatus('Tema: <strong>' + theme.label + '</strong>. Ketuk huruf awal lalu huruf akhir kata.');
    return null;
  }

  /* =========================================================================
     9. COLOR SORT (Tabung cairan warna, aturan tuang akurat, Undo)
     ========================================================================= */
  function initColorSort() {
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Tuang'; }
    const numColors = state.difficulty === 'sulit' ? 7 : (state.difficulty === 'sedang' ? 5 : 4);
    const PALETTE = ['#4f7d58', '#d9a53a', '#c0645a', '#6f8faf', '#9a8fb5', '#5e9c9a', '#b58b6b'];
    const CAP = 4;

    const pool = [];
    for (let c = 0; c < numColors; c++) {
      for (let k = 0; k < CAP; k++) { pool.push(PALETTE[c]); }
    }
    const shuffled = shuffle(pool);
    let tubes = [];
    for (let t = 0; t < numColors; t++) {
      tubes.push(shuffled.slice(t * CAP, (t + 1) * CAP));
    }
    tubes.push([], []);

    const undoStack = [];
    let selected = null;
    const rack = document.createElement('div');
    rack.className = 'cs-rack';
    boardEl.appendChild(rack);

    addControlButton('Urungkan', 'bi-arrow-counterclockwise', function () {
      if (!undoStack.length) { return; }
      tubes = undoStack.pop();
      selected = null;
      render();
    });

    function canPour(from, to) {
      if (from === to || !tubes[from].length || tubes[to].length >= CAP) { return false; }
      const topFrom = tubes[from][tubes[from].length - 1];
      return !tubes[to].length || tubes[to][tubes[to].length - 1] === topFrom;
    }

    function isTubeDone(tube) {
      return tube.length === CAP && tube.every(function (c) { return c === tube[0]; });
    }

    function pour(from, to) {
      if (!canPour(from, to)) { return false; }
      undoStack.push(tubes.map(function (t) { return t.slice(); }));
      const color = tubes[from][tubes[from].length - 1];
      while (tubes[from].length && tubes[from][tubes[from].length - 1] === color && tubes[to].length < CAP) {
        tubes[to].push(tubes[from].pop());
      }
      state.moves++;
      state.score += 15;
      updateHud();
      const won = tubes.every(function (t) { return t.length === 0 || isTubeDone(t); });
      if (won) {
        state.score += Math.max(200, 900 - state.moves * 10);
        finishGame('won', { message: 'Semua warna berhasil dikelompokkan dengan rapi!' });
      }
      return true;
    }

    function render() {
      rack.innerHTML = '';
      tubes.forEach(function (tube, idx) {
        const el = document.createElement('div');
        el.className = 'cs-tube' + (selected === idx ? ' is-selected' : '') + (isTubeDone(tube) ? ' is-complete' : '');
        el.setAttribute('role', 'button');
        el.setAttribute('aria-label', 'Tabung ' + (idx + 1));
        tube.forEach(function (color) {
          const layer = document.createElement('div');
          layer.className = 'cs-layer';
          layer.style.backgroundColor = color;
          el.appendChild(layer);
        });
        el.addEventListener('click', function () {
          if (state.finished) { return; }
          if (selected === null) {
            if (tube.length) { selected = idx; }
          } else if (selected === idx) {
            selected = null;
          } else {
            if (!pour(selected, idx)) {
              setStatus('Cairan hanya dapat dituang ke wadah kosong atau warna atas yang sama.');
            }
            selected = null;
          }
          render();
        });
        rack.appendChild(el);
      });
    }

    render();
    setStatus('Ketuk tabung sumber lalu tabung tujuan untuk mengelompokkan warna.');
    return null;
  }

  /* =========================================================================
     10. SNAKE (Canvas crisp, Keyboard + Swipe + D-pad, Pause/Resume)
     ========================================================================= */
  function initSnake() {
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Panjang'; }
    const N = 16;
    const targetLen = levelScale(8, 12, 16);
    const speedMs = state.difficulty === 'sulit' ? 115 : (state.difficulty === 'sedang' ? 160 : 210);
    const canvas = document.createElement('canvas');
    canvas.className = 'snk-canvas';
    canvas.width = 320;
    canvas.height = 320;
    boardEl.appendChild(canvas);

    const dpad = document.createElement('div');
    dpad.className = 'nm-dpad';
    dpad.innerHTML =
      '<span></span><button type="button" data-dir="up" aria-label="Atas"><i class="bi bi-arrow-up"></i></button><span></span>' +
      '<button type="button" data-dir="left" aria-label="Kiri"><i class="bi bi-arrow-left"></i></button>' +
      '<button type="button" data-dir="down" aria-label="Bawah"><i class="bi bi-arrow-down"></i></button>' +
      '<button type="button" data-dir="right" aria-label="Kanan"><i class="bi bi-arrow-right"></i></button>';
    boardEl.appendChild(dpad);

    const ctx = canvas.getContext('2d');
    const cell = canvas.width / N;
    let snake = [{ x: 7, y: 8 }, { x: 6, y: 8 }, { x: 5, y: 8 }];
    let dir = { x: 1, y: 0 };
    let nextDir = { x: 1, y: 0 };
    let food = { x: 12, y: 8 };

    function spawnFood() {
      let candidate;
      do {
        candidate = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) };
      } while (snake.some(function (s) { return s.x === candidate.x && s.y === candidate.y; }));
      food = candidate;
    }

    function setDir(name) {
      if (name === 'up' && dir.y === 0) { nextDir = { x: 0, y: -1 }; }
      if (name === 'down' && dir.y === 0) { nextDir = { x: 0, y: 1 }; }
      if (name === 'left' && dir.x === 0) { nextDir = { x: -1, y: 0 }; }
      if (name === 'right' && dir.x === 0) { nextDir = { x: 1, y: 0 }; }
    }

    function draw() {
      ctx.fillStyle = '#233026';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      // Grid lembut
      ctx.strokeStyle = 'rgba(255,255,255,0.04)';
      for (let i = 0; i <= N; i++) {
        ctx.beginPath(); ctx.moveTo(i * cell, 0); ctx.lineTo(i * cell, canvas.height); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i * cell); ctx.lineTo(canvas.width, i * cell); ctx.stroke();
      }
      // Buah
      ctx.fillStyle = '#e0a943';
      ctx.beginPath();
      ctx.arc(food.x * cell + cell / 2, food.y * cell + cell / 2, cell * 0.36, 0, Math.PI * 2);
      ctx.fill();
      // Ular
      snake.forEach(function (seg, i) {
        ctx.fillStyle = i === 0 ? '#cfe0c8' : '#82977a';
        ctx.beginPath();
        ctx.roundRect(seg.x * cell + 2, seg.y * cell + 2, cell - 4, cell - 4, 5);
        ctx.fill();
      });
    }

    function tick() {
      if (!state.running || state.paused || state.finished) { return; }
      dir = nextDir;
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      if (head.x < 0 || head.x >= N || head.y < 0 || head.y >= N ||
          snake.some(function (s) { return s.x === head.x && s.y === head.y; })) {
        finishGame('lost', { message: 'Ular menabrak dinding atau tubuhnya sendiri.' });
        return;
      }
      snake.unshift(head);
      if (head.x === food.x && head.y === food.y) {
        state.moves++;
        state.score += state.difficulty === 'sulit' ? 30 : (state.difficulty === 'sedang' ? 20 : 15);
        updateHud();
        spawnFood();
      } else {
        snake.pop();
      }
      draw();
    }

    const intervalId = window.setInterval(tick, speedMs);
    const onKey = function (e) {
      if (e.key === ' ' || e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        togglePause();
        return;
      }
      const map = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
      if (map[e.key]) {
        e.preventDefault();
        setDir(map[e.key]);
      }
    };
    window.addEventListener('keydown', onKey);

    let sx = 0, sy = 0;
    canvas.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; });
    canvas.addEventListener('pointerup', function (e) {
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) { return; }
      setDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    });
    dpad.querySelectorAll('button[data-dir]').forEach(function (btn) {
      btn.addEventListener('click', function () { setDir(btn.dataset.dir); });
    });

    spawnFood();
    draw();
    setStatus('Gunakan tombol panah / WASD / swipe / pad arah untuk menggerakkan ular.');
    return function () {
      window.clearInterval(intervalId);
      window.removeEventListener('keydown', onKey);
    };
  }

  function initDetektifEmosi() {
    const cases = [
      /* Bab 1: Mengenali Emosi (level 1-5) */
      ['Pesan yang Tidak Dibalas', 'Arga melihat pesannya belum dibalas sejak kemarin dan mulai menyimpulkan temannya marah.', ['Pesan belum dibalas', 'Tidak ada penjelasan baru', 'Arga merasa cemas']],
      ['Takut Menghadapi Ujian', 'Nara menghindari belajar karena membayangkan gagal dan mengecewakan orang tua.', ['Nara menghindari belajar', 'Ada ujian mendatang', 'Nara khawatir gagal']],
      ['Merasa Tertinggal dari Teman', 'Satu teman terlihat mendapat banyak pencapaian di media sosial.', ['Teman membagikan pencapaian', 'Nara membandingkan diri', 'Tidak terlihat keseluruhan kehidupan']],
      ['Kesalahpahaman dengan Sahabat', 'Sahabat tiba-tiba singkat saat membalas pesan.', ['Balasan singkat', 'Belum ada klarifikasi', 'Sahabat mungkin sedang sibuk']],
      ['Sulit Mengatakan Tidak', 'Dimas selalu menerima permintaan tambahan meski sudah lelah.', ['Dimas sudah lelah', 'Permintaan terus bertambah', 'Dimas sulit menetapkan batas']],
      /* Bab 2: Memahami Pemicu (level 6-10) */
      ['Kejadian yang Menggoda', 'Reza mendengar kabar gembira dari teman dan segera mengira semua hal sempurna.', ['Kabar gembira diterima', 'Reza merasa gembira tanpa dasar', 'Semua orang bahagia']],
      ['Tidak Ada Balasan', 'Sinta mengirimkan pesan penjelasan tetapi tidak mendapat balasan sama sekali.', ['Pesan penjelasan dikirim', 'Sinta merasa diabaikan', 'Tidak ada balasan yang diterima']],
      ['Prestasi yang Disembunyikan', 'Budi baru-baru ini memenangkan kompetisi tetapi tidak mau membaginya dengan orang lain.', ['Memenangkan kompetisi', 'Budi enggan membagi', 'Semua orang penasaran']],
      ['Sulit Menolak', 'Andi terus-menerima permintaan bantuan meski sudah kelebihan kapasitas.', ['Menerima permintaan', 'Andi kelebihan kapasitas', 'Tidak bisa menolak']],
      ['Fakta yang Dianggap Asumsi', 'Ketika ada perceraian di lingkungan dekat, pihak ketiga langsung mengira tanpa melihat bukti.', ['Perceraian terjadi', 'Pihak ketiga mengira', 'Tanpa melihat bukti pasti']],
      /* Bab 3: Fakta dan Asumsi (level 11-15) */
      ['Rasa Sakit di Kaki', 'Nara terjatuh di halaman dan kebayang berakibat besar, padahal hanya luka ringan.', ['Terjatuh di halaman', 'Nara berakibat besar', 'Hanya luka ringan']],
      ['Produk Murah di Pasar', 'Dewi membeli barang murah di pasar dan ternyata rusak dalam satu minggu.', ['Barang murah dibeli', 'Barang rusak dalam satu minggu', 'Dewi kesal']],
      ['Kehilangan Jam', 'Saat menemukan jam kuno di rumah tangga, semua anggota langsung mengira sudah terlalu lama.', ['Temukan jam kuno', 'Anggota mengira sudah lama', 'Tanpa melihat bukti pasti']],
      ['Kursi Kosong', 'Rapat dimulai dan kursi ketua seharusnya ada, tetapi tiba-tiba kosong.', ['Kursi ketua kosong', 'Rapat mulai', 'Belum ada clarifikasi']],
      ['Sakit Terjadi Tiba-tiba', 'Saat makan bersama keluarga, teman tiba-tiba sakit dan pihak lain mengira overdosis.', ['Tiba-tiba sakit', 'Pihak lain mengira overdosis', 'Tanpa melihat bukti pasti']],
      /* Bab 4: Menghadapi Konflik (level 16-20) */
      ['Kebijakan Baru di Kantor', 'Riset perusahaan menerapkan kebijakan baru tanpa diskusi sebelumnya, menyebabkan kerumunan pendapat.', ['Kebijakan baru diterapkan', 'Kerumunan pendapat', 'Belum ada diskusi sebelumnya']],
      ['Kesalahan Komunikasi', 'Tim projek mengirim laporan yang salah interpretasi target pelanggan, menyebabkan perdebatan panik.', ['Laporan salah', 'Perdebatan panik', 'Tim projek salah']],
      ['Dampak Keputusan', 'Kepala tim mengambil keputusan cepat tanpa mendengar seluruh tim, menyebabkan ketidakpuasan.', ['Keputusan cepat', 'Ketidakpuasan tim', 'Belum mendengar seluruh tim']],
      ['Perbedaan Pendapat', 'Sahabat memiliki pilihan hidup berbeda, menyebabkan tegangnya suasana.', ['Pilihan hidup berbeda', 'Suelasana tegang', 'Belum ada dialog']],
      ['Dampak Keputusan Terburu-buru', 'Arga mengambil keputusan cepat tanpa melihat konsekuensi, menyebabkan masalah baru.', ['Keputusan cepat', 'Masalah baru', 'Belum melihat konsekuensi']],
      /* Bab 5: Empati (level 21-25) */
      ['Dampak Kehilangan', 'Saat Nara kehilangan pekerjaan, teman-teman sekelas langsung menghilang dan diam saja.', ['Nara kehilangan pekerjaan', 'Teman menghilang', 'Diam saja']],
      ['Rasa Cemas Diwancarai', 'Ketika diwancari ide untuk tugas kelompok, Reza merasa sangat cemara dan diam tanpa apresiasi.', ['Diwancari ide', 'Reza merasa sangat cemas', 'Tanpa apresiasi']],
      ['Perhatian yang Hilang', 'Saat Ada mengalami kejadian sulit, pihak lain mengabaikan dan mengasumsikan saja.', ['Ada kejadian sulit', 'Pihak lain mengabaikan', 'Mengasumsikan saja']],
      ['Dampak Dukung', 'Ketika Budi membutuhkan dukungan emosional, timnya memberikan solusi teknis dan mengabaikan perasaan.', ['Budi membutuhkan dukungan', 'Tim memberikan solusi teknis', 'Mengabaikan perasaan']],
      ['Rasa Takut Ditinggal', 'Saat Lila memulai bisnis baru, teman-teman mengira pasti gagal dan menjejaskan.', ['Lila memulai bisnis', 'Teman mengira pasti gagal', 'Menjejaskan']],
      /* Bab 6: Pengambilan Keputusan (level 26-30) */
      ['Pilihan Karir Awal', 'Dewi harus memilih antara pekerjaan yang diinginkan dan pekerjaan yang pasti menyediakan masa depan.', ['Pekerjaan yang diinginkan', 'Pekerjaan yang pasti masa depan', 'Dilema memilih']],
      ['Karir di Lingkungan Baru', 'Andi diterima di perusahaan besar tetapi budaya kerja sangat berbeda dari apa yang ia cari.', ['Diperusahaan besar', 'Budaya kerja berbeda', 'Andi mencari']],
      ['Karir Alih-Ali', 'Budi mempertimbangkan karir alih-ali namun ragu karena ketidakpastian finansial.', ['Karir alih-ali', 'Ragu karena ketidakpastian', 'Budi ragu']],
      ['Karir Anak', 'Reza harus memutuskan apakah melanjutkan studi atau langsung bekerja untuk menolong keluarga.', ['Melanjutkan studi', 'Segera bekerja', 'Reza memutuskan']],
      ['Karir Setelah Masa', 'Ketika pensiun, Arga merasa kehilangan identitas dan tidak tahu apa yang seharusnya dilakukan selanjutnya.', ['Pensiun', 'Kehilangan identitas', 'Arga merasa']],
    ];
    const chapters = [
      ['Mengenali Emosi', 'Emosi apa yang paling mungkin sedang dialami tokoh?'],
      ['Memahami Pemicu', 'Apa pemicu yang paling langsung dari situasi tersebut?'],
      ['Fakta dan Asumsi', 'Mana pernyataan yang dapat dipastikan sebagai fakta?'],
      ['Menghadapi Konflik', 'Respons awal mana yang paling konstruktif?'],
      ['Empati', 'Respons mana yang paling menunjukkan empati?'],
      ['Pengambilan Keputusan', 'Langkah mana yang paling aman dan konstruktif?'],
    ];
    const level = state.level;
    const chapterIndex = Math.min(5, Math.floor((level - 1) / 5));
    const caseData = cases[(level - 1) % cases.length];
    const [chapterName, prompt] = chapters[chapterIndex];
    const clueOptions = {
      0: ['Cemas atau khawatir', 'Pasti marah', 'Tidak punya emosi'],
      1: ['Situasi atau harapan tertentu', 'Tidak ada penyebab', 'Hanya keberuntungan'],
      2: [caseData[2][0], 'Tokoh pasti bersalah', 'Suatu emosi merupakan diagnosis'],
      3: ['Menilai dulu sebelum bertanya', 'Mengklarifikasi dengan tenang', 'Memutuskan hubungan'],
      4: ['Mendengar dan mengakui perasaan', 'Membandingkan masalahnya', 'Memerintahnya agar tidak merasa begitu'],
      5: ['Mencari dukungan dan menetapkan langkah kecil', 'Mengambil keputusan di bawah tekanan', 'Menarik diri sepenuhnya'],
    };
    const correct = 0;
    boardEl.innerHTML =
      '<div class="rr-detective">' +
        '<div class="rr-detective-case"><span>Bab ' + (chapterIndex + 1) + ' · ' + chapterName + '</span><h3>' + caseData[0] + '</h3><p>' + caseData[1] + '</p></div>' +
        '<div class="rr-detective-clues"><strong>Kartu Petunjuk</strong><div>' + caseData[2].map(function (clue) { return '<button type="button" class="rr-detective-clue">' + clue + '</button>'; }).join('') + '</div></div>' +
        '<div class="rr-detective-question"><strong>Level ' + level + '</strong><p>' + prompt + '</p><div class="rr-detective-options">' +
          clueOptions[chapterIndex].map(function (option, index) { return '<button type="button" data-option="' + index + '">' + option + '</button>'; }).join('') +
        '</div></div>' +
        '<div class="rr-detective-feedback" aria-live="polite"></div>' +
      '</div>';

    let solved = false;
    let openedClues = 0;
    boardEl.querySelectorAll('.rr-detective-clue').forEach(function (clue) {
      clue.addEventListener('click', function () {
        if (clue.classList.contains('is-open')) { return; }
        clue.classList.add('is-open');
        openedClues++;
        state.moves++;
        updateHud();
        window.RRGameAudio?.sfx('hint');
      });
    });
    boardEl.querySelectorAll('.rr-detective-options button').forEach(function (button) {
      button.addEventListener('click', function () {
        if (solved) { return; }
        const feedback = boardEl.querySelector('.rr-detective-feedback');
        state.moves++;
        updateHud();
        const selected = Number(button.dataset.option);
        if (selected === correct) {
          solved = true;
          boardEl.querySelectorAll('.rr-detective-options button').forEach(function (b) { b.disabled = true; });
          button.classList.add('is-correct');
          feedback.innerHTML = '<strong>Pilihan konstruktif.</strong> Situasi dapat memiliki lebih dari satu interpretasi; pertimbangkan fakta, perspektif, dan respons yang berempati. Permainan ini bukan diagnosis psikologis.';
          state.score += 150 + openedClues * 25;
          updateHud();
          window.RRGameAudio?.sfx('win');
          window.setTimeout(function () { finishGame('won', { message: 'Kasus level ' + level + ' berhasil dianalisis.' }); }, 900);
        } else {
          button.classList.add('is-wrong');
          feedback.textContent = 'Belum tepat. Kembali pada fakta yang tersedia dan pertimbangkan interpretasi lain yang mungkin.';
          state.score = Math.max(0, state.score - 10);
          updateHud();
          window.RRGameAudio?.sfx('hint');
        }
      });
    });
    setStatus('Selidiki kartu petunjuk lalu pilih respons paling konstruktif.');
  }

  const GAMES = {
    'block-puzzle': initBlockPuzzle,
    'number-merge': initNumberMerge,
    'sudoku': initSudoku,
    'minesweeper': initMinesweeper,
    'memory-cards': initMemoryCards,
    'flow-connect': initFlowConnect,
    'unblock-puzzle': initUnblockPuzzle,
    'word-search': initWordSearch,
    'color-sort': initColorSort,
    'snake': initSnake,
    'detektif-emosi': initDetektifEmosi,
  };
})();
