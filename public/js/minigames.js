/* RuangRasa â€” 11 Mini Games Engine (Original Vanilla JS, Zero External Deps) */
(function () {
  'use strict';

  function bootMiniGame() {
  window.RRMiniGameDestroy?.();

  const root = document.getElementById('rr-game-root');
  if (!root) { return; }

  const slug = root.dataset.gameSlug;
  const startUrl = root.dataset.startUrl;
  const saveUrl = root.dataset.saveUrl;
  const hasPause = root.dataset.hasPause === '1';
  const csrf = document.querySelector('meta[name="csrf-token"]')?.content || '';
  const audio = window.RRGameAudio || null;
  const audioTheme = root.dataset.audioTheme || 'puzzle';
  const MAX_LIVES = 5;
  const audioUrl = root.dataset.audioUrl || '';

  const controlGuides = {
    'block-puzzle': ['Seret balok ke papan atau pilih balok lalu ketuk posisi.', 'Drag dengan mouse atau klik balok dan kotak tujuan.'],
    'number-merge': ['Usap papan atau pakai tombol arah di layar.', 'Pakai tombol panah atau WASD; swipe juga tersedia.'],
    sudoku: ['Ketuk sel kosong lalu pilih angka pada keypad.', 'Klik sel lalu tekan angka 1–9; Backspace menghapus.'],
    minesweeper: ['Ketuk kotak; aktifkan Mode Bendera untuk menandai ranjau.', 'Klik kiri untuk membuka, klik kanan untuk memasang bendera.'],
    'memory-cards': ['Ketuk dua kartu untuk membukanya.', 'Klik dua kartu dengan mouse.'],
    'flow-connect': ['Seret dari titik warna ke pasangannya.', 'Klik dan tahan titik, lalu seret ke titik pasangannya.'],
    'unblock-puzzle': ['Seret balok searahnya; ketuk balok untuk menggeser satu petak.', 'Drag dengan mouse atau klik balok untuk menggeser satu petak.'],
    'word-search': ['Seret huruf awal ke huruf akhir; mendatar, tegak, atau diagonal.', 'Drag dengan mouse, atau klik huruf awal lalu huruf akhir.'],
    'color-sort': ['Ketuk tabung sumber, lalu tabung tujuan.', 'Klik tabung sumber, lalu tabung tujuan.'],
    snake: ['Pakai D-pad di layar atau usap arena untuk berbelok.', 'Pakai tombol panah atau WASD; swipe juga tersedia.'],
    'detektif-emosi': ['Ketuk petunjuk dan jawaban yang ingin dipilih.', 'Klik kartu petunjuk dan pilihan jawaban.'],
  };
  const guide = controlGuides[slug];
  if (guide) {
    const touchGuide = document.getElementById('game-touch-guide');
    const desktopGuide = document.getElementById('game-desktop-guide');
    if (touchGuide) { touchGuide.textContent = guide[0]; }
    if (desktopGuide) { desktopGuide.textContent = guide[1]; }
  }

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
  let completionsByDifficulty = {};
  let difficultyProgress = {};
  try { completionsByDifficulty = JSON.parse(root.dataset.completionsByDifficulty || '{}') || {}; } catch (_) {}
  try { difficultyProgress = JSON.parse(root.dataset.difficultyProgress || '{}') || {}; } catch (_) {}
  let audioPref = { muted: false, music_volume: 65, sfx_volume: 65 };
  try { audioPref = Object.assign(audioPref, JSON.parse(root.dataset.audioPref || '{}') || {}); } catch (_) {}
  audio?.applyPreferences?.(audioPref);

  const state = {
    difficulty: root.dataset.initialDifficulty || diffButtons.find(function (btn) { return btn.classList.contains('is-active'); })?.dataset.difficulty || 'mudah',
    sessionToken: null,
    running: false,
    paused: false,
    finished: false,
    score: 0,
    moves: 0,
    lives: MAX_LIVES,
    level: Math.max(1, Number(root.dataset.initialLevel || 1)),
    seconds: 0,
    timerId: null,
    cleanupFn: null,
    pauseHandler: null,
  };
  if (completionsByDifficulty[state.difficulty]) { levelCompletions = completionsByDifficulty[state.difficulty]; }
  let hintsLeft = 3;
  let hintStorageKey = '';
  let hintTimeouts = [];

  function loadHintCount() {
    hintStorageKey = 'rr_game_hints_' + slug + '_' + state.difficulty + '_' + state.level;
    try {
      const saved = localStorage.getItem(hintStorageKey);
      hintsLeft = saved === null ? 3 : Math.max(0, Math.min(3, Number(saved) || 0));
    } catch (_) { hintsLeft = 3; }
  }

  function addHintControl(onHint) {
    const btn = addControlButton('Petunjuk (' + hintsLeft + ')', 'bi-lightbulb', function () {
      if (hintsLeft <= 0 || state.finished || state.paused || !state.running) { return; }
      if (onHint() === false) { return; }
      hintsLeft--;
      try { localStorage.setItem(hintStorageKey, String(hintsLeft)); } catch (_) {}
      btn.innerHTML = '<i class="bi bi-lightbulb me-1"></i>Petunjuk (' + hintsLeft + ')';
      btn.setAttribute('aria-label', 'Petunjuk, tersisa ' + hintsLeft);
      btn.disabled = hintsLeft <= 0;
      sfx('hint');
    });
    btn.title = 'Tiga petunjuk untuk level ini. Jatah kembali saat level berikutnya terbuka.';
    btn.setAttribute('aria-label', 'Petunjuk, tersisa ' + hintsLeft);
    btn.disabled = hintsLeft <= 0;
    return btn;
  }

  function scheduleHintClear(callback, delay) {
    const timer = window.setTimeout(function () {
      hintTimeouts = hintTimeouts.filter(function (id) { return id !== timer; });
      callback();
    }, delay);
    hintTimeouts.push(timer);
    return timer;
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function saveAudioPref() {
    try { localStorage.setItem('rr_game_audio_pref_v1', JSON.stringify(audioPref)); } catch (_) {}
    if (!audioUrl) { return; }
    fetch(audioUrl, {
      method: 'PUT',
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

  initAudioUi();

  function updateHud() {
    if (hudScore) { hudScore.textContent = Number(state.score).toLocaleString('id-ID'); }
    if (hudExtra) { hudExtra.textContent = String(state.moves); }
    if (hudTime) { hudTime.textContent = formatTime(state.seconds); }
    const lives = document.getElementById('hud-lives');
    if (lives) { lives.textContent = state.lives + '/' + MAX_LIVES; }
    const hudLevel = document.getElementById('hud-level');
    if (hudLevel) { hudLevel.textContent = state.level + '/' + String(Number(root.dataset.maxLevel || 15)); }
    if (hudBest) {
      const b = Number(bestMap[state.difficulty] || 0);
      hudBest.textContent = b.toLocaleString('id-ID');
    }
  }

  function applyDifficultyProgress(difficulty, restoreLastLevel) {
    const progress = difficultyProgress[difficulty] || { highest_unlocked_level: 1, highest_completed_level: 0, last_level: 1 };
    root.dataset.highestUnlocked = String(progress.highest_unlocked_level || 1);
    root.dataset.highestCompleted = String(progress.highest_completed_level || 0);
    levelCompletions = completionsByDifficulty[difficulty] || {};
    if (restoreLastLevel) {
      state.level = Math.max(1, Math.min(Number(progress.last_level || 1), Number(progress.highest_unlocked_level || 1)));
    }
    const summary = document.getElementById('level-progress-summary');
    const sideUnlocked = document.getElementById('side-unlocked');
    const sideCompleted = document.getElementById('side-completed');
    const maxLevel = Number(root.dataset.maxLevel || 30);
    if (summary) { summary.textContent = 'Terbuka hingga Level ' + root.dataset.highestUnlocked + ' · Selesai ' + root.dataset.highestCompleted + '/' + maxLevel; }
    if (sideUnlocked) { sideUnlocked.textContent = root.dataset.highestUnlocked + '/' + maxLevel; }
    if (sideCompleted) { sideCompleted.textContent = root.dataset.highestCompleted + '/' + maxLevel; }
    updateHud();
    updateOverlayStartLabel();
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
      '</strong><span class="small text-muted">' + diffLabel + ' Â· ' + outcomeLabel +
      '</span></div><span class="small text-muted">' + (record.played_at || 'Baru saja') + '</span>';
    historyList.prepend(row);
  }

  function syncGameRank(rank) {
    if (!rank) { return; }
    const title = document.getElementById('game-rank-title');
    const points = document.getElementById('game-rank-points');
    const benefit = document.getElementById('game-rank-benefit');
    const list = document.getElementById('game-leaderboard-list');
    const me = document.getElementById('game-leaderboard-me');
    if (title) {
      title.textContent = rank.number ? 'Peringkat #' + rank.number + ' dari ' + rank.participants : 'Belum masuk papan peringkat';
    }
    if (points) { points.textContent = Number(rank.points || 0).toLocaleString('id-ID'); }
    if (benefit) { benefit.innerHTML = '<i class="bi bi-award me-1" aria-hidden="true"></i>' + rank.benefit; }
    if (list) {
      list.replaceChildren();
      (rank.top || []).forEach(function (entry) {
        const row = document.createElement('div');
        row.className = 'rr-game-leaderboard-row' + (rank.player?.user_id === entry.user_id ? ' is-me' : '');
        const player = document.createElement('span');
        player.className = 'rr-game-leaderboard-player';
        const position = document.createElement('strong');
        position.textContent = '#' + entry.position;
        const name = document.createElement('span');
        name.textContent = entry.name + (rank.player?.user_id === entry.user_id ? ' (kamu)' : '');
        player.append(position, name);
        const score = document.createElement('strong');
        score.textContent = Number(entry.points).toLocaleString('id-ID');
        row.append(player, score);
        list.append(row);
      });
      if (!rank.top?.length) {
        const empty = document.createElement('p');
        empty.className = 'small text-muted mb-0 py-2';
        empty.textContent = 'Belum ada pemain yang menyelesaikan level. Jadilah yang pertama!';
        list.append(empty);
      }
    }
    if (me) {
      me.hidden = !rank.player || rank.number <= 10;
      me.replaceChildren();
      if (!me.hidden) {
        const player = document.createElement('span');
        player.className = 'rr-game-leaderboard-player';
        const position = document.createElement('strong');
        position.textContent = '#' + rank.number;
        const name = document.createElement('span');
        name.textContent = (rank.player.name || 'Kamu') + ' (kamu)';
        player.append(position, name);
        const score = document.createElement('strong');
        score.textContent = Number(rank.points).toLocaleString('id-ID');
        me.append(player, score);
      }
    }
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
      { label: 'Nyawa tersisa', value: state.lives + '/' + MAX_LIVES },
    ];

    const title = outcome === 'won' ? 'Hebat! Level Selesai' : (outcome === 'lost' ? 'Permainan Berakhir' : 'Sesi Selesai');
    const desc = (extra && extra.message) || (outcome === 'won'
      ? 'Kamu berhasil menyelesaikan tantangan ini dengan baik!'
      : 'Tidak apa-apa, coba lagi kapan pun kamu siap.');

    const maxLevel = Math.max(1, Number(root.dataset.maxLevel || 15));
    const canNext = outcome === 'won' && state.level < maxLevel;
    if (canNext) {
      try {
        localStorage.setItem('rr_game_hints_' + slug + '_' + state.difficulty + '_' + (state.level + 1), '3');
      } catch (_) {}
    }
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
          lives_remaining: state.lives,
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
        difficultyProgress[state.difficulty] = payload.progress;
        root.dataset.highestUnlocked = String(payload.progress.highest_unlocked_level || root.dataset.highestUnlocked || 1);
        root.dataset.highestCompleted = String(payload.progress.highest_completed_level || root.dataset.highestCompleted || 0);
        if (payload.record?.outcome === 'won') {
          levelCompletions[state.level] = levelCompletions[state.level] || {};
          levelCompletions[state.level].best_score = Math.max(Number(levelCompletions[state.level].best_score || 0), finalScore);
          levelCompletions[state.level].stars = Math.max(Number(levelCompletions[state.level].stars || 0), Number(payload.record?.stars || 0));
          completionsByDifficulty[state.difficulty] = levelCompletions;
        }
        const summary = document.getElementById('level-progress-summary');
        const maxLevel = Number(root.dataset.maxLevel || 15);
        if (summary) { summary.textContent = 'Terbuka hingga Level ' + root.dataset.highestUnlocked + ' - Selesai ' + root.dataset.highestCompleted + '/' + maxLevel; }
      }
      syncGameRank(payload.ranking);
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
    hintTimeouts.forEach(function (timer) { window.clearTimeout(timer); });
    hintTimeouts = [];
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

  function loseLife(message) {
    if (state.finished) { return false; }
    state.lives = Math.max(0, state.lives - 1);
    updateHud();
    sfx('error');
    if (state.lives <= 0) {
      finishGame('lost', { message: 'Nyawa habis. ' + message });
      return false;
    }
    setStatus(message + ' Nyawa tersisa: <strong>' + state.lives + '/' + MAX_LIVES + '</strong>.');
    return true;
  }

  function updateOverlayStartLabel() {
    if (overlayTitle) { overlayTitle.textContent = (root.dataset.gameTitle || slug) + ' · Level ' + state.level; }
    if (overlayDesc) { overlayDesc.textContent = 'Tantangan level ' + state.level + ' siap dimainkan.'; }
    if (overlayPrimaryBtn && overlayPrimaryBtn.dataset.mode === 'start') {
      overlayPrimaryBtn.innerHTML = '<i class="bi bi-play-fill me-1"></i>Mulai Level ' + state.level;
    }
  }

  async function startGame(selectedLevel) {
    cleanupCurrent();
    state.score = 0;
    state.moves = 0;
    state.lives = MAX_LIVES;
    state.seconds = 0;
    const maxLevel = Math.max(1, Number(root.dataset.maxLevel || 15));
    const requested = Number(selectedLevel || state.level || root.dataset.initialLevel || 1);
    state.level = Math.max(1, Math.min(maxLevel, requested));
    difficultyProgress[state.difficulty] = Object.assign({}, difficultyProgress[state.difficulty] || {}, { last_level: state.level });
    loadHintCount();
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
    try {
      audio?.unlock?.();
      audio?.applyPreferences?.(audioPref);
      audio?.startMusic?.(audioTheme);
      sfx('start');
      state.cleanupFn = launcher() || null;
      if (!boardEl || boardEl.childElementCount === 0) {
        throw new Error('Renderer tidak menambahkan objek permainan ke papan.');
      }
      startTimer();
    } catch (error) {
      console.error('[RuangRasa game render]', slug, 'level', state.level, error);
      cleanupCurrent();
      state.running = false;
      state.finished = true;
      audio?.stopMusic?.();
      setStatus('Game tidak berhasil menampilkan papan. Coba ulangi level ini.');
      showOverlay({
        title: 'Game belum siap dimainkan',
        desc: 'Komponen permainan gagal dirender. Coba ulangi level ini; jika tetap terjadi, laporkan nama game dan levelnya.',
        icon: 'bi-exclamation-triangle',
        btnHtml: '<i class="bi bi-arrow-repeat me-1"></i>Coba Lagi',
        mode: 'restart',
      });
      if (pauseBtn) { pauseBtn.disabled = true; }
      return;
    }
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
      applyDifficultyProgress(state.difficulty, true);
      if (state.running || state.finished) {
        startGame(state.level);
      }
    });
  });

  const levelsBtn = document.getElementById('game-levels-btn');
  const levelMap = document.getElementById('game-level-map');
  const levelGrid = document.getElementById('game-level-grid');
  const levelMapClose = document.getElementById('game-level-map-close');
  const overlayLevelsBtn = document.getElementById('overlay-levels-btn');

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

  function openLevelMap() {
    renderLevelMap();
    if (levelMap) { levelMap.hidden = false; }
    hideOverlay();
    sfx('click');
    levelMap?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  levelsBtn?.addEventListener('click', openLevelMap);
  overlayLevelsBtn?.addEventListener('click', openLevelMap);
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

  function levelScale(first, middle, advanced) {
    const level = Math.max(1, Math.min(30, Number(state.level) || 1));
    if (level <= 10) { return Math.round(first + (middle - first) * (level - 1) / 9); }
    if (level <= 20) { return Math.round(middle + (advanced - middle) * (level - 10) / 10); }
    return Math.round(advanced + (advanced - middle) * (level - 20) / 20);
  }

  /* =========================================================================
     1. BLOCK PUZZLE (8Ã—8, Drag & Drop + Tap, Line Clear & Combo)
     ========================================================================= */
  function initBlockPuzzle() {
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Garis'; }
    const N = 8;
    const targetLines = levelScale(3, 6, 9);
    const moveLimit = levelScale(30, 26, 22);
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
    let placements = 0;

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
      if (!canPlace(piece, r0, c0)) {
        loseLife('Balok tidak muat di posisi itu');
        return false;
      }
      placements++;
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
        linesCleared += cleared;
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

      if (linesCleared >= targetLines) {
        finishGame('won', { message: 'Target ' + targetLines + ' garis tercapai dalam ' + placements + ' penempatan.' });
        return true;
      }
      if (placements >= moveLimit) {
        finishGame('lost', { message: 'Batas ' + moveLimit + ' penempatan tercapai. Target garis belum selesai.' });
        return true;
      }
      setStatus('Misi: bersihkan ' + targetLines + ' garis · ' + linesCleared + '/' + targetLines + ' garis · ' + placements + '/' + moveLimit + ' penempatan.');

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

    addHintControl(function () {
      for (let i = 0; i < tray.length; i++) {
        if (tray[i].used) { continue; }
        for (let r = 0; r < N; r++) {
          for (let c = 0; c < N; c++) {
            if (canPlace(tray[i], r, c)) {
              selectedIdx = i;
              render();
              showPreview(i, r, c);
              setStatus('Balok yang dipilih bisa ditempatkan pada sorotan papan.');
              return true;
            }
          }
        }
      }
      return false;
    });

    refillTray();
    render();
    setStatus('Misi Level ' + state.level + ': bersihkan ' + targetLines + ' garis dalam maksimal ' + moveLimit + ' penempatan. Seret atau pilih lalu ketuk balok.');
    return null;
  }

  /* =========================================================================
     2. NUMBER MERGE (2048 style)
     ========================================================================= */
  function initNumberMerge() {
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Geser'; }
    const N = state.difficulty === 'sulit' ? 5 : 4;
    const moveLimit = levelScale(110, 95, 80);
    const TARGET = state.difficulty === 'sulit' ? Math.min(8192, 2048 * Math.pow(2, Math.floor((state.level - 1) / 5))) : (state.difficulty === 'mudah' ? Math.min(2048, 256 * Math.pow(2, Math.floor((state.level - 1) / 4))) : Math.min(4096, 1024 * Math.pow(2, Math.floor((state.level - 1) / 4))));
    let achievedTarget = false;
    let hintCells = new Set();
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

      if (!changed) { loseLife('Geseran itu tidak mengubah papan'); return; }
      state.moves++;
      state.score += totalGain;
      spawn();
      updateHud();
      render();

      if (achievedTarget) {
        finishGame('won', { message: 'Target angka ' + TARGET + ' tercapai! Level berhasil diselesaikan.' });
        return;
      }
      if (state.moves >= moveLimit) {
        finishGame('lost', { message: 'Batas ' + moveLimit + ' geseran tercapai sebelum target angka.' });
        return;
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
          cell.className = 'nm-cell' + (hintCells.has(r + ',' + c) ? ' is-hint' : '');
          cell.style.backgroundColor = bg;
          cell.style.color = fg;
          cell.textContent = v ? String(v) : '';
          gridEl.appendChild(cell);
        }
      }
    }

    addHintControl(function () {
      let pair = null;
      for (let r = 0; r < N && !pair; r++) {
        for (let c = 0; c < N && !pair; c++) {
          if (grid[r][c] && c + 1 < N && grid[r][c] === grid[r][c + 1]) { pair = { cells: [[r, c], [r, c + 1]], direction: 'kiri atau kanan' }; }
          else if (grid[r][c] && r + 1 < N && grid[r][c] === grid[r + 1][c]) { pair = { cells: [[r, c], [r + 1, c]], direction: 'atas atau bawah' }; }
        }
      }
      if (!pair) { setStatus('Belum ada pasangan angka berdampingan. Sisakan ruang dengan menggeser ke arah yang membuka jalur.'); return true; }
      hintCells = new Set(pair.cells.map(function ([r, c]) { return r + ',' + c; }));
      render();
      setStatus('Sorotan menunjukkan angka sama yang bisa digabung dengan menggeser papan ke arah ' + pair.direction + '.');
      scheduleHintClear(function () { hintCells.clear(); render(); }, 1800);
      return true;
    });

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
    setStatus('Misi Level ' + state.level + ': capai ubin <strong>' + TARGET + '</strong> dalam maksimal ' + moveLimit + ' geseran.');

    return function () { window.removeEventListener('keydown', onKey); };
  }

  /* =========================================================================
     3. SUDOKU (9Ã—9, Generator valid acak, 3 kesulitan, Hint & Error indicator)
     ========================================================================= */
  function initSudoku() {
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Salah'; }
    const baseBlanks = state.difficulty === 'sulit' ? 48 : (state.difficulty === 'sedang' ? 40 : 32);
    const blanks = Math.min(55, baseBlanks + Math.floor((state.level - 1) / 3));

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
    function countSolutions(board, limit) {
      let best = null;
      let candidates = null;
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (board[r][c] !== 0) { continue; }
          const used = new Set();
          for (let i = 0; i < 9; i++) { used.add(board[r][i]); used.add(board[i][c]); }
          const br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3;
          for (let dr = 0; dr < 3; dr++) { for (let dc = 0; dc < 3; dc++) { used.add(board[br + dr][bc + dc]); } }
          const possible = [];
          for (let value = 1; value <= 9; value++) { if (!used.has(value)) { possible.push(value); } }
          if (!best || possible.length < candidates.length) { best = [r, c]; candidates = possible; }
          if (possible.length === 0) { return 0; }
        }
      }
      if (!best) { return 1; }
      let total = 0;
      candidates.forEach(function (value) {
        if (total >= limit) { return; }
        board[best[0]][best[1]] = value;
        total += countSolutions(board, limit - total);
        board[best[0]][best[1]] = 0;
      });
      return total;
    }

    let removed = 0;
    shuffle(Array.from({ length: 81 }, function (_, i) { return i; })).some(function (idx) {
      if (removed >= blanks) { return true; }
      const r = Math.floor(idx / 9), c = idx % 9;
      const value = puzzle[r][c];
      puzzle[r][c] = 0;
      if (countSolutions(puzzle.map(function (row) { return row.slice(); }), 2) === 1) {
        given[r][c] = false;
        removed++;
      } else {
        puzzle[r][c] = value;
      }
      return false;
    });

    let selected = null;
    const gridEl = document.createElement('div');
    gridEl.className = 'sdk-grid';
    const padEl = document.createElement('div');
    padEl.className = 'sdk-keypad';
    boardEl.appendChild(gridEl);
    boardEl.appendChild(padEl);

    addHintControl(function () {
      const empties = [];
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (puzzle[r][c] !== solution[r][c]) { empties.push([r, c]); }
        }
      }
      if (!empties.length) { return false; }
      const target = selected && puzzle[selected[0]][selected[1]] !== solution[selected[0]][selected[1]]
        ? selected
        : empties[Math.floor(Math.random() * empties.length)];
      puzzle[target[0]][target[1]] = solution[target[0]][target[1]];
      selected = target;
      render();
      setStatus('Angka ' + solution[target[0]][target[1]] + ' ditempatkan pada kotak yang dipilih.');
      checkWin();
      return true;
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
          if (!loseLife('Angka ' + val + ' kurang tepat pada kotak ini')) { return; }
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
      finishGame('won', { message: 'Selamat! Papan Sudoku 9Ã—9 selesai sempurna.' });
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
    setStatus('Pilih kotak kosong lalu isi angka 1â€“9.');
    return function () { window.removeEventListener('keydown', onKey); };
  }

  /* =========================================================================
     4. MINESWEEPER (First-click safe, Flag mode, Flood fill)
     ========================================================================= */
  function initMinesweeper() {
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Bendera'; }
    const baseCfg = state.difficulty === 'sulit' ? { n: 12, m: 24 } : (state.difficulty === 'sedang' ? { n: 10, m: 16 } : { n: 8, m: 10 });
    const cfg = { n: baseCfg.n, m: Math.min(baseCfg.n * baseCfg.n - 10, baseCfg.m + Math.floor((state.level - 1) / 4)) };
    const N = cfg.n;
    const MINES = cfg.m;
    let firstClick = true;
    let flagMode = false;
    let flags = 0;

    const mines = Array.from({ length: N }, function () { return Array(N).fill(false); });
    const open = Array.from({ length: N }, function () { return Array(N).fill(false); });
    const exploded = Array.from({ length: N }, function () { return Array(N).fill(false); });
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
          if (open[r][c] || exploded[r][c] || (showAll && mines[r][c])) {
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
            if (state.finished || state.paused || open[r][c] || exploded[r][c]) { return; }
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
              exploded[r][c] = true;
              render(false);
              loseLife('Ups, kamu menyentuh ranjau');
              return;
            }
            reveal(r, c);
            render(false);
            checkWin();
          });

          btn.addEventListener('contextmenu', function (e) {
            e.preventDefault();
            if (state.finished || state.paused || open[r][c] || exploded[r][c]) { return; }
            flagged[r][c] = !flagged[r][c];
            flags += flagged[r][c] ? 1 : -1;
            render(false);
          });

          gridEl.appendChild(btn);
        }
      }
    }

    addHintControl(function () {
      if (firstClick) {
        const r = Math.floor(N / 2), c = Math.floor(N / 2);
        firstClick = false;
        placeMines(r, c);
        reveal(r, c);
        render(false);
        checkWin();
        setStatus('Petunjuk membuka area aman di tengah; angka menunjukkan jumlah ranjau di sekitarnya.');
        return true;
      }
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          if (!open[r][c] && !flagged[r][c] && !mines[r][c]) {
            reveal(r, c);
            render(false);
            checkWin();
            setStatus('Petunjuk membuka satu petak yang dipastikan aman.');
            return true;
          }
        }
      }
      return false;
    });

    render(false);
    setStatus('Misi Level ' + state.level + ': buka seluruh area aman dan tandai ' + MINES + ' ranjau. Langkah pertama dijamin aman.');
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
              const canContinue = loseLife('Kartu yang dibuka bukan pasangan yang sama');
              locked = true;
              scheduleHintClear(function () {
                deck[a].flipped = deck[b].flipped = false;
                openIdx = [];
                locked = false;
                if (!state.finished) { render(); }
              }, 650);
              updateHud();
              if (!canContinue) { return; }
            }
          }
        });
        gridEl.appendChild(btn);
      });
    }

    addHintControl(function () {
      const first = deck.findIndex(function (card) { return !card.matched; });
      if (first < 0) { return false; }
      const second = deck.findIndex(function (card, idx) { return idx !== first && card.id === deck[first].id && !card.matched; });
      if (second < 0) { return false; }
      deck[first].flipped = deck[second].flipped = true;
      locked = true;
      render();
      setStatus('Ingat dua kartu yang disorot, lalu cari pasangannya.');
      scheduleHintClear(function () {
        if (!deck[first].matched && !deck[second].matched) {
          deck[first].flipped = deck[second].flipped = false;
        }
        locked = false;
        render();
      }, 1300);
      return true;
    });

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
    const patternIndex = Math.floor((state.level - 1) / 8) % levelList.length;
    const sourceLevel = levelList[patternIndex];
    const symmetry = (state.level - 1) % 8;
    const lv = {
      n: sourceLevel.n,
      pairs: sourceLevel.pairs.map(function ([color, a, b]) {
        function transform(point) {
          let r = point[0], c = point[1];
          if (symmetry >= 4) { c = sourceLevel.n - 1 - c; }
          for (let turn = 0; turn < symmetry % 4; turn++) {
            const nextR = c;
            c = sourceLevel.n - 1 - r;
            r = nextR;
          }
          return [r, c];
        }
        return [color, transform(a), transform(b)];
      }),
    };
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
    let collisionPenaltyApplied = false;
    let hintPairIdx = null;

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
      if (occ !== null && occ !== activeColorIdx) {
        if (!collisionPenaltyApplied) {
          collisionPenaltyApplied = true;
          loseLife('Jalur bertabrakan dengan warna lain');
        }
        return;
      }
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
            if (ep === hintPairIdx) { cell.classList.add('is-hint'); }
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

    addHintControl(function () {
      const idx = lv.pairs.findIndex(function (_, pairIdx) { return !isConnected(pairIdx); });
      if (idx < 0) { return false; }
      hintPairIdx = idx;
      const [, a, b] = lv.pairs[idx];
      render();
      setStatus('Hubungkan dua titik yang disorot: (' + (a[0] + 1) + ', ' + (a[1] + 1) + ') ke (' + (b[0] + 1) + ', ' + (b[1] + 1) + ').');
      scheduleHintClear(function () { hintPairIdx = null; render(); }, 1800);
      return true;
    });

    wrap.addEventListener('pointerdown', function (e) {
      const pos = cellFromEvent(e);
      if (!pos) { return; }
      const [r, c] = pos;
      const ep = endpoints[r + ',' + c];
      if (ep !== undefined) {
        collisionPenaltyApplied = false;
        activeColorIdx = ep;
        paths[ep] = [[r, c]];
        drawing = true;
        render();
      } else {
        const occ = occupant(r, c);
        if (occ !== null) {
          collisionPenaltyApplied = false;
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
     7. UNBLOCK PUZZLE (6Ã—6 sliding blocks, verified levels, move counter)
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
    const moveLimit = levelScale(22, 17, 13);
    let levelLayout = initial.map(function (b) { return Object.assign({}, b); });
    let hintBlockId = null;

    const wrap = document.createElement('div');
    wrap.className = 'ub-board-wrap';
    wrap.innerHTML = '<div class="ub-exit-gate" aria-hidden="true"></div><div class="ub-inner"></div>';
    const inner = wrap.querySelector('.ub-inner');
    boardEl.appendChild(wrap);

    addControlButton('Reset Posisi', 'bi-arrow-counterclockwise', function () {
      blocks = levelLayout.map(function (b) { return Object.assign({}, b); });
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
        } else if (state.moves >= moveLimit) {
          finishGame('lost', { message: 'Batas ' + moveLimit + ' gerakan tercapai. Atur ulang dan buka jalur dengan lebih efisien.' });
        }
      } else { loseLife('Balok tidak dapat digeser ke arah itu'); }
    }

    function render() {
      inner.innerHTML = '';
      const pct = 100 / N;
      blocks.forEach(function (b) {
        const el = document.createElement('div');
        el.className = 'ub-block' + (b.target ? ' is-target' : '') + (b.id === hintBlockId ? ' is-hint' : '');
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

    addHintControl(function () {
      const target = blocks.find(function (b) { return b.target; });
      if (!target) { return false; }
      const blocker = blocks.find(function (b) {
        return !b.target && b.dir === 'v' && b.c >= target.c + target.len && b.c < N && b.r <= target.r && b.r + b.len > target.r;
      });
      hintBlockId = blocker ? blocker.id : target.id;
      render();
      setStatus(blocker
        ? 'Balok yang disorot menghalangi jalur keluar. Geser balok itu ke atas atau bawah.'
        : 'Jalur keluar tampak terbuka. Geser balok utama ke kanan.');
      scheduleHintClear(function () { hintBlockId = null; render(); }, 1800);
      return true;
    });

    // Scramble with legal reversible moves, preserving a route to the exit.
    let seed = state.level * 7919 + (state.difficulty === 'sulit' ? 31 : (state.difficulty === 'sedang' ? 17 : 7));
    function randomIndex(max) {
      seed = (seed * 48271) % 2147483647;
      return seed % max;
    }
    const scrambleSteps = Math.min(18, Math.max(0, state.level - 1));
    for (let step = 0; step < scrambleSteps; step++) {
      const choices = [];
      blocks.filter(function (b) { return !b.target; }).forEach(function (b) {
        [-1, 1].forEach(function (delta) {
          const nr = b.dir === 'v' ? b.r + delta : b.r;
          const nc = b.dir === 'h' ? b.c + delta : b.c;
          if (canSlide(b, nr, nc)) { choices.push({ block: b, delta: delta }); }
        });
      });
      if (!choices.length) { break; }
      const choice = choices[randomIndex(choices.length)];
      if (choice.block.dir === 'v') { choice.block.r += choice.delta; }
      else { choice.block.c += choice.delta; }
    }
    levelLayout = blocks.map(function (b) { return Object.assign({}, b); });

    render();
    setStatus('Misi Level ' + state.level + ': buka jalur untuk balok hijau dalam maksimal ' + moveLimit + ' gerakan. Geser balok searah jalurnya.');
    return null;
  }

  /* =========================================================================
     8. WORD SEARCH (Grid huruf, Horizontal/Vertikal/Diagonal, Tema)
     ========================================================================= */
  function initWordSearch() {
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Kata'; }
    const WORD_BANK = [
      { label: 'Alam & Tenang', words: ['TENANG', 'HUJAN', 'DAUN', 'SENJA', 'ANGIN', 'LANGIT', 'BUNGA', 'TEDUH', 'SUNGAI'] },
      { label: 'Perasaan & Jiwa', words: ['SYUKUR', 'DAMAI', 'LEGA', 'SABAR', 'HANGAT', 'PEDULI', 'PULIH', 'SENANG', 'GELISAH'] },
      { label: 'Belajar & Tumbuh', words: ['FOKUS', 'TUMBUH', 'BERANI', 'JUJUR', 'REHAT', 'KREATIF', 'REFLEKSI', 'BELAJAR', 'MIMPI'] },
      { label: 'Teman & Empati', words: ['SAHABAT', 'DENGAR', 'EMPATI', 'BANTU', 'CERITA', 'HARGAI', 'SAPA', 'BERSAMA', 'PEDULI'] },
      { label: 'Jeda & Sadar', words: ['NAPAS', 'JEDA', 'HADIR', 'RASA', 'SADAR', 'HENING', 'RITME', 'DAMAI', 'REHAT'] },
      { label: 'Langkah & Tujuan', words: ['LANGKAH', 'USAHA', 'RUTIN', 'TUJUAN', 'MAJU', 'PILIH', 'COBA', 'TEKUN', 'BERANI'] },
    ];
    const themeIndex = (state.level - 1) % WORD_BANK.length;
    const source = WORD_BANK[themeIndex];
    const wordCount = state.difficulty === 'sulit' ? 7 : (state.difficulty === 'sedang' ? 6 : 5);
    const rotation = Math.floor((state.level - 1) / WORD_BANK.length) % source.words.length;
    const theme = {
      label: source.label,
      words: source.words.slice(rotation).concat(source.words.slice(0, rotation)).slice(0, wordCount),
    };
    const baseSize = state.difficulty === 'sulit' ? 11 : (state.difficulty === 'sedang' ? 9 : 8);
    const N = Math.min(13, baseSize + Math.floor((state.level - 1) / 10));
    const grid = Array.from({ length: N }, function () { return Array(N).fill(''); });
    const placedWords = [];
    const dirs = state.level % 3 === 0 || state.difficulty === 'sulit'
      ? [[0, 1], [1, 0], [1, 1], [1, -1], [0, -1], [-1, 0]]
      : [[0, 1], [1, 0], [1, 1], [1, -1]];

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
    let dragOrigin = null;
    let dragEnd = null;
    let suppressClickUntil = 0;
    const foundKeys = new Set();
    let selectedKeys = new Set();
    let hintKeys = new Set();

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
      if (!coords || coords.length < 2) { return false; }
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
        return true;
      }
      loseLife('Rangkaian huruf itu bukan kata target');
      return false;
    }

    function cellAtPoint(x, y) {
      const element = document.elementFromPoint(x, y);
      const cell = element?.closest?.('.ws-cell');
      if (!cell || !gridEl.contains(cell)) { return null; }
      return [Number(cell.dataset.row), Number(cell.dataset.col)];
    }

    function setDragPreview(end) {
      dragEnd = end;
      const coords = dragOrigin && end ? lineCoords(dragOrigin, end) : null;
      selectedKeys = new Set((coords || []).map(function ([r, c]) { return r + ',' + c; }));
      render();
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
            (selectedKeys.has(key) || (startCell && startCell[0] === r && startCell[1] === c) ? ' is-selected' : '') +
            (hintKeys.has(key) ? ' is-hint' : '');
          cell.dataset.row = String(r);
          cell.dataset.col = String(c);
          cell.textContent = grid[r][c];
          gridEl.appendChild(cell);
        }
      }
    }

    gridEl.addEventListener('pointerdown', function (e) {
      const cell = e.target.closest?.('.ws-cell');
      if (!cell || state.finished || state.paused || e.button > 0) { return; }
      e.preventDefault();
      dragOrigin = [Number(cell.dataset.row), Number(cell.dataset.col)];
      dragEnd = dragOrigin;
      selectedKeys = new Set([dragOrigin[0] + ',' + dragOrigin[1]]);
      try { gridEl.setPointerCapture(e.pointerId); } catch (_) {}
      render();
    });
    gridEl.addEventListener('pointermove', function (e) {
      if (!dragOrigin) { return; }
      const end = cellAtPoint(e.clientX, e.clientY);
      if (end && (!dragEnd || end[0] !== dragEnd[0] || end[1] !== dragEnd[1])) { setDragPreview(end); }
    });
    gridEl.addEventListener('pointerup', function (e) {
      if (!dragOrigin) { return; }
      const origin = dragOrigin;
      const end = cellAtPoint(e.clientX, e.clientY) || dragEnd || origin;
      dragOrigin = null;
      dragEnd = null;
      selectedKeys.clear();
      suppressClickUntil = Date.now() + 350;
      if (origin[0] !== end[0] || origin[1] !== end[1]) {
        if (!checkSelection(origin, end)) { setStatus('Belum cocok. Tarik lurus mendatar, tegak, atau diagonal dari awal sampai akhir kata.'); }
        startCell = null;
      } else if (startCell) {
        if (!checkSelection(startCell, origin)) { setStatus('Belum cocok. Coba tarik huruf pertama sampai huruf terakhir kata.'); }
        startCell = null;
      } else {
        startCell = origin;
        setStatus('Huruf awal dipilih. Tarik ke huruf terakhir, termasuk arah sebaliknya atau diagonal.');
      }
      render();
    });
    gridEl.addEventListener('pointercancel', function () {
      dragOrigin = null;
      dragEnd = null;
      selectedKeys.clear();
      render();
    });
    gridEl.addEventListener('click', function (e) {
      if (Date.now() < suppressClickUntil || e.detail !== 0) { return; }
      const cell = e.target.closest?.('.ws-cell');
      if (!cell) { return; }
      const pos = [Number(cell.dataset.row), Number(cell.dataset.col)];
      if (!startCell) { startCell = pos; }
      else { checkSelection(startCell, pos); startCell = null; }
      render();
    });

    addHintControl(function () {
      const word = placedWords.find(function (item) { return !item.found; });
      if (!word) { return false; }
      hintKeys = new Set(word.coords.map(function ([r, c]) { return r + ',' + c; }));
      render();
      setStatus('Petunjuk: sorotan menunjukkan posisi kata ' + word.word + '.');
      scheduleHintClear(function () { hintKeys.clear(); render(); }, 1800);
      return true;
    });

    render();
    setStatus('Tema: <strong>' + theme.label + '</strong>. Tarik lurus mendatar, tegak, atau diagonal dari huruf awal ke akhir; bisa juga ketuk awal lalu akhir.');
    return null;
  }

  /* =========================================================================
     9. COLOR SORT (Tabung cairan warna, aturan tuang akurat, Undo)
     ========================================================================= */
  function initColorSort() {
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Tuang'; }
    const baseColors = state.difficulty === 'sulit' ? 7 : (state.difficulty === 'sedang' ? 5 : 4);
    const numColors = Math.min(7, baseColors + Math.floor((state.level - 1) / 5));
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
    let hintTubes = [];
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
        el.className = 'cs-tube' + (selected === idx ? ' is-selected' : '') + (isTubeDone(tube) ? ' is-complete' : '') + (hintTubes.includes(idx) ? ' is-hint' : '');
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
              loseLife('Cairan hanya bisa dituang ke tabung kosong atau warna yang sama');
            }
            selected = null;
          }
          render();
        });
        rack.appendChild(el);
      });
    }

    addHintControl(function () {
      let move = null;
      for (let from = 0; from < tubes.length && !move; from++) {
        for (let to = 0; to < tubes.length && !move; to++) {
          if (canPour(from, to)) { move = [from, to]; }
        }
      }
      if (!move) { return false; }
      hintTubes = move;
      render();
      setStatus('Mulai dari tabung ' + (move[0] + 1) + ', lalu tuang ke tabung ' + (move[1] + 1) + '.');
      scheduleHintClear(function () { hintTubes = []; render(); }, 1800);
      return true;
    });

    render();
    setStatus('Misi Level ' + state.level + ': kelompokkan ' + numColors + ' warna ke tabung yang seragam. Ketuk sumber lalu tujuan.');
    return null;
  }

  /* =========================================================================
     10. SNAKE (Canvas crisp, Keyboard + Swipe + D-pad, Pause/Resume)
     ========================================================================= */
  function initSnake() {
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Panjang'; }
    const N = 16;
    const targetFoods = levelScale(3, 6, 10);
    const baseSpeed = state.difficulty === 'sulit' ? 115 : (state.difficulty === 'sedang' ? 160 : 210);
    const speedMs = Math.max(85, baseSpeed - Math.floor((state.level - 1) / 4) * 8);
    const obstacleCount = Math.floor((state.level - 1) / 5);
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
    const obstacles = [];
    for (let i = 0; i < obstacleCount; i++) {
      const rock = { x: 2 + ((state.level * 3 + i * 5) % 12), y: 2 + ((state.level * 7 + i * 3) % 12) };
      if (!snake.some(function (segment) { return segment.x === rock.x && segment.y === rock.y; })) { obstacles.push(rock); }
    }
    let dir = { x: 1, y: 0 };
    let nextDir = { x: 1, y: 0 };
    let food = { x: 12, y: 8 };

    function spawnFood() {
      let candidate;
      do {
        candidate = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) };
      } while (snake.some(function (s) { return s.x === candidate.x && s.y === candidate.y; }) || obstacles.some(function (rock) { return rock.x === candidate.x && rock.y === candidate.y; }));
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
      obstacles.forEach(function (rock) {
        ctx.fillStyle = '#b58b6b';
        ctx.beginPath();
        ctx.roundRect(rock.x * cell + 2, rock.y * cell + 2, cell - 4, cell - 4, 4);
        ctx.fill();
      });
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
          snake.some(function (s) { return s.x === head.x && s.y === head.y; }) ||
          obstacles.some(function (rock) { return rock.x === head.x && rock.y === head.y; })) {
        if (!loseLife('Ular menabrak dinding, batu, atau tubuhnya sendiri')) {
          window.clearInterval(intervalId);
          return;
        }
        snake = [{ x: 7, y: 8 }, { x: 6, y: 8 }, { x: 5, y: 8 }];
        dir = { x: 1, y: 0 };
        nextDir = { x: 1, y: 0 };
        spawnFood();
        draw();
        return;
      }
      snake.unshift(head);
      if (head.x === food.x && head.y === food.y) {
        state.moves++;
        state.score += state.difficulty === 'sulit' ? 30 : (state.difficulty === 'sedang' ? 20 : 15);
        updateHud();
        if (state.moves >= targetFoods) {
          draw();
          window.clearInterval(intervalId);
          finishGame('won', { message: 'Target Level ' + state.level + ' tercapai: ' + targetFoods + ' buah dikumpulkan.' });
          return;
        }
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

    addHintControl(function () {
      const head = snake[0];
      const dx = food.x - head.x, dy = food.y - head.y;
      const options = Math.abs(dx) >= Math.abs(dy)
        ? [dx >= 0 ? 'right' : 'left', dy >= 0 ? 'down' : 'up']
        : [dy >= 0 ? 'down' : 'up', dx >= 0 ? 'right' : 'left'];
      const reverse = dir.x > 0 ? 'left' : (dir.x < 0 ? 'right' : (dir.y > 0 ? 'up' : 'down'));
      const direction = options.find(function (name) { return name !== reverse; }) || options[0];
      const button = dpad.querySelector('[data-dir="' + direction + '"]');
      button?.classList.add('is-hint');
      setStatus('Makanan berada di arah ' + ({ up: 'atas', down: 'bawah', left: 'kiri', right: 'kanan' }[direction]) + '.');
      scheduleHintClear(function () { button?.classList.remove('is-hint'); }, 1800);
      return true;
    });

    spawnFood();
    draw();
    setStatus('Misi Level ' + state.level + ': kumpulkan ' + targetFoods + ' buah; hindari ' + obstacles.length + ' batu dan dinding. Arah: panah/WASD, D-pad, atau swipe.');
    return function () {
      window.clearInterval(intervalId);
      window.removeEventListener('keydown', onKey);
    };
  }

  function initDetektifEmosi() {
    const cases = [
      ['Pesan yang Tidak Dibalas','Arga mengirim pesan kepada sahabatnya sehari sebelum rencana belajar bersama. Pesan sudah dibaca, tetapi belum ada balasan.',['Pesan terkirim kemarin','Rencana belajar hari ini','Arga takut sahabatnya marah'],'Apa yang diketahui dan respons awal apa yang paling membantu?',['Sahabat sedang marah dan harus ditegur','Pesan belum dibalas; tanyakan kabar dengan tenang','Persahabatan pasti berakhir'],1,'Keterlambatan membalas adalah fakta; alasan di baliknya belum diketahui.'],
      ['Takut Menghadapi Ujian','Nara membuka buku latihan, lalu menutupnya lagi karena terbayang nilai buruk dan wajah kecewa orang tuanya.',['Ujian berlangsung Jumat','Nara belum memulai latihan','Nara membayangkan hasil terburuk'],'Langkah kecil apa yang dapat membantu Nara mulai?',['Membagi satu bab menjadi sesi latihan singkat','Menunggu sampai rasa takut hilang sendiri','Memutuskan bahwa ia pasti gagal'],0,'Membuat langkah yang terukur sering lebih mudah daripada memikirkan seluruh ujian sekaligus.'],
      ['Merasa Tertinggal dari Teman','Raka melihat unggahan teman tentang beasiswa. Ia merasa hidupnya tidak bergerak, padahal sedang belajar keterampilan baru.',['Teman mengunggah kabar beasiswa','Raka sedang belajar desain','Unggahan tidak menceritakan seluruh proses'],'Mana yang fakta, bukan kesimpulan tentang nilai diri?',['Raka pasti tidak akan berhasil','Temannya lebih bahagia setiap saat','Temannya mendapat beasiswa'],2,'Satu pencapaian orang lain tidak mengukur nilai atau masa depan Raka.'],
      ['Kesalahpahaman dengan Sahabat','Balasan Sari hanya berbunyi “oke”. Dita mengira sahabatnya kesal setelah percakapan kemarin.',['Balasan hanya satu kata','Dita merasa khawatir','Nada bicara tidak terdengar lewat teks'],'Kalimat klarifikasi mana yang paling terbuka?',['“Kamu selalu jutek.”','“Aku menangkap balasanmu singkat; ada yang ingin kamu ceritakan?”','“Kalau begitu kita selesai.”'],1,'Menyebut pengamatan dan bertanya memberi ruang untuk penjelasan.'],
      ['Sulit Mengatakan Tidak','Bima diminta menjadi panitia lagi saat jadwal kuliahnya penuh. Ia ingin membantu tetapi juga perlu beristirahat.',['Jadwal Bima padat','Ia ingin tetap membantu','Ia merasa lelah'],'Respons mana yang menjaga batas sekaligus menghargai orang lain?',['Menerima lalu mengabaikan semua tugas','Menolak dengan jelas dan menawarkan bantuan yang sanggup ia berikan','Menyalahkan peminta bantuan'],1,'Batas yang jelas membantu kedua pihak membuat rencana realistis.'],
      ['Merasa Tidak Dihargai','Laras menyiapkan bahan rapat. Saat rapat, tim memakai idenya tanpa menyebut kontribusinya.',['Laras menyiapkan bahan','Ide serupa dipakai tim','Belum ada percakapan tentang kontribusi'],'Apa langkah yang mengungkap kebutuhan tanpa menuduh?',['Meminta waktu dan menjelaskan kontribusinya serta dampaknya','Mengirim sindiran di grup','Menganggap semua orang sengaja merendahkan'],0,'Mengungkap kejadian dan kebutuhan memberi kesempatan untuk memperbaiki kerja sama.'],
      ['Tekanan Tugas','Tiga tenggat datang pada minggu yang sama. Fajar menatap daftar tugas dan tidak tahu harus mulai dari mana.',['Ada tiga tenggat','Fajar merasa kewalahan','Tanggal tiap tugas dapat diperiksa'],'Apa yang sebaiknya dilakukan terlebih dahulu?',['Mengerjakan tugas yang paling menakutkan tanpa rencana','Mencatat tenggat, memecah tugas, lalu memilih satu prioritas','Menghapus semua pengingat'],1,'Memecah pekerjaan dan menentukan prioritas membuat beban lebih terbaca.'],
      ['Takut Mengecewakan Keluarga','Mira ingin memilih jurusan seni, tetapi keluarganya sering membicarakan pekerjaan yang dianggap aman.',['Mira tertarik pada seni','Keluarga menghargai keamanan kerja','Mira belum menjelaskan rencananya'],'Pembicaraan apa yang dapat membuka pemahaman bersama?',['Menyampaikan minat, rencana biaya, dan pertanyaan tentang kekhawatiran keluarga','Memilih diam selamanya','Menganggap keluarga tidak peduli'],0,'Percakapan dapat memuat aspirasi sekaligus pertimbangan praktis setiap pihak.'],
      ['Kesulitan Menerima Kritik','Pementasan kelompok mendapat masukan bahwa suara Dion kurang terdengar. Dion merasa usahanya tidak dianggap.',['Masukan menyebut volume suara','Dion sudah berlatih','Masukan itu bukan penilaian atas seluruh dirinya'],'Bagaimana memisahkan masukan dari harga diri?',['Meminta contoh bagian yang perlu diperjelas dan mencoba penyesuaian','Menganggap dirinya tidak berbakat','Menolak semua masukan'],0,'Masukan spesifik bisa dipakai untuk memperbaiki satu keterampilan.'],
      ['Kesepian di Tengah Keramaian','Di acara komunitas, Tia ikut tertawa bersama banyak orang tetapi merasa tidak benar-benar terhubung.',['Acara ramai','Tia hadir bersama komunitas','Ia belum berbicara mendalam dengan siapa pun'],'Apa tindakan ringan yang mungkin membantu?',['Mengajak satu orang berbincang tentang hal yang sama-sama diminati','Menyalahkan diri karena tidak ceria','Pulang tanpa memberi diri kesempatan mencoba'],0,'Koneksi bermakna dapat dimulai dari percakapan kecil dengan satu orang.'],
      ['Salah Paham dalam Percakapan','Pesan suara Bayu terpotong saat menjelaskan pembagian tugas. Nisa mengira Bayu menolak pekerjaan itu.',['Pesan suara terpotong','Pembagian tugas belum jelas','Nisa belum mengonfirmasi maksud Bayu'],'Apa cara memeriksa pemahaman?',['Mengulang pemahamannya dan meminta Bayu melengkapi pesan','Membalas dengan tuduhan','Meneruskan asumsi ke grup'],0,'Memeriksa kembali isi pesan mencegah asumsi berkembang menjadi konflik.'],
      ['Diabaikan dalam Kelompok','Saat diskusi, usulan Jo beberapa kali terlewat karena dua anggota berbicara bersamaan.',['Jo sudah menyampaikan usulan','Diskusi berlangsung cepat','Belum diketahui apakah anggota mendengar usulan itu'],'Apa yang dapat Jo katakan?',['“Aku ingin kembali ke usul tadi; boleh kita bahas sebentar?”','“Kalian memang tidak pernah mendengarkan.”','Tidak ikut mengerjakan proyek'],0,'Mengambil giliran dengan kalimat langsung membantu ide masuk ke diskusi.'],
      ['Cemas Menghadapi Hal Baru','Amel akan pindah ke klub fotografi yang belum dikenalnya. Ia takut tidak punya teman di sana.',['Klub baru memiliki anggota yang belum dikenal','Pertemuan pertama berlangsung besok','Amel belum tahu suasana klub'],'Persiapan mana yang realistis?',['Menyiapkan satu pertanyaan dan datang untuk mencoba satu pertemuan','Membayangkan semua orang akan menolak','Membatalkan tanpa mencari informasi'],0,'Mencoba satu langkah memberi pengalaman nyata untuk dibandingkan dengan kekhawatiran.'],
      ['Sulit Mengendalikan Amarah','Dalam permainan tim, Gilang merasa rekannya tidak mengikuti strategi. Ia mulai mengetik pesan dengan huruf kapital.',['Strategi tidak berjalan sesuai harapan','Gilang sedang marah','Pesan belum dikirim'],'Apa jeda yang dapat mencegah respons impulsif?',['Berhenti sebentar, menenangkan tubuh, lalu menjelaskan kebutuhan dengan spesifik','Mengirim pesan sekeras mungkin','Membalas dengan ejekan'],0,'Jeda singkat membantu memilih kata yang sesuai tujuan percakapan.'],
      ['Tidak Percaya Diri','Sebelum presentasi, Intan membandingkan suaranya dengan pembicara terkenal dan ingin membatalkan.',['Presentasi Intan hari ini','Ia telah menyiapkan materi','Gaya pembicara lain berbeda'],'Fokus mana yang lebih berguna?',['Menyampaikan tiga poin yang sudah disiapkan dengan caranya sendiri','Menjadi persis seperti pembicara lain','Menganggap gugup berarti tidak mampu'],0,'Tujuan presentasi adalah menyampaikan isi, bukan meniru orang lain.'],
      ['Konflik Satu Tim','Reno dan Wulan berbeda pendapat tentang desain poster. Tenggatnya dua hari lagi.',['Ada dua usulan desain','Tenggat dua hari lagi','Belum ada kriteria keputusan yang disepakati'],'Bagaimana tim bisa bergerak maju?',['Menyepakati kriteria audiens dan keterbacaan lalu membandingkan dua konsep','Memilih desain teman yang paling keras bicara','Menghentikan pekerjaan'],0,'Kriteria bersama mengubah perdebatan selera menjadi pilihan yang bisa diperiksa.'],
      ['Takut Berbicara di Depan Umum','Ayu akan membacakan puisi. Tangannya berkeringat dan ia takut suaranya bergetar.',['Ayu akan tampil','Tubuhnya menunjukkan tanda tegang','Ia sudah berlatih puisinya'],'Apa yang dapat dilakukan sambil tetap memberi ruang bagi gugup?',['Mengatur napas dan membaca bait pembuka perlahan','Menunggu sampai tidak gugup sama sekali','Menyimpulkan penonton pasti mengejek'],0,'Rasa gugup boleh hadir sementara Ayu tetap mengambil langkah yang dipilihnya.'],
      ['Kecewa terhadap Hasil Usaha','Tim Rafi tidak lolos final setelah berlatih berminggu-minggu. Ia merasa semua latihan sia-sia.',['Tim tidak lolos final','Mereka berlatih berminggu-minggu','Hasil lomba tidak menghapus keterampilan yang dipelajari'],'Apa refleksi yang seimbang?',['Mengakui kecewa lalu mencatat hal yang dipelajari dan satu hal yang ingin diperbaiki','Berpura-pura tidak peduli','Menganggap latihan tidak pernah berguna'],0,'Kekecewaan dan pembelajaran dapat hadir bersamaan.'],
      ['Sulit Menerima Perubahan','Jadwal latihan tari dipindah setelah aula direnovasi. Seno kesal karena sudah punya rutinitas.',['Aula sedang direnovasi','Jadwal berubah','Seno belum tahu kapan jadwal kembali'],'Informasi apa yang perlu dicari?',['Jadwal pengganti dan perkiraan durasi perubahan','Siapa yang harus disalahkan','Cara memastikan perubahan tidak akan pernah terjadi lagi'],0,'Mencari informasi konkret membantu menentukan penyesuaian yang mungkin.'],
      ['Tertekan oleh Ekspektasi','Nadia mendapat nilai baik, tetapi keluarga berharap ia selalu menjadi yang tertinggi. Ia takut membuat kesalahan.',['Nadia mendapat nilai baik','Keluarga menyampaikan harapan tinggi','Nadia khawatir tentang kesalahan'],'Apa kebutuhan yang dapat ia sampaikan?',['Mengatakan tekanan yang dirasakan dan meminta dukungan pada proses belajar','Menyembunyikan semua hasil','Berhenti mencoba agar tidak dinilai'],0,'Membicarakan dampak harapan membuka peluang dukungan yang lebih sehat.'],
      ['Membandingkan Diri','Bagas melihat teman seusianya sudah membuka usaha. Ia sedang merawat anggota keluarga dan merasa tertinggal.',['Temannya membuka usaha','Bagas memiliki tanggung jawab merawat keluarga','Kondisi dan sumber daya mereka berbeda'],'Apa sudut pandang yang lebih adil bagi Bagas?',['Menilai kemajuan dengan keadaan dan prioritasnya sendiri','Menganggap jalannya harus sama dengan temannya','Menghapus semua pencapaiannya sendiri'],0,'Perbandingan yang adil mempertimbangkan konteks hidup yang berbeda.'],
      ['Merasa Bersalah karena Kesalahan','Eka lupa mengirim berkas yang dibutuhkan kelompok. Akibatnya, pengumpulan tertunda satu hari.',['Berkas terlambat dikirim','Kelompok terdampak','Eka dapat meminta maaf dan membantu memperbaiki'],'Respons bertanggung jawab yang mana?',['Mengakui kesalahan, meminta maaf, dan menyepakati langkah perbaikan','Menyalahkan anggota lain','Menganggap dirinya orang buruk selamanya'],0,'Kesalahan perlu diperbaiki; satu kesalahan tidak mendefinisikan seluruh diri.'],
      ['Menghadapi Penolakan','Proposal kegiatan Lani tidak dipilih oleh panitia. Ia kecewa dan ingin tahu alasannya.',['Proposal tidak dipilih','Alasan belum dijelaskan','Lani ingin belajar dari keputusan itu'],'Apa tindak lanjut yang menghormati kedua pihak?',['Meminta masukan spesifik dengan sopan bila panitia bersedia memberi','Menuduh panitia pilih kasih tanpa bukti','Mengirim proposal berulang kali tanpa bertanya'],0,'Penolakan terasa berat; umpan balik dapat diminta tanpa menganggapnya sebagai ukuran nilai diri.'],
      ['Beda Pendapat dengan Keluarga','Tono ingin tinggal dekat kampus, sementara keluarganya khawatir tentang biaya dan keamanan.',['Tono ingin dekat kampus','Keluarga khawatir biaya dan keamanan','Belum ada perbandingan pilihan'],'Apa cara membahasnya bersama?',['Membandingkan biaya, perjalanan, dan langkah keamanan tiap pilihan','Menganggap kekhawatiran keluarga tidak masuk akal','Memutuskan tanpa memberi informasi'],0,'Membuat pilihan dan risikonya terlihat membantu percakapan menjadi konkret.'],
      ['Kesulitan Meminta Bantuan','Rika tertinggal memahami materi matematika. Ia takut pertanyaannya dianggap bodoh.',['Ada bagian materi yang belum dipahami','Rika belum bertanya','Guru menyediakan waktu konsultasi'],'Bagaimana meminta bantuan dengan jelas?',['Menyebut bagian yang membingungkan dan meminta satu contoh tambahan','Menunggu sampai ujian selesai','Meminta orang lain mengerjakan semuanya'],0,'Pertanyaan spesifik memudahkan orang lain memberi bantuan yang tepat.'],
      ['Merasa Tidak Didengarkan','Saat bercerita tentang hari yang berat, Dani langsung menerima banyak saran. Ia sebenarnya ingin didengarkan dulu.',['Dani menerima saran','Ia belum menyebut kebutuhan mendengarkan','Temannya mungkin bermaksud membantu'],'Apa yang bisa Dani katakan?',['“Boleh dengarkan dulu beberapa menit? Setelah itu aku terbuka pada saran.”','“Kamu tidak pernah peduli.”','Berhenti berteman tanpa penjelasan'],0,'Menyebut bentuk dukungan yang dibutuhkan membantu teman merespons lebih sesuai.'],
      ['Komentar Menyakitkan','Di grup kelas, seseorang mengejek aksen bicara Mela. Ia merasa malu dan bingung harus menjawab.',['Komentar tentang aksen ditulis di grup','Mela merasa malu','Mela dapat memilih batas dan dukungan yang aman'],'Respons apa yang menjaga batas?',['Menyatakan komentar itu tidak nyaman dan mencari dukungan moderator bila perlu','Membalas menghina penampilan orang itu','Menganggap dirinya pantas diejek'],0,'Komentar menyakitkan tidak menentukan nilai Mela; ia boleh menetapkan batas dan mencari bantuan.'],
      ['Kegagalan dalam Tim','Prototipe kelompok tidak berfungsi saat demonstrasi. Semua anggota kecewa dan mulai saling menyalahkan.',['Prototipe gagal saat demo','Masih ada catatan proses','Penyebab teknis belum diperiksa bersama'],'Apa langkah pertama tim?',['Mencatat gejala, memeriksa penyebab bersama, lalu membagi perbaikan','Menentukan siapa yang paling bersalah','Menghapus proyek tanpa evaluasi'],0,'Mengurai masalah sebagai tim membantu belajar tanpa menempelkan kesalahan pada satu orang.'],
      ['Bingung Menghadapi Banyak Pilihan','Salsa mendapat beberapa tawaran kegiatan dan takut memilih yang salah. Semua tampak menarik.',['Ada beberapa tawaran','Waktu Salsa terbatas','Kriteria prioritas belum ditulis'],'Bagaimana membuat pilihan yang cukup baik?',['Menulis nilai penting, waktu yang tersedia, lalu memilih satu untuk dicoba','Menunggu orang lain menentukan semuanya','Mengambil semua tawaran sekaligus'],0,'Pilihan bisa dievaluasi dari nilai dan kapasitas, lalu ditinjau kembali setelah dicoba.'],
      ['Memahami Perasaan Orang Lain','Saat makan siang, Fikri melihat temannya diam setelah rencana akhir pekan berubah. Ia belum tahu apa yang dirasakan temannya.',['Rencana akhir pekan berubah','Teman terlihat diam','Alasan dan perasaannya belum dikonfirmasi'],'Bagaimana menunjukkan empati tanpa menebak?',['Bertanya lembut apakah ia ingin bercerita dan mendengarkan jawabannya','Mengumumkan bahwa ia pasti marah','Mendesaknya agar segera ceria'],0,'Empati dimulai dengan rasa ingin tahu dan kesediaan mendengar, bukan menebak perasaan orang.'],
    ];
    const level = state.level;
    const item = cases[level - 1];
    const chapters = ['Mengenali emosi','Membedakan fakta dan asumsi','Komunikasi yang jernih','Menetapkan batas','Menghadapi perubahan','Empati dan pilihan'];
    const chapter = Math.floor((level - 1) / 5);
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Petunjuk'; }
    boardEl.innerHTML = '<div class="rr-detective"><div class="rr-detective-case"><span>Bab ' + (chapter + 1) + ' · ' + chapters[chapter] + '</span><h3>' + item[0] + '</h3><p>' + item[1] + '</p></div><div class="rr-detective-clues"><strong>Petunjuk kasus</strong><div>' + item[2].map(function (clue) { return '<button type="button" class="rr-detective-clue">' + clue + '</button>'; }).join('') + '</div></div><div class="rr-detective-question"><strong>Analisis kasus ' + level + '</strong><p>' + item[3] + '</p><div class="rr-detective-options">' + item[4].map(function (option, index) { return '<button type="button" data-option="' + index + '">' + option + '</button>'; }).join('') + '</div></div><div class="rr-detective-feedback" aria-live="polite"></div></div>';
    let solved = false;
    let opened = 0;
    function openClue(button) {
      if (!button || button.classList.contains('is-open')) { return false; }
      button.classList.add('is-open');
      opened++;
      state.moves++;
      updateHud();
      window.RRGameAudio?.sfx('hint');
      return true;
    }
    boardEl.querySelectorAll('.rr-detective-clue').forEach(function (button) { button.addEventListener('click', function () { openClue(button); }); });
    addHintControl(function () {
      const clue = Array.from(boardEl.querySelectorAll('.rr-detective-clue')).find(function (button) { return !button.classList.contains('is-open'); });
      if (!clue) { return false; }
      openClue(clue);
      setStatus('Satu petunjuk kasus dibuka. Bandingkan informasi ini dengan dugaanmu.');
      return true;
    });
    boardEl.querySelectorAll('.rr-detective-options button').forEach(function (button) { button.addEventListener('click', function () {
      if (solved) return;
      state.moves++;
      const feedback = boardEl.querySelector('.rr-detective-feedback');
      if (Number(button.dataset.option) === item[5]) {
        solved = true;
        boardEl.querySelectorAll('.rr-detective-options button').forEach(function (b) { b.disabled = true; });
        button.classList.add('is-correct');
        feedback.innerHTML = '<strong>Refleksi:</strong> ' + item[6] + ' <span>Permainan ini untuk belajar dan berefleksi, bukan diagnosis psikologis.</span>';
        state.score += 150 + opened * 25;
        updateHud();
        window.RRGameAudio?.sfx('win');
        window.setTimeout(function () { finishGame('won', { message: 'Kasus “' + item[0] + '” selesai dianalisis.' }); }, 900);
      } else {
        button.classList.add('is-wrong');
        feedback.textContent = 'Coba periksa kembali petunjuk. Apa yang benar-benar diketahui, dan apa yang masih perlu ditanyakan?';
        state.score = Math.max(0, state.score - 10);
        updateHud();
        loseLife('Pilihan itu belum sesuai dengan bukti kasus');
        window.RRGameAudio?.sfx('hint');
      }
    }); });
    setStatus('Buka petunjuk, bedakan fakta dari dugaan, lalu pilih respons yang paling membantu.');
  }
  function initExpansionGame() {
    const mechanics = {
      'pattern-pulse':'sequence','cipher-cove':'code','word-forge':'word','memory-trail':'trail','maze-garden':'maze',
      'star-route':'route','light-weaver':'lights','quick-catch':'catch','echo-rhythm':'rhythm','story-choices':'story',
      'balance-bridge':'balance','number-riddle':'number','tile-tactician':'tactics','signal-sleuth':'signal',
      'breath-orbit':'orbit','treasure-map':'treasure','logic-lock':'lock','wildlife-rescue':'rescue','market-maker':'market'
    };
    const mechanic = mechanics[slug], cleanup = [];
    const listen = (node, type, fn) => { node.addEventListener(type, fn); cleanup.push(() => node.removeEventListener(type, fn)); };
    const makeButton = (label, fn) => { const b=document.createElement('button');b.type='button';b.className='btn btn-light border m-1 px-3 py-2';b.textContent=label;listen(b,'click',fn);return b; };
    const buttonText = makeButton;
    const box=document.createElement('div');box.className='d-flex flex-wrap justify-content-center align-items-center gap-2 p-3';
    const prompt=document.createElement('p');prompt.className='text-center w-100 text-muted';
    const heading=document.createElement('h2');heading.className='rr-h h4 text-center w-100';heading.textContent=root.dataset.gameTitle+' · Tantangan '+state.level;
    boardEl.replaceChildren(heading,prompt,box);
    const win=(message,bonus)=>{state.score+=bonus||Math.max(150,500-state.moves*15);updateHud();cleanup.splice(0).forEach(fn=>fn());finishGame('won',{message});};
    const miss=(message)=>{state.moves++;state.score=Math.max(0,state.score-12);updateHud();setStatus(message||'Belum tepat. Coba strategi lain.');sfx('hint');};
    const question=(text,choices,correct,message)=>{prompt.textContent=text;let done=false;choices.forEach((choice,index)=>box.append(makeButton(String(choice),function(){if(done)return;if(index===correct){done=true;state.moves++;updateHud();win(message);}else miss('Belum cocok dengan petunjuk. Coba lagi.');})));};

    if(mechanic==='sequence'){
      const symbols=['✦','◉','⬟','●','◆','▲'];
      const length=Math.min(3+Math.ceil(state.level/3),9),pattern=Array.from({length},(_,i)=>(i*3+state.level*5+Math.floor(i/2))%symbols.length);
      const display=document.createElement('strong');display.className='w-100 text-center fs-2 py-3';box.append(display);
      prompt.textContent='Amati pola cahaya yang menyala, lalu ulangi dengan urutan yang sama.';
      let pos=0,input=[],accept=false;
      const show=()=>{if(!state.running)return;if(pos<pattern.length){display.textContent=symbols[pattern[pos++]];setTimeout(()=>{display.textContent='·';setTimeout(show,180);},500);}else{accept=true;display.textContent='Giliranmu';symbols.forEach((s,i)=>box.append(makeButton(s,()=>{if(!accept)return;state.moves++;if(i!==pattern[input.length]){accept=false;input=[];miss('Urutan belum cocok. Perhatikan pola sekali lagi.');setTimeout(()=>{accept=true;display.textContent='Coba lagi';},400);return;}input.push(i);updateHud();if(input.length===pattern.length){accept=false;win('Pola berhasil kamu ingat.',pattern.length*35); } })));}};
      setTimeout(show,500);
    } else if(mechanic==='trail'){
      const size=4,walk=[0,1,2,3,7,6,5,4,8,9,10,11,15,14,13,12],path=walk.slice(0,Math.min(4+Math.floor(state.level/5),8)).map(i=>state.level%2?Math.floor(i/4)*4+(3-i%4):i),cells=[];let input=[];
      prompt.textContent='Amati petak yang menyala. Setelah itu, telusuri jalurnya dari awal sampai akhir.';
      for(let i=0;i<16;i++){const b=makeButton('·',()=>{if(input.length>=path.length)return;state.moves++;if(i!==path[input.length]){input=[];cells.forEach(c=>{c.disabled=false;c.textContent='·';c.classList.remove('btn-success');});miss('Kamu keluar dari jalur. Amati kembali petunjuknya.');return;}input.push(i);b.disabled=true;b.textContent=String(input.length);b.classList.add('btn-success');updateHud();if(input.length===path.length)win('Jalur berhasil ditelusuri.',path.length*35);});cells.push(b);box.append(b);}
      path.forEach((idx,n)=>setTimeout(()=>{if(state.running){cells[idx].textContent='✦';cells[idx].classList.add('btn-warning');setTimeout(()=>{cells[idx].textContent='·';cells[idx].classList.remove('btn-warning');},420+n*10);}},600+n*650));
    } else if(mechanic==='rhythm'){
      let beats=0,good=0,last=performance.now(),flash;prompt.textContent='Ketuk “Ikuti irama” saat lingkaran melewati zona tengah. Selesaikan 5 ketukan.';
      const ring=document.createElement('div');ring.className='rounded-circle border border-4 mx-auto my-3';ring.style.cssText='width:88px;height:88px;background:#dcebdc;transition:transform .1s';box.append(ring);
      const timer=setInterval(()=>{if(!state.running||state.paused)return;const phase=(performance.now()-last)%1200;ring.style.transform='scale('+(0.72+Math.abs(Math.sin(phase/1200*Math.PI))*0.42)+')';},40);cleanup.push(()=>clearInterval(timer));
      box.append(makeButton('Ikuti irama',()=>{const phase=(performance.now()-last)%1200;state.moves++;if(phase>480&&phase<720){good++;state.score+=60;sfx('click');}else miss('Ketukan terlalu awal atau terlambat. Dengarkan ritmenya.');beats++;updateHud();setStatus('Ketukan pas '+good+'/5');if(beats>=5){if(good>=3)win('Kamu menjaga irama dengan stabil.',good*45);else{beats=0;good=0;setStatus('Coba rangkaian irama sekali lagi.');}}}));
    } else if(mechanic==='word'){
      const words=['RASA','JEDA','TENANG','TUMBUH','PEDULI','HARAPAN'];const word=words[(state.level-1)%words.length];let answer='';
      prompt.textContent='Rangkai huruf menjadi kata. Ketuk huruf satu per satu.';const output=document.createElement('strong');output.className='w-100 text-center fs-3';box.append(output);
      word.split('').sort(()=>Math.random()-.5).forEach(c=>box.append(makeButton(c,()=>{answer+=c;output.textContent=answer;state.moves++;updateHud();if(answer.length===word.length){if(answer===word)win('Kata berhasil dirangkai.');else{miss('Huruf dikocok ulang.');answer='';output.textContent='';}}})));
    } else if(mechanic==='lights'){
      const size=state.level<8?3:4,n=size*size,cells=[];prompt.textContent='Nyalakan semua panel. Panel membalik dirinya dan tetangga terdekat.';
      const check=()=>{if(cells.every(c=>c.on))win('Semua cahaya berhasil dinyalakan.');};
      for(let i=0;i<n;i++){const cell={on:false};const b=makeButton('○',()=>{[i,i-size,i+size,i-1,i+1].forEach(j=>{if(j>=0&&j<n&&Math.abs(j%size-i%size)<=1){cells[j].on=!cells[j].on;cells[j].b.textContent=cells[j].on?'●':'○';}});state.moves++;updateHud();check();});cell.b=b;cells.push(cell);box.append(b);}
      [...new Set([state.level%n,(state.level*3+Math.floor(size/2)*size+Math.floor(size/2))%n,(state.level*7+n-1)%n])].forEach(i=>[i,i-size,i+size,i-1,i+1].forEach(j=>{if(j>=0&&j<n&&Math.abs(j%size-i%size)<=1)cells[j].on=!cells[j].on;}));
      cells.forEach(c=>{c.b.textContent=c.on?'●':'○';});
    } else if(mechanic==='catch'){
      let hits=0;const goal=4+Math.min(5,Math.floor(state.level/5)),target='✦';prompt.textContent='Tangkap bintang target dan abaikan umpan yang bergerak.';
      const draw=()=>{if(hits>=goal){win('Semua sinyal target berhasil ditemukan.',goal*65);return;}box.replaceChildren();for(let i=0;i<6;i++){const isTarget=i===(hits*3+state.level)%6,mark=isTarget?target:['◆','▲','■','✚','◉'][(i+state.level+hits)%5];box.append(makeButton(mark,()=>{state.moves++;if(mark===target){hits++;state.score+=55;sfx('click');}else miss('Itu umpan. Fokus pada simbol target.');updateHud();setStatus('Target '+hits+'/'+goal);draw();}));}};draw();
    } else if(mechanic==='signal'){
      const patterns=[['●','●','●','●','●','●'],['▲','▲','▲','▲','▲','▲'],['◆','◆','◆','◆','◆','◆']];const odd=(state.level-1)%6;const row=patterns[(state.level-1)%3].slice();row[odd]=row[0]==='▲'?'◆':'▲';let found=false;
      prompt.textContent='Sinyal memiliki pola dominan. Temukan satu simbol yang berbeda dari kelompoknya.';
      row.forEach((mark,i)=>box.append(makeButton(mark,()=>{state.moves++;if(i===odd&&!found){found=true;win('Sinyal anomali berhasil ditemukan.');}else miss('Sinyal itu masih bagian dari pola utama.')})));
    } else if(mechanic==='story'){
      const scenes=[['Teman membatalkan janji karena kewalahan. Respons awal?', ['Menanyakan dukungan yang ia butuhkan','Menyindirnya','Menyebarkan ceritanya'],0],['Tugas terasa besar. Langkah pertama?', ['Membaginya menjadi bagian kecil','Menghindari semua pesan','Mengerjakan semuanya tanpa jeda'],0],['Ada salah paham. Apa yang membantu?', ['Memastikan maksud sebelum menyimpulkan','Memilih pihak dari rumor','Membalas lebih keras'],0]];const s=scenes[(state.level-1)%scenes.length];question(s[0],s[1],s[2],'Pilihanmu membuka bab cerita berikutnya.');
    } else if(mechanic==='number'){
      const start=state.level+2,step=2+(state.level%4),sequence=[start,start+step,start+step*2,start+step*3];const answer=sequence[3]+step;prompt.textContent='Temukan aturan deret angka dan pilih angka berikutnya: '+sequence.join(', ')+' …';const choices=[answer,answer+step,answer-1,answer+2*step].sort(()=>Math.random()-.5);question(prompt.textContent,choices,choices.indexOf(answer),'Aturan deret berhasil ditemukan.');
    } else if(mechanic==='code'){
      const code=String((state.level*317+482)%900+100),input=[];prompt.textContent='Buka panel tiga digit. Setiap tebakan mendapat jumlah digit benar pada posisi tepat.';const display=document.createElement('strong');display.className='w-100 text-center fs-2';display.textContent='···';box.append(display);const feedback=document.createElement('p');feedback.className='w-100 text-center small';box.append(feedback);
      const check=()=>{display.textContent=input.join('').padEnd(3,'·');if(input.length===3){state.moves++;const exact=input.filter((d,i)=>d===code[i]).length;feedback.textContent='Posisi tepat: '+exact+'/3';updateHud();if(exact===3)win('Panel berhasil dibuka.',450);else{input.length=0;setStatus('Coba kombinasi lain dengan petunjuk posisi tepat.');}}};for(let d=0;d<10;d++)box.append(makeButton(String(d),()=>{if(input.length<3){input.push(String(d));check();}}));box.append(makeButton('Hapus',()=>{input.pop();display.textContent=input.join('').padEnd(3,'·');}));
    } else if(mechanic==='lock'){
      const answer=(state.level*3+1)%4,shapes=['Bulan','Daun','Bintang','Gelombang'],before=(answer+3)%4,excluded=(answer+1)%4;prompt.textContent='Kunci berurutan pada empat simbol. Petunjuk: kunci berada tepat sesudah '+shapes[before]+' dan bukan '+shapes[excluded]+'. Pilih simbol yang membuka pintu.';const choices=shapes.slice().sort(()=>Math.random()-.5);question(prompt.textContent,choices,choices.indexOf(shapes[answer]),'Urutan mekanisme kunci berhasil dipecahkan.');
    } else if(mechanic==='balance'){
      const target=35+((state.level*17)%30);let current=50;prompt.textContent='Geser palang hingga beban kiri dan kanan seimbang pada tanda target.';const meter=document.createElement('input');meter.type='range';meter.min=0;meter.max=100;meter.value=current;meter.className='form-range w-75';box.append(meter);const marker=document.createElement('span');marker.className='badge text-bg-success';marker.textContent='Target '+target;box.append(marker);listen(meter,'input',()=>{current=Number(meter.value);});box.append(makeButton('Kunci keseimbangan',()=>{state.moves++;updateHud();if(Math.abs(current-target)<=3)win('Jembatan seimbang dan aman dilewati.');else miss('Palang belum seimbang. Sesuaikan mendekati tanda target.');}));
    } else if(mechanic==='market'){
      const prices=[2,3,5],quantities=[0,0,0],budget=12+(state.level%5)*3,target=[1+state.level%3,1+(state.level+1)%3,1+(state.level+2)%3];prompt.textContent='Penuhi pesanan dengan anggaran '+budget+' koin. Atur jumlah tiap barang.';const labels=['Benih (2)','Air (3)','Kompos (5)'];const total=()=>quantities.reduce((sum,n,i)=>sum+n*prices[i],0);const status=document.createElement('strong');status.className='w-100 text-center';box.append(status);const rows=labels.map((label,i)=>{const row=document.createElement('div');row.className='d-flex align-items-center justify-content-center gap-2 w-100';const value=document.createElement('strong');value.textContent='0';row.append(document.createTextNode(label+' '),buttonText('−',()=>{quantities[i]=Math.max(0,quantities[i]-1);value.textContent=quantities[i];status.textContent='Belanja '+total()+'/'+budget;}),value,buttonText('+',()=>{if(total()+prices[i]<=budget)quantities[i]++;value.textContent=quantities[i];status.textContent='Belanja '+total()+'/'+budget;}));box.append(row);return row;});box.append(makeButton('Kirim pesanan',()=>{state.moves++;updateHud();if(quantities.every((n,i)=>n===target[i]))win('Pesanan pasar terpenuhi dengan tepat.');else miss('Periksa jumlah tiap barang pada pesanan.');}));
    } else if(mechanic==='maze'){
      const size=5,pos={x:0,y:0},goal={x:4,y:4};prompt.textContent='Capai gerbang hijau. Dinding berubah tiap level; bergerak satu petak.';const grid=[];for(let i=0;i<size*size;i++){const b=makeButton(i===0?'●':i===24?'⚑':'·',()=>{const x=i%size,y=Math.floor(i/size),distance=Math.abs(x-pos.x)+Math.abs(y-pos.y);if(distance!==1){miss('Pilih petak yang berbatasan dengan posisimu.');return;}if((x*7+y*3+state.level)%5===0&&!(x===goal.x&&y===goal.y)){miss('Petak itu tertutup semak. Cari jalan lain.');return;}const old=pos.y*size+pos.x;pos.x=x;pos.y=y;grid[old].textContent='·';b.textContent='●';state.moves++;updateHud();if(x===goal.x&&y===goal.y)win('Kamu berhasil menavigasi labirin taman.');});grid.push(b);box.append(b);}
    } else if(mechanic==='treasure'){
      const route=[(state.level+1)%3,(state.level+2)%3,state.level%3],choices=['Utara','Timur','Selatan'];let step=0;const clue=document.createElement('strong');clue.className='w-100 text-center';box.append(clue);const show=()=>{clue.textContent='Petunjuk '+(step+1)+'/3: ikuti kompas ke arah '+choices[route[step]];box.querySelectorAll('button').forEach(b=>b.remove());choices.forEach((dir,i)=>box.append(makeButton(dir,()=>{state.moves++;if(i===route[step]){step++;updateHud();if(step===route.length)win('Kamu membaca seluruh peta dan menemukan harta.');else show();}else miss('Kompas tidak mengarah ke sana. Baca petunjuk lagi.');})));};show();
    } else if(mechanic==='rescue'){
      const correct=['Amati lokasi','Amankan jalur','Bawa perlengkapan','Dampingi satwa'],order=correct.slice().sort(()=>Math.random()-.5);let step=0;prompt.textContent='Susun tindakan penyelamatan dengan memilih langkah aman dalam urutan yang tepat.';const status=document.createElement('strong');status.className='w-100 text-center';box.append(status);order.forEach((action,i)=>box.append(makeButton(action,()=>{state.moves++;if(action===correct[step]){step++;status.textContent='Langkah '+step+'/4 benar';updateHud();if(step===4)win('Tim menyelesaikan penyelamatan dengan aman.');}else miss('Urutan belum aman. Pertimbangkan langkah sebelumnya.');})));
    } else if(mechanic==='route'){
      const path=[0,1,4,5,8],cells=[];let step=0;prompt.textContent='Rancang rute melewati bintang: dari kiri atas ke kanan bawah. Petak aktif berikutnya harus bertetangga.';path.forEach((target,i)=>{const b=makeButton('☆',()=>{state.moves++;if(i===step){step++;b.textContent='★';b.classList.add('btn-success');updateHud();if(step===path.length)win('Kamu menemukan rute bintang tanpa tersesat.');}else miss('Pilih bintang berikutnya yang bersebelahan.');});cells.push(b);box.append(b);});
    } else if(mechanic==='tactics'){
      const cells=Array(9).fill(''),buttons=[];let turn='X',moves=0;prompt.textContent='Tic-tac-tactician: buat tiga simbolmu segaris sebelum lawan komputer.';const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];const check=(mark)=>lines.some(line=>line.every(i=>cells[i]===mark));
      const computer=()=>{const empty=cells.map((v,i)=>v===''?i:-1).filter(i=>i>=0);if(!empty.length)return;let pick=empty.find(i=>{cells[i]='O';const w=check('O');cells[i]='';return w;});if(pick===undefined)pick=empty.find(i=>{cells[i]='X';const w=check('X');cells[i]='';return w;});if(pick===undefined)pick=empty[(state.level+moves)%empty.length];cells[pick]='O';buttons[pick].textContent='O';buttons[pick].disabled=true;if(check('O')){cleanup.splice(0).forEach(fn=>fn());finishGame('lost',{message:'Komputer membentuk tiga simbol lebih dulu. Atur strategi dan coba lagi.'});return;}if(cells.every(Boolean))setStatus('Papan seri. Coba lagi dengan rencana baru.');};
      for(let i=0;i<9;i++)buttons.push(makeButton('·',()=>{if(cells[i]||turn!=='X')return;cells[i]='X';buttons[i].textContent='X';buttons[i].disabled=true;moves++;state.moves++;updateHud();if(check('X')){win('Taktikmu berhasil membentuk tiga simbol segaris.',350);return;}if(cells.every(Boolean)){setStatus('Papan seri. Coba lagi dengan rencana baru.');return;}turn='O';computer();turn='X';}));
    } else if(mechanic==='orbit'){
      let value=0,dir=1,hits=0;prompt.textContent='Ketuk saat orbit di zona tengah. Bernapaslah nyaman; tidak perlu menahan napas.';const meter=document.createElement('input');meter.type='range';meter.min=0;meter.max=100;meter.className='form-range w-75';meter.disabled=true;box.append(meter);const timer=setInterval(()=>{if(!state.running||state.paused)return;value+=dir*(2+Math.min(3,state.level/8));if(value>=100||value<=0)dir*=-1;meter.value=value;},45);cleanup.push(()=>clearInterval(timer));box.append(makeButton('Tandai orbit',()=>{state.moves++;if(value>38&&value<63)hits++;else miss('Tunggu sampai orbit mendekati tengah.');updateHud();setStatus('Orbit stabil '+hits+'/3');if(hits===3)win('Orbit stabil dengan ritme yang nyaman.');}));
    }
    return ()=>cleanup.forEach(fn=>fn());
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
    'pattern-pulse':initExpansionGame,'cipher-cove':initExpansionGame,'word-forge':initExpansionGame,
    'memory-trail':initExpansionGame,'maze-garden':initExpansionGame,'star-route':initExpansionGame,
    'light-weaver':initExpansionGame,'quick-catch':initExpansionGame,'echo-rhythm':initExpansionGame,
    'story-choices':initExpansionGame,'balance-bridge':initExpansionGame,'number-riddle':initExpansionGame,
    'tile-tactician':initExpansionGame,'signal-sleuth':initExpansionGame,'breath-orbit':initExpansionGame,
    'treasure-map':initExpansionGame,'logic-lock':initExpansionGame,'wildlife-rescue':initExpansionGame,'market-maker':initExpansionGame,
  };
  window.RRMiniGameDestroy = function () {
    state.running = false;
    state.paused = false;
    state.finished = true;
    cleanupCurrent();
    audio?.stopMusic?.();
  };
  }

  window.RRMiniGameBoot = bootMiniGame;
})();
