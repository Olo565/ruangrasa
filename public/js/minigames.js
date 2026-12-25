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
  const tutorialDialog = document.getElementById('game-tutorial-dialog');
  const tutorialStartBtn = document.getElementById('tutorial-start-btn');
  const tutorialTrack = document.getElementById('game-tutorial-track');
  const tutorialCaption = document.getElementById('game-tutorial-demo-caption');
  const tutorialDemoNext = document.getElementById('game-tutorial-demo-next');
  const tutorialButtons = [document.getElementById('game-how-to-play-btn'), document.getElementById('overlay-tutorial-btn')].filter(Boolean);
  const tutorialDemos = {
    'block-puzzle':[['bi-hand-index-thumb','Pilih bentuk'],['bi-grid-3x3','Letakkan di grid'],['bi-stars','Bersihkan garis']],
    'number-merge':[['bi-arrow-left-right','Geser papan'],['bi-plus-square','Gabungkan angka sama'],['bi-trophy','Kejar target']],
    sudoku:[['bi-grid-3x3','Pilih sel'],['bi-1-circle','Isi angka'],['bi-check2-square','Cek aturan']],
    minesweeper:[['bi-grid-3x3','Pilih kotak'],['bi-123','Baca angka sekitar'],['bi-flag','Tandai ranjau']],
    'memory-cards':[['bi-card','Buka kartu'],['bi-eye','Ingat gambar'],['bi-check2-circle','Cocokkan pasangan']],
    'flow-connect':[['bi-circle','Pilih titik'],['bi-bezier2','Tarik jalur'],['bi-bullseye','Sambungkan pasangan']],
    'unblock-puzzle':[['bi-arrows-move','Geser balok'],['bi-box-arrow-right','Buka lorong'],['bi-door-open','Keluarkan balok']],
    'word-search':[['bi-search','Pilih huruf awal'],['bi-cursor','Tarik ke akhir'],['bi-check2','Temukan kata']],
    'color-sort':[['bi-droplet','Pilih tabung'],['bi-arrow-down','Tuang warna'],['bi-layers','Kelompokkan warna']],
    snake:[['bi-arrow-up','Belokkan ular'],['bi-apple','Ambil makanan'],['bi-graph-up','Tumbuh dan bertahan']],
    'detektif-emosi':[['bi-search-heart','Baca petunjuk'],['bi-chat-square-text','Pertimbangkan konteks'],['bi-heart','Pilih respons']],
    'pattern-pulse':[['bi-lightbulb','Amati pola'],['bi-soundwave','Dengarkan beat'],['bi-hand-index','Ulangi urutan']],
    'cipher-cove':[['bi-shield-lock','Amati sandi'],['bi-fonts','Petakan huruf'],['bi-unlock','Buka kata asli']],
    'word-forge':[['bi-book','Baca makna'],['bi-fonts','Pilih tile huruf'],['bi-check-circle','Rangkai kata']],
    'memory-trail':[['bi-signpost','Amati jalur'],['bi-eye-slash','Ingat petak'],['bi-geo-alt','Telusuri lagi']],
    'maze-garden':[['bi-person-walking','Jelajahi taman'],['bi-key','Ambil kunci'],['bi-door-open','Buka gerbang']],
    'star-route':[['bi-send','Mulai rute'],['bi-star','Kumpulkan bintang'],['bi-flag','Capai tujuan']],
    'light-weaver':[['bi-lightbulb','Ikuti sinar'],['bi-slash-lg','Putar cermin'],['bi-bullseye','Arahkan ke target']],
    'quick-catch':[['bi-bullseye','Amati target'],['bi-lightning','Ketuk cepat'],['bi-shield-x','Hindari umpan']],
    'echo-rhythm':[['bi-music-note','Dengar beat'],['bi-circle','Amati denyut'],['bi-hand-index','Ketuk tepat']],
    'story-choices':[['bi-book-half','Baca bab'],['bi-chat-left-text','Pilih respons'],['bi-signpost-split','Lihat konsekuensi']],
    'balance-bridge':[['bi-bricks','Pilih material'],['bi-tools','Pasang penyangga'],['bi-truck','Uji beban']],
    'number-riddle':[['bi-list-ol','Amati deret'],['bi-lightbulb','Cari aturan'],['bi-calculator','Pilih jawaban']],
    'tile-tactician':[['bi-grid-3x3','Lihat ubin'],['bi-arrows-move','Geser ke ruang kosong'],['bi-check2-square','Susun target']],
    'signal-sleuth':[['bi-broadcast','Pindai ukuran'],['bi-list-check','Bandingkan bukti'],['bi-search','Verifikasi sumber']],
    'breath-orbit':[['bi-circle','Amati panduan'],['bi-arrows-expand','Tarik nyaman'],['bi-arrows-collapse','Hembus perlahan']],
    'treasure-map':[['bi-map','Selidiki petak'],['bi-compass','Baca fragmen'],['bi-gem','Verifikasi peti']],
    'logic-lock':[['bi-key','Masukkan tebakan'],['bi-list-check','Baca petunjuk'],['bi-unlock','Buka kunci']],
    'wildlife-rescue':[['bi-journal-text','Baca kondisi'],['bi-shield-heart','Amankan dan tenangkan'],['bi-tree','Evakuasi bersama penolong']],
    'market-maker':[['bi-shop','Atur rak dan harga'],['bi-truck','Terima stok'],['bi-cash-coin','Layani pelanggan']],
  };
  let tutorialStep = 0;
  function renderTutorialDemo() {
    if (!tutorialTrack || !tutorialCaption) { return; }
    const steps = tutorialDemos[slug] || [['bi-controller','Mainkan tantangan'],['bi-lightbulb','Gunakan petunjuk'],['bi-trophy','Selesaikan level']];
    tutorialTrack.replaceChildren();
    steps.forEach(function (step, index) {
      const item = document.createElement('span'); item.className = 'rr-tutorial-demo-step' + (index === tutorialStep ? ' is-active' : '');
      const icon = document.createElement('i'); icon.className = 'bi ' + step[0]; icon.setAttribute('aria-hidden', 'true');
      const label = document.createElement('small'); label.textContent = step[1]; item.append(icon, label); tutorialTrack.append(item);
      if (index < steps.length - 1) { const arrow = document.createElement('i'); arrow.className = 'bi bi-chevron-right rr-tutorial-demo-arrow'; arrow.setAttribute('aria-hidden', 'true'); tutorialTrack.append(arrow); }
    });
    tutorialCaption.textContent = steps[tutorialStep][1];
    if (tutorialDemoNext) { tutorialDemoNext.innerHTML = tutorialStep === steps.length - 1 ? '<i class="bi bi-arrow-repeat me-1"></i>Ulang demo' : '<i class="bi bi-play-circle me-1"></i>Lihat langkah berikutnya'; }
  }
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
    sessionRequest: null,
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
      '</strong><span class="small text-muted">' + diffLabel + ' · ' + outcomeLabel +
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
    if (typeof state.cleanupFn === 'function') {
      state.cleanupFn();
      state.cleanupFn = null;
    }
    state.pauseHandler = null;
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
    if (Array.isArray(extra?.stats)) { stats.push(...extra.stats); }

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

    if (!state.sessionToken && state.sessionRequest) {
      const pendingSession = state.sessionRequest;
      state.sessionToken = await pendingSession;
      if (state.sessionRequest === pendingSession) { state.sessionRequest = null; }
    }
    if (!state.sessionToken) {
      if (overlaySaveStatus && saveUrl) {
        overlaySaveStatus.textContent = 'Sesi skor tidak tersedia. Hasil sesi ini belum tersimpan.';
        overlaySaveStatus.className = 'small mb-3 text-muted';
      }
      return;
    }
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
    if (gameFocusTimer) { window.clearTimeout(gameFocusTimer); gameFocusTimer = null; }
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

  let gameFocusTimer = null;
  function focusGameViewportOnMobile() {
    if (!window.matchMedia('(max-width: 767px)').matches) { return; }
    const viewport = document.getElementById('game-viewport');
    if (!viewport) { return; }
    const margin = Number.parseFloat(window.getComputedStyle(viewport).scrollMarginTop) || 80;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const alignBoard = (behavior) => {
      const top = viewport.getBoundingClientRect().top + window.scrollY - margin;
      window.scrollTo({ top: Math.max(0, top), behavior });
    };
    window.requestAnimationFrame(() => alignBoard(reducedMotion ? 'auto' : 'smooth'));
    if (gameFocusTimer) { window.clearTimeout(gameFocusTimer); }
    gameFocusTimer = window.setTimeout(() => {
      gameFocusTimer = null;
      if (state.running && !state.paused && viewport.getBoundingClientRect().top > window.innerHeight * .45) {
        alignBoard('auto');
      }
    }, 700);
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
      focusGameViewportOnMobile();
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
    const sessionRequest = requestSession();
    state.sessionRequest = sessionRequest;
    state.sessionToken = await sessionRequest;
    if (state.sessionRequest === sessionRequest) { state.sessionRequest = null; }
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
  tutorialButtons.forEach(function (button) { button.addEventListener('click', function () {
    sfx('click');
    if (state.running && !state.paused) { togglePause(); }
    tutorialStep = 0; renderTutorialDemo();
    if (typeof tutorialDialog?.showModal === 'function') tutorialDialog.showModal();
    else if (tutorialDialog) tutorialDialog.setAttribute('open', '');
  }); });
  tutorialDialog?.querySelectorAll('[data-tutorial-close]').forEach(function (button) {
    button.addEventListener('click', function () { tutorialDialog.close?.(); tutorialDialog.removeAttribute('open'); });
  });
  tutorialDemoNext?.addEventListener('click', function () {
    const steps = tutorialDemos[slug] || [['bi-controller','Mainkan tantangan'],['bi-lightbulb','Gunakan petunjuk'],['bi-trophy','Selesaikan level']];
    tutorialStep = (tutorialStep + 1) % steps.length; renderTutorialDemo(); sfx('click');
  });
  tutorialStartBtn?.addEventListener('click', function () {
    tutorialDialog?.close?.(); tutorialDialog?.removeAttribute('open'); sfx('click');
    if (state.paused) togglePause();
    else if (!state.running || state.finished) startGame(state.level);
  });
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
    // Number merge needs enough room for a player to build a stable merge
    // chain; the prior 110-move cap could end an easy run before 256 appeared.
    const moveLimit = levelScale(160, 140, 120);
    const TARGET = state.difficulty === 'sulit' ? Math.min(8192, 2048 * Math.pow(2, Math.floor((state.level - 1) / 5))) : (state.difficulty === 'mudah' ? Math.min(2048, 256 * Math.pow(2, Math.floor((state.level - 1) / 4))) : Math.min(4096, 1024 * Math.pow(2, Math.floor((state.level - 1) / 4))));
    let achievedTarget = false;
    let hintCells = new Set();
    const moveHistory = [];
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
      const previous = { grid: grid.map(function (row) { return row.slice(); }), score: state.score, moves: state.moves, achievedTarget: achievedTarget };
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
      moveHistory.push(previous);
      if (moveHistory.length > 20) { moveHistory.shift(); }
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

    addControlButton('Undo', 'bi-arrow-counterclockwise', function () {
      const previous = moveHistory.pop();
      if (!previous) { setStatus('Belum ada geseran yang bisa dibatalkan.'); return; }
      for (let r = 0; r < N; r++) { grid[r] = previous.grid[r].slice(); }
      state.score = previous.score;
      state.moves = previous.moves;
      achievedTarget = previous.achievedTarget;
      updateHud();
      render();
      setStatus('Geseran terakhir dibatalkan. Papan dan skor kembali ke keadaan sebelumnya.');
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
    const baseBlanks = ({ pemula: 28, mudah: 34, sedang: 40, sulit: 46, ahli: 52 })[state.difficulty] || 34;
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
    let selectedDigit = 0;
    let notesMode = false;
    const notes = Array.from({ length: 9 }, function () { return Array.from({ length: 9 }, function () { return new Set(); }); });
    const history = [];
    function snapshot() {
      history.push({ puzzle: puzzle.map(function (row) { return row.slice(); }), notes: notes.map(function (row) { return row.map(function (set) { return Array.from(set); }); }), score: state.score, moves: state.moves });
      if (history.length > 100) { history.shift(); }
    }
    function undo() {
      const previous = history.pop();
      if (!previous) { setStatus('Belum ada langkah yang dapat diurungkan.'); return; }
      previous.puzzle.forEach(function (row, r) { row.forEach(function (value, c) { puzzle[r][c] = value; }); });
      previous.notes.forEach(function (row, r) { row.forEach(function (values, c) { notes[r][c] = new Set(values); }); });
      state.score = previous.score;
      state.moves = previous.moves;
      updateHud();
      render();
      setStatus('Langkah terakhir diurungkan.');
    }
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
      snapshot();
      puzzle[target[0]][target[1]] = solution[target[0]][target[1]];
      notes[target[0]][target[1]].clear();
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
      snapshot();
      if (notesMode && val !== 0) {
        if (puzzle[r][c] !== 0) { puzzle[r][c] = 0; }
        if (notes[r][c].has(val)) { notes[r][c].delete(val); } else { notes[r][c].add(val); }
        state.moves++;
        updateHud();
        render();
        return;
      }
      puzzle[r][c] = val;
      notes[r][c].clear();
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
      finishGame('won', { message: 'Selamat! Papan Sudoku 9×9 selesai sempurna.' });
    }

    function render() {
      gridEl.innerHTML = '';
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          const val = puzzle[r][c];
          const sameUnit = selected && (selected[0] === r || selected[1] === c || (Math.floor(selected[0] / 3) === Math.floor(r / 3) && Math.floor(selected[1] / 3) === Math.floor(c / 3)));
          const sameDigit = Boolean(selectedDigit && val === selectedDigit);
          const selectedValue = selected && puzzle[selected[0]][selected[1]];
          const conflict = Boolean(val && ((selectedValue && val === selectedValue && sameUnit && !(selected[0] === r && selected[1] === c)) || hasConflict(r, c, val)));
          const cell = document.createElement('button');
          cell.type = 'button';
          cell.className = 'sdk-cell' +
            (c === 2 || c === 5 ? ' b-right' : '') +
            (r === 2 || r === 5 ? ' b-bottom' : '') +
            (given[r][c] ? ' is-given' : '') +
            (sameUnit ? ' is-peer' : '') +
            (sameDigit ? ' is-same-digit' : '') +
            (selected && selected[0] === r && selected[1] === c ? ' is-selected' : '') +
            (conflict || (val && !given[r][c] && val !== solution[r][c]) ? ' is-error' : '');
          cell.setAttribute('aria-label', 'Baris ' + (r + 1) + ', kolom ' + (c + 1) + (val ? ', angka ' + val : ', kosong'));
          if (val) { cell.textContent = String(val); }
          else if (notes[r][c].size) {
            const pencil = document.createElement('span');
            pencil.className = 'sdk-notes';
            for (let n = 1; n <= 9; n++) {
              const mark = document.createElement('span');
              mark.textContent = notes[r][c].has(n) ? String(n) : '';
              pencil.append(mark);
            }
            cell.append(pencil);
          }
          cell.addEventListener('click', function () {
            selected = [r, c];
            if (puzzle[r][c]) { selectedDigit = puzzle[r][c]; }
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
      let holdTimer = null;
      let longPressed = false;
      k.addEventListener('click', function () { selectedDigit = n; setValue(n); render(); });
      k.addEventListener('pointerdown', function () {
        longPressed = false;
        holdTimer = window.setTimeout(function () { longPressed = true; selectedDigit = n; render(); setStatus('Semua angka ' + n + ' pada papan disorot.'); }, 450);
      });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (name) {
        k.addEventListener(name, function () { if (holdTimer) { window.clearTimeout(holdTimer); holdTimer = null; } });
      });
      k.addEventListener('click', function (event) { if (longPressed) { event.preventDefault(); event.stopImmediatePropagation(); longPressed = false; } }, true);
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

    let notesBtn;
    notesBtn = addControlButton('Catatan: Mati', 'bi-pencil', function () {
      const button = notesBtn;
      notesMode = !notesMode;
      button.innerHTML = '<i class="bi bi-pencil me-1"></i>Catatan: ' + (notesMode ? 'Aktif' : 'Mati');
      button.classList.toggle('is-active', notesMode);
      button.setAttribute('aria-pressed', String(notesMode));
      setStatus(notesMode ? 'Mode catatan aktif. Pilih kotak kosong lalu tambahkan kandidat.' : 'Mode angka utama aktif.');
    });
    notesBtn.setAttribute('aria-pressed', 'false');
    addControlButton('Undo', 'bi-arrow-counterclockwise', undo);
    addControlButton('Hapus', 'bi-eraser', function () { setValue(0); });

    render();
    setStatus('Pilih kotak kosong lalu isi angka 1–9.');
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
    const stopDrawing = function () { drawing = false; };
    window.addEventListener('pointerup', stopDrawing);

    render();
    setStatus('Seret dari titik berwarna menuju pasangannya (' + lv.pairs.length + ' pasangan).');
    return function () { window.removeEventListener('pointerup', stopDrawing); };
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
    const mechanic = mechanics[slug], cleanup = [], timeouts = new Set(), previousPauseHandler = state.pauseHandler;
    // Re-rendered game boards create and discard many short-lived buttons. Keep
    // their handlers owned by one session signal instead of retaining a cleanup
    // closure for every discarded DOM node until the level ends.
    const listenerController = new AbortController();
    cleanup.push(() => listenerController.abort());
    const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: listenerController.signal });
    const later = (fn, delay) => { let id;id=window.setTimeout(()=>{timeouts.delete(id);if(state.paused){later(fn,160);return;}if(state.running&&!state.finished)fn();},delay);timeouts.add(id);return id; };
    const makeButton = (label, fn) => { const b=document.createElement('button');b.type='button';b.className='btn btn-light border m-1 px-3 py-2';b.textContent=label;listen(b,'click',fn);return b; };
    const buttonText = makeButton;
    const box=document.createElement('div');box.className='d-flex flex-wrap justify-content-center align-items-center gap-2 p-3';
    const prompt=document.createElement('p');prompt.className='text-center w-100 text-muted';
    const heading=document.createElement('h2');heading.className='rr-h h4 text-center w-100';heading.textContent=root.dataset.gameTitle+' · Tantangan '+state.level;
    boardEl.replaceChildren(heading,prompt,box);
    const win=(message,bonus,stats)=>{state.score+=bonus||Math.max(150,500-state.moves*15);updateHud();timeouts.forEach(id=>window.clearTimeout(id));timeouts.clear();cleanup.splice(0).forEach(fn=>fn());finishGame('won',{message,stats});};
    const miss=(message)=>{state.moves++;state.score=Math.max(0,state.score-12);updateHud();setStatus(message||'Belum tepat. Coba strategi lain.');sfx('hint');};
    const question=(text,choices,correct,message)=>{prompt.textContent=text;let done=false;choices.forEach((choice,index)=>box.append(makeButton(String(choice),function(){if(done)return;if(index===correct){done=true;state.moves++;updateHud();win(message);}else miss('Belum cocok dengan petunjuk. Coba lagi.');})));};

    if(mechanic==='sequence'){
      const symbols=['✦','◉','⬟','●','◆','▲'];
      const length=Math.min(3+Math.ceil(state.level/3),9),pattern=Array.from({length},(_,i)=>(i*3+state.level*5+Math.floor(i/2))%symbols.length),reverse=state.level%3===0,expected=reverse?pattern.slice().reverse():pattern;
      const display=document.createElement('strong');display.className='rr-sequence-display';display.setAttribute('aria-live','polite');box.append(display);
      prompt.textContent=reverse?'Amati pola cahaya, lalu ulangi dalam urutan terbalik.':'Amati pola cahaya yang menyala, lalu ulangi dengan urutan yang sama.';
      let pos=0,input=[],accept=false;
      const show=()=>{if(!state.running||state.paused)return;if(pos<pattern.length){display.textContent=symbols[pattern[pos++]];sfx('click');later(()=>{display.textContent='·';later(show,180);},500);}else{accept=true;display.textContent='Giliranmu';symbols.forEach((s,i)=>box.append(makeButton(s,()=>{if(!accept)return;state.moves++;if(i!==expected[input.length]){accept=false;input=[];miss('Urutan belum cocok. Perhatikan pola sekali lagi.');later(()=>{accept=true;display.textContent='Coba lagi';},400);return;}input.push(i);updateHud();if(input.length===expected.length){accept=false;win('Pola '+(reverse?'terbalik ':'')+'berhasil kamu ingat.',expected.length*35); } })));}};
      later(show,500);
    } else if(mechanic==='trail'){
      const size=5,length=Math.min(5+Math.floor((state.level-1)/2),12),cells=[];let input=[];
      let seed=(state.level*7919+104729)%2147483647;const random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
      const adjacent=i=>[i%size?i-1:-1,i%size<size-1?i+1:-1,i>=size?i-size:-1,i<size*(size-1)?i+size:-1].filter(n=>n>=0);
      let path=[];for(let attempt=0;attempt<40&&path.length<length;attempt++){const candidate=[Math.floor(random()*size*size)];while(candidate.length<length){const next=adjacent(candidate[candidate.length-1]).filter(i=>!candidate.includes(i));if(!next.length)break;candidate.push(next[Math.floor(random()*next.length)]);}if(candidate.length===length)path=candidate;}if(path.length<length){const fallback=Array.from({length:size},(_,row)=>Array.from({length:size},(_,column)=>row*size+(row%2?size-1-column:column))).flat();path=fallback.slice(0,length);}
      prompt.textContent='Amati jalur petak yang menyala. Setelah papan meredup, ulangi urutan persis dari titik awal. Jalur berbeda di setiap level.';
      for(let i=0;i<size*size;i++){const b=makeButton('·',()=>{if(input.length>=path.length)return;state.moves++;if(i!==path[input.length]){input=[];cells.forEach(c=>{c.disabled=false;c.textContent='·';c.classList.remove('is-recalled');});miss('Urutan terputus. Amati kembali jalur sebelum mencoba lagi.');return;}input.push(i);b.disabled=true;b.textContent=String(input.length);b.classList.add('is-recalled');updateHud();if(input.length===path.length)win('Seluruh '+path.length+' titik diingat dengan benar.',path.length*35);});b.className='rr-trail-cell';cells.push(b);box.append(b);}
      path.forEach((idx,n)=>later(()=>{if(state.running&&!state.paused){cells[idx].textContent=String(n+1);cells[idx].classList.add('is-preview');later(()=>{cells[idx].textContent='·';cells[idx].classList.remove('is-preview');},460);}},600+n*560));
    } else if(mechanic==='rhythm'){
      let beats=0,good=0,combo=0,bestCombo=0,last=performance.now(),grade='Siap?';const total=8,period=900;prompt.textContent='ECHO RHYTHM · Dengarkan ketukan, lalu tekan tombol saat denyut cahaya mencapai pusat. Selesaikan delapan beat.';
      const stage=document.createElement('div');stage.className='rr-rhythm-stage';const ring=document.createElement('div');ring.className='rr-rhythm-ring';ring.innerHTML='<span></span>';const feedback=document.createElement('strong');feedback.className='rr-rhythm-grade';const counter=document.createElement('small');counter.className='rr-rhythm-counter';stage.append(ring,feedback,counter);box.append(stage);feedback.textContent=grade;
      let pauseAt=0;state.pauseHandler=paused=>{if(paused)pauseAt=performance.now();else if(pauseAt){last+=performance.now()-pauseAt;pauseAt=0;}};const tick=setInterval(()=>{if(!state.running||state.paused||state.finished)return;const elapsed=performance.now()-last,phase=(elapsed%period)/period;ring.style.setProperty('--pulse',String(.68+Math.abs(Math.sin(phase*Math.PI))* .35));if(elapsed>=period){last+=period;sfx('click');}},35);cleanup.push(()=>clearInterval(tick));
      box.append(makeButton('Ketuk beat',()=>{if(beats>=total)return;const phase=(performance.now()-last)%period,offset=Math.abs(phase-period*.58);beats++;state.moves++;let label;if(offset<75){label='PERFECT';good++;combo++;state.score+=110+combo*6;}else if(offset<145){label='GREAT';good++;combo++;state.score+=75+combo*4;}else if(offset<245){label='GOOD';good++;combo=0;state.score+=40;}else{label='MISS';combo=0;state.score=Math.max(0,state.score-8);}bestCombo=Math.max(bestCombo,combo);feedback.textContent=label;feedback.dataset.grade=label.toLowerCase();counter.textContent='Beat '+beats+'/'+total+' · combo '+combo+' · terbaik '+bestCombo;updateHud();sfx(label==='MISS'?'hint':'click');setStatus(label==='MISS'?'Sedikit meleset. Tunggu ketukan berikutnya.':label==='PERFECT'?'Tepat di pusat beat.':label+' · lanjutkan ritmenya.');if(beats===total){if(good>=5)win('Rangkaian ritme selesai · '+good+' ketukan tepat · combo terbaik '+bestCombo+'.',Math.max(150,state.score));else finishGame('lost',{message:'Rangkaian selesai dengan '+good+' ketukan tepat. Coba lagi dan dengarkan jarak antarbeat.'});}}));
    } else if(mechanic==='word'){
      const entries=[['JEDA','Berhenti sejenak sebelum melanjutkan.'],['RASA','Sinyal dari pengalaman dan tubuh.'],['PEDULI','Memberi perhatian dengan hormat.'],['TENANG','Keadaan nyaman tanpa terburu-buru.'],['TUMBUH','Berkembang sedikit demi sedikit.'],['HARAPAN','Keyakinan bahwa langkah baik masih mungkin.'],['BERANI','Mencoba meski belum merasa yakin.'],['SABAR','Memberi waktu pada proses.'],['SYUKUR','Mengenali hal yang bermakna.'],['DAMAI','Rasa tenteram dalam keadaan kini.']];const [word,meaning]=entries[(state.level-1)%entries.length];let answer='',tiles=[],selected=[];
      prompt.textContent='WORD FORGE · Rangkai huruf menjadi kata yang sesuai makna. Ketuk huruf satu per satu; gunakan Undo untuk memperbaiki susunan.';const meaningCard=document.createElement('div');meaningCard.className='rr-word-clue';meaningCard.textContent=meaning;const output=document.createElement('strong');output.className='rr-word-answer';output.setAttribute('aria-live','polite');const rack=document.createElement('div');rack.className='rr-word-rack';const controls=document.createElement('div');controls.className='d-flex justify-content-center gap-2 w-100';box.append(meaningCard,output,rack,controls);
      const render=()=>{output.textContent=answer||'Pilih huruf untuk menyusun kata';rack.replaceChildren();tiles.forEach((tile,index)=>{const b=makeButton(tile.letter,()=>{if(tile.used)return;selected.push(index);tile.used=true;answer=selected.map(i=>tiles[i].letter).join('');state.moves++;updateHud();renderAnswer();if(answer.length===word.length){if(answer===word)win('Kata “'+word+'” berhasil dirangkai.',Math.max(180,420-state.moves*8));else setStatus('Susunan belum membentuk kata bermakna. Gunakan undo untuk memperbaikinya.');}});b.className='rr-word-tile';b.disabled=tile.used;rack.append(b);});};const renderAnswer=()=>{output.textContent=answer||'Pilih huruf untuk menyusun kata';};
      const shuffle=()=>{tiles=word.split('').map(letter=>({letter,used:false}));selected=[];answer='';for(let i=tiles.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[tiles[i],tiles[j]]=[tiles[j],tiles[i]];}if(tiles.map(t=>t.letter).join('')===word)tiles.reverse();render();};
      controls.append(makeButton('Undo huruf',()=>{const index=selected.pop();if(index===undefined)return;tiles[index].used=false;answer=selected.map(i=>tiles[i].letter).join('');render();}),makeButton('Acak ulang',shuffle));shuffle();
    } else if(mechanic==='lights'){
      const size=5,cells=[],mirrorIndex=2*size+1,wanted=state.level%2?'\\':'/',targetIndex=state.level%2?3*size+1:size+1;let solved=false;
      prompt.textContent='Putar cermin utama agar sinar dari sumber membelok menuju prisma tujuan. Sinar akan disimulasikan di papan.';
      const board=document.createElement('div');board.className='rr-light-board';box.append(board);
      for(let i=0;i<size*size;i++){const cell=makeButton('·',()=>{});cell.className='rr-light-cell';cell.dataset.index=String(i);cells.push(cell);board.append(cell);}
      const mirrors=[mirrorIndex,1*size+3,3*size+3],blocked=new Set([2*size+3,4*size+1]);
      cells.forEach((cell,i)=>{if(i===0*size+0){cell.textContent='◉';cell.classList.add('is-source');cell.setAttribute('aria-label','Sumber cahaya');}else if(mirrors.includes(i)){cell.textContent=i===mirrorIndex?'╲':'╱';cell.classList.add('is-mirror');cell.setAttribute('aria-label',i===mirrorIndex?'Cermin utama, ketuk untuk memutar':'Cermin');listen(cell,'click',()=>{if(i===mirrorIndex){cell.dataset.angle=cell.dataset.angle==='/'?'\\':'/';cell.textContent=cell.dataset.angle==='/'?'╱':'╲';state.moves++;updateHud();trace();}});}else if(blocked.has(i)){cell.textContent='■';cell.classList.add('is-obstacle');cell.setAttribute('aria-label','Penghalang');}else{cell.setAttribute('aria-label','Jalur cahaya');}});
      cells[mirrorIndex].dataset.angle=wanted==='/'?'\\':'/';cells[mirrorIndex].textContent=cells[mirrorIndex].dataset.angle==='/'?'╱':'╲';
      cells[targetIndex].textContent='◎';cells[targetIndex].classList.add('is-target');cells[targetIndex].setAttribute('aria-label','Target cahaya');
      const trace=()=>{cells.forEach(c=>c.classList.remove('is-lit'));let x=0,y=2,dir='E',steps=0;const seen=new Set();while(steps++<size*size*3){const key=x+','+y+','+dir;if(seen.has(key))break;seen.add(key);const idx=y*size+x;if(idx===targetIndex){cells[idx].classList.add('is-lit');if(!solved){solved=true;later(()=>win('Sinar berhasil dipantulkan tepat ke target.',Math.max(150,500-state.moves*12)),450);}break;}if(blocked.has(idx))break;if(mirrors.includes(idx)){cells[idx].classList.add('is-lit');const slash=idx===mirrorIndex?cells[idx].dataset.angle:'/';if(slash==='/')dir=dir==='E'?'N':dir==='W'?'S':dir==='N'?'E':'W';else dir=dir==='E'?'S':dir==='W'?'N':dir==='N'?'W':'E';}else cells[idx].classList.add('is-lit');if(dir==='E')x++;else if(dir==='W')x--;else if(dir==='N')y--;else y++;if(x<0||x>=size||y<0||y>=size)break;}};
      trace();
    } else if(mechanic==='catch'){
      let hits=0,attempts=0,started=0,mode='timed',ended=false,tick=null,moveTimer=null,round=0,combo=0,lives=3,targetIndex=-1,powerIndex=-1;const goal=4+Math.min(5,Math.floor(state.level/5));
      prompt.textContent='QUICK CATCH · Tangkap sasaran yang bergerak sebelum berpindah. Hindari umpan dan rebut kilat bonus untuk memulihkan satu nyawa.';
      const arena=document.createElement('div');arena.className='rr-catch-arena';const header=document.createElement('div');header.className='rr-catch-hud';const counter=document.createElement('strong');const reaction=document.createElement('span');header.append(counter,reaction);box.append(header,arena);
      const modes=document.createElement('div');modes.className='d-flex justify-content-center gap-2 w-100';box.append(modes);
      const targets=Array.from({length:9},(_,i)=>{const b=makeButton('·',()=>{});b.classList.add('rr-catch-tile');arena.append(b);return b;});
      const refreshHud=()=>{counter.textContent=(mode==='timed'?hits+' tertangkap · '+Math.max(0,30-state.seconds)+' dtk':hits+'/'+goal+' sasaran')+' · combo '+combo+' · nyawa '+lives;updateHud();};
      const finish=(outcome='completed')=>{if(ended)return;ended=true;if(moveTimer)clearTimeout(moveTimer);if(tick)clearInterval(tick);if(outcome==='won')finishGame('won',{message:'Target level tercapai · '+hits+' sasaran dari '+attempts+' ketukan · combo terbaik '+state.score+'.'});else if(outcome==='lost')finishGame('lost',{message:'Nyawa habis setelah '+hits+' sasaran tertangkap. Amati posisi dan abaikan simbol umpan.'});else finishGame('completed',{message:'Sesi 30 detik selesai · '+hits+' sasaran berhasil ditangkap dari '+attempts+' ketukan.'});};
      const scheduleMove=()=>{if(moveTimer)clearTimeout(moveTimer);if(!started||ended||state.paused)return;moveTimer=setTimeout(()=>{if(ended||state.paused)return;lives--;combo=0;reaction.textContent='Sasaran lolos · −1 nyawa';refreshHud();if(lives<=0){finish('lost');return;}draw();},Math.max(520,1050-Math.min(400,state.level*28)));};
      state.pauseHandler=paused=>{if(paused){if(moveTimer)clearTimeout(moveTimer);moveTimer=null;}else scheduleMove();};
      const draw=()=>{if(ended)return;round++;targetIndex=(state.level*3+round*5+Math.floor(Math.random()*9))%9;powerIndex=round%4===0?(targetIndex+4+round)%9:-1;const decoys=new Set([(targetIndex+2+round)%9,(targetIndex+5+state.level+round)%9]);if(powerIndex===targetIndex)powerIndex=(powerIndex+3)%9;targets.forEach((b,i)=>{const targetHere=i===targetIndex,powerHere=i===powerIndex,decoy=decoys.has(i);b.disabled=false;b.textContent=targetHere?'✦':powerHere?'⚡':decoy?['◆','▲','◉'][i%3]:'·';b.classList.toggle('is-target',targetHere);b.classList.toggle('is-decoy',decoy);b.classList.toggle('is-power',powerHere);b.setAttribute('aria-label',targetHere?'Sasaran bergerak':powerHere?'Bonus pemulihan':decoy?'Umpan, jangan disentuh':'Ruang kosong');b.onclick=()=>{if(ended||state.paused)return;attempts++;state.moves++;if(targetHere){hits++;combo++;const elapsed=Math.max(150,Math.round(performance.now()-started));state.score+=Math.max(25,130-Math.floor(elapsed/12))+combo*8;reaction.textContent='Respons '+elapsed+' ms · tepat';sfx('click');}else if(powerHere){lives=Math.min(5,lives+1);combo=0;state.score+=35;reaction.textContent='Bonus · +1 nyawa';sfx('win');}else{lives--;combo=0;state.score=Math.max(0,state.score-15);reaction.textContent=decoy?'Umpan · −1 nyawa':'Terlambat · −1 nyawa';sfx('hint');}refreshHud();setStatus(targetHere?'Tepat sasaran. Posisi berikutnya segera muncul.':powerHere?'Bonus pemulihan tertangkap.':decoy?'Itu umpan. Fokus pada cahaya bintang.':'Sasaran sudah berpindah.');if(mode==='endless'&&hits>=goal){finish('won');return;}if(lives<=0){finish('lost');return;}draw();};});
        scheduleMove();};
      const start=selected=>{mode=selected;started=performance.now();modes.hidden=true;lives=3;hits=0;attempts=0;combo=0;round=0;counter.textContent=selected==='timed'?'0 tertangkap · 30 dtk · nyawa 3':'0/'+goal+' sasaran · nyawa 3';draw();if(selected==='timed'){tick=setInterval(()=>{if(state.running&&!state.paused&&!ended&&state.seconds>=30)finish('completed');},200);cleanup.push(()=>clearInterval(tick));}};
      modes.append(makeButton('Mode 30 detik',()=>start('timed')),makeButton('Mode level',()=>start('endless')));draw();
    } else if(mechanic==='signal'){
      const sourceCount=4,channels=Array.from({length:6},(_,index)=>{const base=(state.level*13+index*17+31)%31;return {index,frequency:2+(base%5),direction:['N','E','S','W'][(base+index)%4],strength:30+(base*7)%65,drift:(base*3+index)%4};}),target=(state.level*5+2)%channels.length;channels[target].frequency=3+(state.level%3);channels[target].direction=['N','E','S','W'][(state.level+1)%4];channels[target].strength=52+(state.level*7)%18;channels[target].drift=0;channels.forEach(channel=>{if(channel.index!==target&&channel.frequency===(3+(state.level%3))&&channel.direction===['N','E','S','W'][(state.level+1)%4]&&channel.strength>=50+(state.level%3)*5&&channel.drift===0)channel.drift=1;});let scans=0,selected=-1,confirmed=false;
      prompt.textContent='SIGNAL SLEUTH · Analisis spektrum, arah, dan kestabilan beberapa kanal. Gunakan pemindaian untuk membuka bukti, lalu pilih sumber yang memenuhi semua syarat.';
      const caseCard=document.createElement('section');caseCard.className='rr-signal-case';caseCard.innerHTML='<div class="rr-signal-case-head"><span class="rr-signal-radar"><i class="rr-signal-sweep"></i></span><div><small>BERKAS SINYAL</small><strong>Stasiun '+String(state.level).padStart(2,'0')+'</strong><span>Sumber tidak dikenal · '+sourceCount+' pemindaian tersisa</span></div></div><div class="rr-signal-criteria"></div><div class="rr-signal-evidence"></div><div class="rr-signal-channels"></div><div class="rr-signal-actions"></div>';box.replaceChildren(caseCard);
      const criteria=caseCard.querySelector('.rr-signal-criteria'),evidence=caseCard.querySelector('.rr-signal-evidence'),channelList=caseCard.querySelector('.rr-signal-channels'),actions=caseCard.querySelector('.rr-signal-actions'),cardButtons=[];const frequency=3+(state.level%3),direction=['N','E','S','W'][(state.level+1)%4],minStrength=50+(state.level%3)*5;
      [['Spektrum',frequency+' MHz'],['Arah',direction],['Kekuatan','≥ '+minStrength],['Stabilitas','Drift 0']].forEach(([label,value])=>{const item=document.createElement('div');item.className='rr-signal-rule';item.innerHTML='<span>'+label+'</span><strong>'+value+'</strong>';criteria.append(item);});
      const properties=[['Spektrum','frequency',value=>value+' MHz'],['Arah','direction',value=>value],['Kekuatan','strength',value=>value+'%'],['Drift','drift',value=>'+'+value]];
      const recordScan=()=>{if(scans>=sourceCount||confirmed)return;const [label,key,format]=properties[scans];scans++;state.moves++;updateHud();const rows=channels.map(c=>'<span>K'+String(c.index+1).padStart(2,'0')+' <strong>'+format(c[key])+'</strong></span>').join('');evidence.innerHTML='<div class="rr-signal-scan"><i class="bi bi-broadcast-pin"></i><span><strong>Scan '+scans+' · '+label+'</strong><small>'+rows+'</small></span></div>'+evidence.innerHTML;render();setStatus('Pindaian '+label.toLowerCase()+' membuka data untuk seluruh kanal. Cocokkan dengan kriteria sumber.');};
      const render=()=>{channelList.replaceChildren();cardButtons.length=0;channels.forEach(c=>{const button=makeButton('',()=>{selected=c.index;cardButtons.forEach(item=>{const active=Number(item.dataset.channel)===selected;item.classList.toggle('is-selected',active);item.querySelector('.rr-signal-channel-state').textContent=active?'Dipilih':'Tandai';});actions.querySelector('[data-confirm]').disabled=confirmed;});button.className='rr-signal-channel';button.dataset.channel=String(c.index);const known=properties.slice(0,scans).map(([,key,format])=>format(c[key])).join(' · ');button.innerHTML='<span class="rr-signal-channel-icon"><i class="bi bi-reception-4"></i></span><span class="rr-signal-channel-copy"><strong>Kanal '+String(c.index+1).padStart(2,'0')+'</strong><small>'+(known||'Data pengukuran terkunci')+'</small></span><span class="rr-signal-channel-state">'+(selected===c.index?'Dipilih':'Tandai')+'</span>';if(selected===c.index)button.classList.add('is-selected');cardButtons.push(button);channelList.append(button);});const scanButton=actions.querySelector('[data-scan]'),confirmButton=actions.querySelector('[data-confirm]');scanButton.disabled=scans>=sourceCount||confirmed;scanButton.querySelector('span').textContent='Pindai data · '+Math.max(0,sourceCount-scans)+' tersisa';confirmButton.disabled=selected<0||confirmed;};
      const scan=makeButton('',recordScan);scan.className='btn btn-soft';scan.dataset.scan='1';scan.innerHTML='<i class="bi bi-radar me-1"></i><span></span>';const confirm=makeButton('Konfirmasi sumber',()=>{if(selected<0||confirmed)return;confirmed=true;state.moves++;updateHud();const c=channels[selected],valid=c.index===target&&c.frequency===frequency&&c.direction===direction&&c.strength>=minStrength&&c.drift===0;cardButtons[selected].classList.add(valid?'is-correct':'is-incorrect');if(valid){state.score+=Math.max(160,470-state.moves*22+scans*15);win('Sumber terverifikasi dari hasil pengukuran empat ciri.',state.score,[{label:'Kanal',value:'Kanal '+String(selected+1).padStart(2,'0')},{label:'Pemindaian',value:scans+'/'+sourceCount},{label:'Akurasi',value:'4 ciri cocok'}]);}else{const found=[c.frequency===frequency,c.direction===direction,c.strength>=minStrength,c.drift===0].filter(Boolean).length;finishGame('lost',{message:'Kanal itu hanya memenuhi '+found+'/4 ciri. Sumber tetap tersembunyi; gunakan data scan untuk menyaring kandidat sebelum konfirmasi.'});}});confirm.dataset.confirm='1';actions.append(scan,confirm);render();
    } else if(mechanic==='story'){
      const names=['Rani','Damar','Sita','Arga','Naya','Bima'],name=names[(state.level-1)%names.length],stories=[
        {open:name+' membatalkan rencana belajar bersama. Ia mengirim pesan: “Maaf, hari ini rasanya penuh sekali.” Apa yang kamu balas?',choices:[['Tanya hal kecil apa yang bisa membantu, lalu beri ruang.',2],['Katakan kamu kecewa dan ajak bicara saat ia siap.',1],['Balas singkat dengan sindiran agar ia tahu kamu kesal.',-1]],follow:{2:'Ia menjelaskan bahwa banyak hal datang bersamaan dan merasa didengarkan.',1:'Ia mengerti kamu kecewa. Kalian sepakat bicara lebih tenang besok.','-1':'Ia berhenti membalas. Kamu belum tahu apa yang sedang ia hadapi.'},ending:{2:'Kalian menyusun rencana baru yang terasa ringan bagi kalian berdua.',1:'Kalian membuat janji ulang dan menyampaikan kebutuhan masing-masing.','-1':'Percakapan merenggang. Kamu masih bisa membuka obrolan dengan jujur nanti.'}},
        {open:name+' terlihat murung setelah rapat kelompok, tetapi berkata, “Aku tidak apa-apa.” Bagaimana kamu menanggapi?',choices:[['Tawarkan menemani tanpa memaksa ia bercerita.',2],['Tanyakan langsung apakah ia ingin membahas rapat.',1],['Anggap ia baik-baik saja dan segera pergi.',-1]],follow:{2:'Ia belum ingin bercerita, tetapi menerima tawaran duduk sebentar.',1:'Ia bercerita sedikit tentang pendapatnya yang terlewat.','-1':'Ia pulang sendiri dan merasa tidak ada yang memperhatikan.'},ending:{2:'Ia merasa punya pilihan dan menghubungimu ketika sudah siap.',1:'Kalian berencana menyampaikan kebutuhan giliran bicara di rapat berikutnya.','-1':'Kamu menyadari ruang aman kadang dimulai dari tawaran sederhana.'}},
        {open:name+' salah memahami pesan singkatmu dan membalas dengan nada tegang. Apa langkah pertamamu?',choices:[['Klarifikasi maksud dengan tenang dan tanyakan sudut pandangnya.',2],['Ambil jeda, lalu ajak bicara ketika sama-sama lebih tenang.',1],['Membalas lebih tajam agar ia mengerti kamu tersinggung.',-1]],follow:{2:'Ia menjelaskan bagian pesan yang terdengar berbeda dari maksudmu.',1:'Setelah jeda, kalian siap melanjutkan obrolan tanpa terburu-buru.','-1':'Percakapan makin panas dan inti salah paham belum jelas.'},ending:{2:'Kalian menyepakati cara bertanya saat pesan terasa ambigu.',1:'Kalian kembali membahas maksud awal dengan lebih tenang.','-1':'Kamu memutuskan mengambil jeda dan mencoba memperbaiki percakapan nanti.'}},
      ];const scene=stories[(state.level-1)%stories.length];let chapter=0,care=0;const dialog=document.createElement('article');dialog.className='rr-story-card';const portrait=document.createElement('div');portrait.className='rr-story-portrait';portrait.innerHTML='<i class="bi bi-person-heart"></i>';const chapterLabel=document.createElement('small');chapterLabel.className='rr-story-chapter';const text=document.createElement('p');text.className='rr-story-dialogue';const choiceBox=document.createElement('div');choiceBox.className='rr-story-choices';dialog.append(portrait,chapterLabel,text,choiceBox);box.append(dialog);prompt.textContent='Sebuah cerita pendek tentang komunikasi dan pilihan. Tidak ada diagnosis atau satu respons yang selalu benar.';
      const render=()=>{choiceBox.replaceChildren();const branch=care>=2?2:care>=0?1:-1;chapterLabel.textContent='BAB '+(chapter+1)+' · '+name;text.textContent=chapter===0?scene.open:chapter===1?scene.follow[branch]:scene.ending[branch];if(chapter===2){const finish=makeButton('Tutup cerita',()=>win('Cerita selesai. Pilihanmu membentuk akhir yang berbeda.',Math.max(150,250+care*80)));finish.className='btn btn-primary';choiceBox.append(finish);return;}const choices=chapter===0?scene.choices:[['Tanyakan apa yang ia butuhkan selanjutnya.',2],['Sampaikan kebutuhanmu juga dan cari jalan tengah.',1],['Akhiri percakapan tanpa mengecek kembali.',-1]];choices.forEach(([label,impact])=>{const btn=makeButton(label,()=>{care+=impact;state.moves++;chapter++;state.score+=impact>0?30:0;updateHud();render();});btn.className='btn btn-light rr-story-choice';choiceBox.append(btn);});};render();
    } else if(mechanic==='number'){
      const type=(state.level-1)%4,n=2+(state.level%5);let sequence,answer,rule;if(type===0){const step=2+(state.level%4),start=state.level+2;sequence=Array.from({length:4},(_,i)=>start+i*step);answer=sequence[3]+step;rule='Setiap angka bertambah '+step+'.';}else if(type===1){const base=n;sequence=Array.from({length:4},(_,i)=>(base+i)**2);answer=(base+4)**2;rule='Angka merupakan kuadrat berurutan: '+base+'², '+(base+1)+'², dan seterusnya.';}else if(type===2){const factor=2+(state.level%2),start=n;sequence=Array.from({length:4},(_,i)=>start*factor**i);answer=start*factor**4;rule='Setiap angka dikali '+factor+'.';}else{const start=state.level+3,a=2+(state.level%3),b=4+(state.level%2);sequence=[start,start+a,start+a+b,start+a+b+a];answer=sequence[3]+b;rule='Pola bergantian tambah '+a+', lalu tambah '+b+'.';}const options=[answer,answer+Math.max(1,n),answer-Math.max(1,n),answer*2].filter((v,i,a)=>Number.isFinite(v)&&a.indexOf(v)===i).slice(0,4);while(options.length<4)options.push(answer+options.length+7);options.sort(()=>Math.random()-.5);prompt.textContent='NUMBER RIDDLE · Temukan aturan pola dan pilih angka berikutnya: '+sequence.join(' · ')+' · ?';const panel=document.createElement('div');panel.className='rr-number-panel';panel.innerHTML='<span class="rr-number-rule">POLA '+String(type+1).padStart(2,'0')+'</span>';box.append(panel);question(prompt.textContent,options,options.indexOf(answer),'Jawaban tepat. '+rule);addHintControl(()=>{setStatus('Petunjuk: '+rule);return true;});
    } else if(mechanic==='code'){
      const entries=[['JEDA','Berhenti sejenak sebelum melanjutkan.'],['RASA','Sinyal dari pengalaman dan tubuh.'],['TENANG','Keadaan nyaman tanpa terburu-buru.'],['PEDULI','Memberi perhatian dengan hormat.'],['TUMBUH','Berkembang sedikit demi sedikit.'],['DAMAI','Rasa tenteram dalam keadaan kini.'],['SABAR','Memberi waktu pada proses.'],['BERANI','Mencoba meski belum merasa yakin.'],['HARAPAN','Keyakinan bahwa langkah baik masih mungkin.'],['SYUKUR','Mengenali hal yang bermakna.']], [plain,meaning]=entries[(state.level-1)%entries.length],alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ',key=alphabet.split('');let seed=(state.level*8121+28411)%2147483647;const random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};for(let i=key.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[key[i],key[j]]=[key[j],key[i]];}if(key.every((letter,index)=>letter===alphabet[index]))key.push(key.shift());const cipherMap=Object.fromEntries(alphabet.split('').map((letter,index)=>[letter,key[index]])),plainMap=Object.fromEntries(key.map((cipherLetter,index)=>[cipherLetter,alphabet[index]])),cipher=plain.replace(/[A-Z]/g,ch=>cipherMap[ch]);let tries=7,hints=0,solved=false;const revealed=new Set(),unique=[...new Set(cipher)];
      prompt.textContent='CIPHER COVE · Sandi substitusi mengacak setiap huruf dengan pasangan tetap. Gunakan pola huruf dan petunjuk makna untuk memulihkan kata.';const card=document.createElement('div');card.className='rr-cipher-card rr-cipher-vault';const label=document.createElement('small');label.className='rr-cipher-label';label.textContent='PESAN TERSANDI';const encoded=document.createElement('strong');encoded.className='rr-cipher-encrypted';encoded.textContent=cipher;const clue=document.createElement('p');clue.className='rr-cipher-meaning';clue.textContent='Makna: '+meaning;const pattern=document.createElement('div');pattern.className='rr-cipher-pattern';pattern.setAttribute('aria-label','Pola huruf sandi');const mapping=document.createElement('div');mapping.className='rr-cipher-mapping';const input=document.createElement('input');input.className='form-control rr-cipher-input';input.maxLength=plain.length;input.autocomplete='off';input.spellcheck=false;input.placeholder='Ketik kata yang berhasil dipecahkan';input.setAttribute('aria-label','Jawaban kata sandi');const feedback=document.createElement('p');feedback.className='rr-cipher-feedback';const controls=document.createElement('div');controls.className='rr-cipher-controls';const render=()=>{pattern.replaceChildren();cipher.split('').forEach(letter=>{const slot=document.createElement('span');slot.innerHTML='<strong>'+letter+'</strong><small>'+(revealed.has(letter)?plainMap[letter]:'_')+'</small>';pattern.append(slot);});mapping.replaceChildren();unique.forEach(letter=>{const pair=document.createElement('span');pair.className='rr-cipher-pair'+(revealed.has(letter)?' is-known':'');pair.textContent=letter+' → '+(revealed.has(letter)?plainMap[letter]:'?');mapping.append(pair);});feedback.textContent='Percobaan '+tries+'/7 · Pasangan terbuka '+revealed.size+'/'+unique.length+' · Petunjuk dipakai '+hints;};const submit=makeButton('Buka pesan',()=>{if(solved)return;const guess=input.value.toLocaleUpperCase('id-ID').replace(/[^A-Z]/g,'');if(!guess){setStatus('Masukkan dugaan kata terlebih dahulu.');input.focus();return;}state.moves++;tries--;updateHud();if(guess===plain){solved=true;render();win('Substitusi berhasil dipecahkan: “'+plain+'”.',Math.max(160,440-state.moves*18-hints*25));return;}setStatus('Dugaan belum cocok. Bandingkan pola huruf yang berulang.');render();if(tries<=0){solved=true;finishGame('lost',{message:'Percobaan habis. Kata yang dicari adalah “'+plain+'”.'});}});const hint=makeButton('Buka satu pasangan',()=>{const next=unique.find(letter=>!revealed.has(letter));if(!next){setStatus('Semua pasangan huruf sudah terbuka.');return;}revealed.add(next);hints++;state.moves++;state.score=Math.max(0,state.score-20);updateHud();render();setStatus('Satu pasangan substitusi ditambahkan ke papan sandi.');});controls.append(submit,hint);card.append(label,encoded,clue,pattern,mapping,input,controls,feedback);box.append(card);render();listen(input,'keydown',event=>{if(event.key==='Enter')submit.click();});
    } else if(mechanic==='lock'){
      const answer=(state.level*3+1)%4,shapes=['Bulan','Daun','Bintang','Gelombang'],before=(answer+3)%4,excluded=(answer+1)%4,code=String((state.level*271+503)%900+100);let guess='',attempt=0,locked=false;
      prompt.textContent='LOGIC LOCK · Deduksi kombinasi tiga roda. Petunjuk memberi tahu digit yang tepat tempat dan yang ada di posisi lain.';const vault=document.createElement('div');vault.className='rr-lock-vault';const dial=document.createElement('div');dial.className='rr-lock-dial';dial.innerHTML='<i class="bi bi-lock-fill"></i>';const display=document.createElement('strong');display.className='rr-lock-display';display.textContent='···';const keypad=document.createElement('div');keypad.className='rr-lock-keypad';const history=document.createElement('ol');history.className='rr-lock-history';const confirm=makeButton('Uji kombinasi',()=>{if(locked||guess.length!==3)return;attempt++;const exact=guess.split('').filter((d,i)=>d===code[i]).length,unmatched=code.split('').filter((d,i)=>guess[i]!==d);let present=0;guess.split('').forEach((d,i)=>{if(d!==code[i]){const hit=unmatched.indexOf(d);if(hit>=0){present++;unmatched.splice(hit,1);}}});const line=document.createElement('li');line.textContent=guess+' · '+exact+' tepat posisi, '+present+' ada di posisi lain';history.prepend(line);state.moves++;updateHud();if(exact===3){locked=true;dial.innerHTML='<i class="bi bi-unlock-fill"></i>';dial.classList.add('is-open');win('Kunci terbuka setelah '+attempt+' percobaan.',Math.max(150,500-attempt*45));}else if(attempt>=8){locked=true;finishGame('lost',{message:'Delapan percobaan digunakan. Kode panel ini: '+code+'.'});}else{guess='';display.textContent='···';setStatus('Gunakan umpan balik untuk mengurangi kemungkinan digit berikutnya.');}});vault.append(dial,display,keypad,confirm,history);box.append(vault);for(let d=0;d<10;d++)keypad.append(makeButton(String(d),()=>{if(locked||guess.length>=3)return;guess+=String(d);display.textContent=guess.padEnd(3,'·');}));keypad.append(makeButton('⌫',()=>{if(locked)return;guess=guess.slice(0,-1);display.textContent=guess.padEnd(3,'·');}));
    } else if(mechanic==='balance'){
      const count=5,budget=10+(state.level%4)*2,loads=Array.from({length:count},(_,i)=>2+((state.level+i*2)%3)),supports=Array(count).fill(null);let material='wood',spent=0;
      prompt.textContent='BALANCE BRIDGE · Bangun penyangga di bawah bentang. Atur material dan anggaran agar kendaraan dapat melintas dengan aman.';const construction=document.createElement('div');construction.className='rr-bridge';const river=document.createElement('div');river.className='rr-bridge-river';const span=document.createElement('div');span.className='rr-bridge-span';const bank=document.createElement('div');bank.className='rr-bridge-bank';const pieces=[];const controls=document.createElement('div');controls.className='rr-bridge-controls';const status=document.createElement('strong');status.className='rr-bridge-status';const truck=document.createElement('i');truck.className='bi bi-truck rr-bridge-truck';truck.setAttribute('aria-hidden','true');construction.append(river,span,bank,truck);box.append(construction,status,controls);
      const render=()=>{span.replaceChildren();for(let i=0;i<count;i++){const section=document.createElement('button');section.type='button';section.className='rr-bridge-segment';section.innerHTML='<span class="rr-bridge-load"><i class="bi bi-box-seam"></i>'+loads[i]+'</span><span class="rr-bridge-support '+(supports[i]||'')+'">'+(supports[i]?'▥':'＋')+'</span>';section.setAttribute('aria-label','Bentang '+(i+1)+', beban '+loads[i]+', '+(supports[i]?'penyangga '+supports[i]:'belum ada penyangga'));section.addEventListener('click',()=>{if(supports[i]){spent-=supports[i]==='wood'?2:4;supports[i]=null;}else{const cost=material==='wood'?2:4;if(spent+cost>budget){setStatus('Anggaran tidak cukup untuk material ini. Pilih kayu atau hapus penyangga lain.');sfx('hint');return;}supports[i]=material;spent+=cost;}state.moves++;updateHud();render();});span.append(section);}status.textContent='Material: '+(material==='wood'?'kayu · 2 koin':'baja · 4 koin')+' · Anggaran '+spent+'/'+budget+' · Beban tiap bentang: '+loads.join(' / ');};
      const wood=makeButton('Kayu · 2 koin',()=>{material='wood';render();}),steel=makeButton('Baja · 4 koin',()=>{material='steel';render();});wood.className='btn btn-soft';steel.className='btn btn-soft';state.pauseHandler=paused=>truck.classList.toggle('is-paused',paused);controls.append(wood,steel,makeButton('Uji kendaraan',()=>{state.moves++;const strength=loads.map((_,i)=>{let sum=0;for(let j=0;j<count;j++)if(supports[j]){const distance=Math.abs(j-i),base=supports[j]==='wood'?3:5,adj=supports[j]==='wood'?1:2;if(distance===0)sum+=base;else if(distance===1)sum+=adj;}return sum;});const weak=strength.findIndex((value,i)=>value<loads[i]);updateHud();if(weak>=0){setStatus('Bentang '+(weak+1)+' belum kuat: kapasitas '+strength[weak]+' dari beban '+loads[weak]+'. Tambah atau perkuat penyangga.');sfx('hint');}else{truck.classList.add('is-crossing');later(()=>win('Kendaraan melintas dengan aman. Biaya konstruksi '+spent+' koin.',Math.max(150,500-spent*12-state.moves*5)),900);}}));render();
    } else if(mechanic==='market'){
      const products=[
        {name:'Roti gandum',icon:'bi-basket2',cost:4,price:7,stock:3,base:8},
        {name:'Teh melati',icon:'bi-cup-hot',cost:3,price:6,stock:4,base:7},
        {name:'Selai buah',icon:'bi-jar',cost:5,price:9,stock:2,base:5},
        {name:'Bunga segar',icon:'bi-flower1',cost:6,price:10,stock:2,base:4},
      ];
      const referencePrices=products.map((product)=>product.price);
      const targetProfit=16+state.level*2, customerGoal=Math.min(8,4+Math.floor(state.level/3));
      const openingStockCost=products.reduce((sum,p)=>sum+p.cost*p.stock,0),sales=Array(products.length).fill(0);let cash=90+state.level*12-openingStockCost,revenue=0,costs=0,served=0,satisfied=0,queue=[];
      const wrap=document.createElement('div');wrap.className='rr-market';
      const shop=document.createElement('div');shop.className='rr-market-scene';shop.innerHTML='<div class="rr-market-sign"><i class="bi bi-shop-window"></i><span>Pasar Pagi</span><small>RuangRasa neighborhood store</small></div><div class="rr-market-shelves"></div><div class="rr-market-customers" aria-live="polite"></div>';
      const kpis=document.createElement('div');kpis.className='rr-market-kpis';
      const productsEl=document.createElement('section');productsEl.className='rr-market-products';
      const side=document.createElement('aside');side.className='rr-market-side';
      const orders=document.createElement('section');orders.className='rr-market-orders';
      const supplier=document.createElement('section');supplier.className='rr-market-supplier';
      const footer=document.createElement('div');footer.className='rr-market-goal';
      wrap.append(shop,kpis,productsEl,side);side.append(orders,supplier,footer);box.replaceWith(wrap);
      prompt.textContent='Atur stok dan harga, lalu layani pelanggan sesuai kebutuhan mereka. Jaga modal sambil mencapai target keuntungan.';
      const kpi=(label,value)=>{const el=document.createElement('div');el.className='rr-market-kpi';const a=document.createElement('span');a.textContent=label;const b=document.createElement('strong');b.textContent=value;el.append(a,b);kpis.append(el);return b;};
      const cashEl=kpi('Modal tersisa',''),revEl=kpi('Omzet',''),costEl=kpi('Biaya stok',''),profitEl=kpi('Laba bersih','');
      const shelf=shop.querySelector('.rr-market-shelves'),people=shop.querySelector('.rr-market-customers');
      productsEl.innerHTML='<h3><i class="bi bi-box-seam"></i> Rak &amp; harga</h3><p class="small text-muted">Sesuaikan harga sebelum pelanggan memilih. Harga tinggi memperbesar margin, tetapi bisa membuat pelanggan pergi.</p>';
      const cards=products.map((p,i)=>{const card=document.createElement('article');card.className='rr-market-product';card.innerHTML='<div class="rr-market-product-art"><i class="bi '+p.icon+'"></i></div><div class="rr-market-product-copy"><h4></h4><p></p><div class="rr-market-price"></div><input aria-label="Harga jual" type="range" min="'+(p.cost+1)+'" max="'+(p.cost+9)+'" value="'+p.price+'"><div class="rr-market-stock"></div></div>';
        card.querySelector('h4').textContent=p.name;card.querySelector('p').textContent='Modal / unit: '+p.cost+' koin';const price=card.querySelector('.rr-market-price'),stock=card.querySelector('.rr-market-stock'),range=card.querySelector('input');
        listen(range,'input',()=>{p.price=Number(range.value);price.textContent='Harga jual · '+p.price+' koin';});shelf.append(Object.assign(document.createElement('span'),{className:'rr-market-shelf-item',innerHTML:'<i class="bi '+p.icon+'"></i> '+p.name}));productsEl.append(card);return {card,price,stock};});
      const update=()=>{const profit=revenue-costs;cashEl.textContent=cash+' koin';revEl.textContent=revenue+' koin';costEl.textContent=costs+' koin';profitEl.textContent=(profit>=0?'+':'')+profit+' koin';products.forEach((p,i)=>{cards[i].price.textContent='Harga jual · '+p.price+' koin';cards[i].stock.textContent='Stok di rak: '+p.stock+' unit';cards[i].card.classList.toggle('is-low',p.stock<=1);});footer.innerHTML='Target level <strong>'+targetProfit+' koin laba</strong><span>'+served+'/'+customerGoal+' pelanggan dilayani · '+Math.max(0,120-state.seconds)+' dtk</span><div class="rr-market-progress"><i style="width:'+Math.min(100,Math.max(0,profit/targetProfit*100))+'%"></i></div>';};
      const makeCustomer=()=>{const count=Math.min(3,2+Math.floor(state.level/8));return Array.from({length:count},(_,idx)=>{const pi=(state.level+served+idx)%products.length,qty=1+((state.level+served+idx)%2),budget=referencePrices[pi]-2+((state.level+served*3+idx*2)%4);return {product:pi,qty,budget,name:['Ayu','Bima','Nara'][idx]};});};
      const drawOrders=()=>{orders.replaceChildren();const h=document.createElement('h3');h.innerHTML='<i class="bi bi-person-walking"></i> Pelanggan &amp; kasir';orders.append(h);if(!queue.length){const note=document.createElement('p');note.className='rr-market-empty';note.textContent='Antrean berikutnya sedang menuju toko…';orders.append(note);return;}queue.forEach((o,index)=>{const p=products[o.product],card=document.createElement('article');card.className='rr-market-order';const head=document.createElement('div');head.className='rr-market-customer';head.innerHTML='<span class="rr-market-avatar"><i class="bi bi-person-fill"></i></span>';const details=document.createElement('div'),name=document.createElement('strong'),desc=document.createElement('span');name.textContent=o.name+' · pelanggan';desc.textContent='Mencari '+o.qty+' '+p.name.toLowerCase()+' · budget '+o.budget+' koin';details.append(name,desc);head.append(details);const serve=makeButton('Layani di kasir',()=>checkout(index));serve.className='btn btn-primary btn-sm';card.append(head,serve);orders.append(card);});};
      const checkout=(index)=>{const o=queue[index],p=products[o.product];state.moves++;if(p.stock<o.qty){setStatus('Stok '+p.name+' belum cukup. Pesan barang dari pemasok dahulu.');sfx('hint');updateHud();return;}if(p.price>o.budget){queue.splice(index,1);setStatus(o.name+' memilih pergi karena harga melebihi budget. Turunkan harga untuk pelanggan berikutnya.');sfx('hint');updateHud();drawOrders();return;}p.stock-=o.qty;cash+=o.qty*p.price;revenue+=o.qty*p.price;costs+=o.qty*p.cost;sales[o.product]+=o.qty;served++;satisfied++;state.score+=o.qty*(p.price-p.cost)*20+50;people.innerHTML='<span class="rr-market-walk-in"><i class="bi bi-person-check-fill"></i> '+o.name+' berbelanja</span>';sfx('click');queue.splice(index,1);if(served<customerGoal&&queue.length<2)queue.push(...makeCustomer());update();drawOrders();updateHud();setStatus('Transaksi berhasil · '+o.qty+' '+p.name+' · kembalian pelanggan tepat.');if(revenue-costs>=targetProfit&&served>=customerGoal){const bestProduct=products[sales.indexOf(Math.max(...sales))].name;win('Toko mencapai target laba dengan '+satisfied+' pelanggan puas.',Math.round(state.score),[{label:'Omzet',value:revenue+' koin'},{label:'Biaya barang terjual',value:costs+' koin'},{label:'Laba bersih',value:(revenue-costs)+' koin'},{label:'Transaksi',value:String(served)},{label:'Produk terlaris',value:bestProduct}]);}};
      supplier.innerHTML='<h3><i class="bi bi-truck"></i> Pasokan barang</h3><p class="small text-muted">Belanja stok dengan modal toko. Biaya tercatat pada laporan laba.</p>';
      products.forEach((p,i)=>{const row=document.createElement('div');row.className='rr-market-supply-row';const name=document.createElement('span');name.textContent=p.name+' · '+p.cost+' koin/unit';const order=makeButton('Terima 3 unit',()=>{const bill=p.cost*3;if(cash<bill){setStatus('Modal tidak cukup untuk pesanan pemasok ini. Layani transaksi atau pilih barang yang lebih murah.');sfx('hint');return;}cash-=bill;p.stock+=3;state.moves++;updateHud();update();setStatus('Stok '+p.name+' datang dari pemasok.');});order.className='btn btn-soft btn-sm';row.append(name,order);supplier.append(row);});
      const settings=document.createElement('div');settings.className='rr-market-controls';settings.append(makeButton('Pesan ulang pelanggan',()=>{if(queue.length<3)queue.push(...makeCustomer().slice(0,3-queue.length));drawOrders();update();}));side.append(settings);queue=makeCustomer();update();drawOrders();
      const deadline=setInterval(()=>{if(!state.running||state.paused||state.finished)return;update();if(state.seconds>=120&&!state.finished){cleanup.splice(0).forEach(fn=>fn());finishGame('lost',{message:'Waktu toko hari ini habis. Catat laba yang diperoleh lalu coba strategi harga dan stok yang baru.'});}},500);cleanup.push(()=>clearInterval(deadline));
    } else if(mechanic==='maze'){
      const size=5,goal=24,pos={x:0,y:0},passages=new Set();let hasKey=false,seed=state.level*9301+14011;
      const random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
      const edge=(a,b)=>a<b?a+':'+b:b+':'+a;
      const neighbors=(index)=>[index%size?index-1:-1,index%size<size-1?index+1:-1,index>=size?index-size:-1,index<size*(size-1)?index+size:-1].filter(n=>n>=0);
      const visited=new Set([0]),stack=[0];
      while(stack.length){const at=stack[stack.length-1],choices=neighbors(at).filter(n=>!visited.has(n));if(!choices.length){stack.pop();continue;}const next=choices[Math.floor(random()*choices.length)];passages.add(edge(at,next));visited.add(next);stack.push(next);}
      const findPath=(from,to)=>{const queue=[from],parent=new Map([[from,null]]);while(queue.length){const at=queue.shift();if(at===to)break;neighbors(at).forEach(next=>{if(passages.has(edge(at,next))&&!parent.has(next)){parent.set(next,at);queue.push(next);}});}const result=[];for(let at=to;at!==null&&parent.has(at);at=parent.get(at))result.unshift(at);return result;};
      const solution=findPath(0,goal),keyCell=solution[Math.max(1,Math.floor((solution.length-1)/2))];
      prompt.textContent='MAZE GARDEN · Temukan kunci di labirin yang dibangkitkan untuk level ini, lalu telusuri lorong terbuka menuju gerbang. Klik hanya petak yang tersambung oleh lorong.';const map=document.createElement('div');map.className='rr-maze-grid';map.style.gridTemplateColumns='repeat(5,minmax(0,1fr))';box.append(map);const grid=[];
      const render=()=>grid.forEach((button,i)=>{const row=Math.floor(i/size),col=i%size,up=i>=size&&passages.has(edge(i,i-size)),right=col<size-1&&passages.has(edge(i,i+1)),down=i<size*(size-1)&&passages.has(edge(i,i+size)),left=col>0&&passages.has(edge(i,i-1));button.textContent=i===pos.y*size+pos.x?'●':i===goal?'⚑':i===keyCell&&!hasKey?'⚿':'·';button.classList.toggle('is-player',i===pos.y*size+pos.x);button.classList.toggle('is-key',i===keyCell&&!hasKey);button.classList.toggle('is-exit',i===goal);button.classList.toggle('wall-top',!up);button.classList.toggle('wall-right',!right);button.classList.toggle('wall-bottom',!down);button.classList.toggle('wall-left',!left);button.dataset.cellIndex=String(i);button.dataset.links=neighbors(i).filter(next=>passages.has(edge(i,next))).join(',');button.setAttribute('aria-label',i===pos.y*size+pos.x?'Penjelajah':i===goal?'Gerbang keluar':i===keyCell&&!hasKey?'Kunci taman':`Lorong labirin, petak ${row+1}, ${col+1}`);});
      for(let i=0;i<size*size;i++){const button=makeButton('',()=>{const target=button.dataset.cellIndex,links=(button.dataset.links||'').split(',');if(!links.includes(String(pos.y*size+pos.x))){miss('Dinding menutup lorong itu. Cari sambungan yang terbuka dari petakmu.');return;}pos.x=i%size;pos.y=Math.floor(i/size);state.moves++;if(i===keyCell)hasKey=true;render();updateHud();if(i===goal){if(hasKey)win('Kunci membuka gerbang. Penjelajah berhasil keluar dari taman.',Math.max(160,480-state.moves*8));else setStatus('Gerbang terkunci. Cari kunci di lorong labirin sebelum kembali.');}});button.className='rr-maze-cell';grid.push(button);map.append(button);}
      addHintControl(()=>{const next=solution[Math.min(solution.length-1,Math.max(1,state.moves+1))];setStatus('Petunjuk: jalur menuju kunci melewati petak '+(Math.floor(next/size)+1)+', '+(next%size+1)+'. Ikuti lorong yang terbuka.');return true;});
      render();
    } else if(mechanic==='treasure'){
      const size=5,treasure=(state.level*7+18)%25,clueOne=(treasure+6)%25,clueTwo=(treasure+13)%25,opened=new Set(),cells=[];let clues=0,foundTreasure=false,limit=Math.max(9,15-Math.floor(state.level/4));
      const row=Math.floor(treasure/size)+1,column=treasure%size+1;
      prompt.textContent='TREASURE MAP · Cari dua fragmen peta dan peti di antara lokasi tertutup. Setiap penyelidikan memakai satu giliran; gunakan petunjuk baris dan kolom untuk mempersempit pencarian.';
      const map=document.createElement('div');map.className='rr-treasure-map';map.style.gridTemplateColumns='repeat(5,minmax(0,1fr))';
      const clue=document.createElement('div');clue.className='rr-treasure-clue';clue.innerHTML='<i class="bi bi-compass"></i> Lokasi ekspedisi masih tertutup. Pilih petak untuk menyelidiki.';
      const status=document.createElement('strong');status.className='rr-treasure-status';box.append(clue,map,status);
      const updateClue=()=>{const facts=[];if(opened.has(clueOne))facts.push('Fragmen A: peti berada di baris '+row+'.');if(opened.has(clueTwo))facts.push('Fragmen B: peti berada di kolom '+column+'.');clue.innerHTML='<i class="bi bi-compass"></i> '+(facts.length?facts.join(' '):'Temukan fragmen peta untuk mengetahui baris dan kolom peti.');};
      const render=()=>{cells.forEach((button,i)=>{const isOpen=opened.has(i);const isClue=i===clueOne||i===clueTwo;button.textContent=!isOpen?'?':i===treasure?'▣':isClue?'✦':'·';button.disabled=isOpen;button.classList.toggle('is-open',isOpen);button.classList.toggle('is-clue',isOpen&&isClue);button.classList.toggle('is-treasure',isOpen&&i===treasure);button.setAttribute('aria-label',!isOpen?'Lokasi belum diselidiki':i===treasure?'Peti harta ditemukan':isClue?'Fragmen peta ditemukan':'Lokasi sudah diperiksa');});updateClue();status.textContent='Fragmen '+clues+'/2 · Peti '+(foundTreasure?'ditemukan':'belum ditemukan')+' · Giliran '+Math.max(0,limit-state.moves)+'/'+limit;};
      const search=(i)=>{if(opened.has(i)||state.finished)return;opened.add(i);state.moves++;if(i===clueOne||i===clueTwo){clues++;state.score+=60;setStatus('Fragmen peta ditemukan. Baca petunjuk yang baru terbuka untuk mempersempit lokasi peti.');}else if(i===treasure){foundTreasure=true;state.score+=100;setStatus('Peti harta ditemukan. Temukan kedua fragmen untuk memverifikasi koordinat ekspedisi.');}else setStatus('Lokasi ini kosong. Gunakan petunjuk peta untuk memilih penyelidikan berikutnya.');updateHud();render();if(clues===2&&foundTreasure){win('Kedua fragmen mengonfirmasi koordinat peti. Ekspedisi berhasil.',Math.max(150,500-state.moves*18));}else if(state.moves>=limit)finishGame('lost',{message:'Waktu penyelidikan habis sebelum koordinat peti terverifikasi. Coba lagi dengan membaca fragmen peta lebih awal.'});};
      for(let i=0;i<size*size;i++){const button=makeButton('?',()=>search(i));button.className='rr-treasure-cell';cells.push(button);map.append(button);}
      addHintControl(()=>{const target=clues<2?(opened.has(clueOne)?clueTwo:clueOne):treasure;if(opened.has(target))return false;search(target);return true;});
      render();
    } else if(mechanic==='rescue'){
      const caseIndex=(state.level-1)%4,cases=[
        {animal:'Burung kecil',place:'Tepi taman',stress:2,quiet:1,budget:5,scene:'Angin dan suara sekitar membuat area terasa ramai.'},
        {animal:'Kura-kura',place:'Jalur pejalan kaki',stress:3,quiet:1,budget:5,scene:'Orang yang lewat dan benda berserakan mengganggu ruang aman.'},
        {animal:'Landak',place:'Halaman permukiman',stress:3,quiet:2,budget:6,scene:'Suara berulang membuat hewan sulit tetap tenang.'},
        {animal:'Burung air',place:'Tepi kolam',stress:4,quiet:2,budget:6,scene:'Area ramai dan pantulan cahaya mengganggu tempat berlindung.'},
      ];const round=Math.min(2,Math.floor((state.level-1)/4)),incident={...cases[caseIndex],quiet:cases[caseIndex].quiet+round,budget:cases[caseIndex].budget+round};let actions=incident.budget,stress=incident.stress,called=false,secured=false,quiet=0,carrier=false,done=false;
      prompt.textContent='WILDLIFE RESCUE · Susun respons aman sebelum evakuasi. Setiap tindakan memakai waktu; pahami kondisi, amankan lokasi, lalu siapkan bantuan.';
      const scene=document.createElement('section');scene.className='rr-rescue-scene';
      scene.innerHTML='<div class="rr-rescue-scene-top"><span class="rr-rescue-weather"><i class="bi bi-tree-fill"></i> '+incident.place+'</span><span class="rr-rescue-case">KASUS '+String(caseIndex+1).padStart(2,'0')+'</span></div><div class="rr-rescue-animal"><span class="rr-rescue-animal-art" aria-hidden="true"><i class="bi bi-heart-pulse-fill"></i></span><div><small>Satwa ditemukan</small><strong>'+incident.animal+'</strong><span>'+incident.scene+'</span></div><span class="rr-rescue-stress" aria-live="polite"></span></div><div class="rr-rescue-gauges"></div><div class="rr-rescue-operations"></div><p class="rr-rescue-ethics">Jaga jarak, kurangi gangguan, dan hubungi penolong satwa yang kompeten. Simulasi ini tidak menggantikan arahan profesional.</p>';
      const gauges=scene.querySelector('.rr-rescue-gauges'),operations=scene.querySelector('.rr-rescue-operations'),stressLabel=scene.querySelector('.rr-rescue-stress'),cards=[];box.replaceChildren(scene);
      const definitions=[
        {id:'call',icon:'bi-telephone-inbound',title:'Hubungi penolong',desc:'Minta arahan dari petugas atau organisasi satwa setempat.'},
        {id:'secure',icon:'bi-shield-check',title:'Amankan area',desc:'Minta orang menjaga jarak dan hentikan gangguan di sekitar.'},
        {id:'quiet',icon:'bi-volume-mute',title:'Redakan gangguan',desc:'Kurangi suara dan gerakan perlahan di area sekitar.'},
        {id:'carrier',icon:'bi-box2-heart',title:'Siapkan wadah aman',desc:'Siapkan tempat tenang hanya sesuai arahan penolong.'},
      ];
      const render=()=>{
        gauges.replaceChildren();[['Waktu tersisa',actions+'/ '+incident.budget],['Area',secured?'Aman':'Perlu diamankan'],['Gangguan',quiet+'/'+incident.quiet],['Bantuan',called?'Dihubungi':'Belum dihubungi']].forEach(([label,value])=>{const item=document.createElement('div');item.className='rr-rescue-gauge';item.innerHTML='<span>'+label+'</span><strong>'+value+'</strong>';gauges.append(item);});
        stressLabel.textContent='Tekanan '+stress+'/'+incident.stress;
        cards.forEach(({button,definition})=>{const complete=definition.id==='call'?called:definition.id==='secure'?secured:definition.id==='quiet'?quiet>=incident.quiet:carrier;button.classList.toggle('is-complete',complete);button.disabled=done||complete||actions<=0;button.querySelector('.rr-rescue-action-state').textContent=complete?'Selesai':'Pakai 1 giliran';});
      };
      const spend=()=>{actions--;state.moves++;updateHud();};
      definitions.forEach(definition=>{const button=makeButton('',()=>{if(done||button.disabled)return;if(definition.id==='call'){called=true;spend();setStatus('Bantuan dihubungi. Lanjutkan dengan menjaga area dan mengikuti arahan.');}else if(definition.id==='secure'){secured=true;spend();setStatus('Area diamankan. Jaga jarak dan hindari gerakan mendadak.');}else if(definition.id==='quiet'){if(!secured){spend();stress=Math.min(incident.stress,stress+1);setStatus('Amankan area terlebih dahulu. Gerakan di sekitar masih membuat satwa waspada.');}else{spend();quiet++;stress=Math.max(0,stress-1);setStatus('Gangguan berkurang. Amati kondisinya sebelum mengambil langkah berikutnya.');}}else if(definition.id==='carrier'){if(!called||!secured||quiet<incident.quiet){spend();setStatus('Wadah baru dapat disiapkan setelah bantuan dihubungi, area aman, dan gangguan cukup reda.');}else{carrier=true;spend();setStatus('Wadah disiapkan mengikuti arahan penolong. Kamu dapat melanjutkan pemeriksaan.');}}render();if(actions<=0&&!carrier){done=true;finishGame('lost',{message:'Waktu respons habis sebelum kondisi evakuasi siap. Coba urutan tindakan yang lebih aman.'});}});button.className='rr-rescue-action';button.innerHTML='<span class="rr-rescue-action-icon"><i class="bi '+definition.icon+'"></i></span><span class="rr-rescue-action-copy"><strong>'+definition.title+'</strong><small>'+definition.desc+'</small><em class="rr-rescue-action-state"></em></span>';cards.push({button,definition});operations.append(button);});
      const evacuate=makeButton('Evakuasi sesuai arahan',()=>{if(done)return;if(!called||!secured||quiet<incident.quiet||!carrier){setStatus('Evakuasi belum aman. Lengkapi bantuan, pengamanan area, kondisi tenang, dan wadah sesuai arahan.');sfx('hint');return;}done=true;win('Respons aman disusun dan satwa dievakuasi bersama penolong.',Math.max(160,420+actions*35-state.moves*12),[{label:'Satwa',value:incident.animal},{label:'Area diamankan',value:'Ya'},{label:'Gangguan dikurangi',value:quiet+'/'+incident.quiet},{label:'Giliran tersisa',value:String(actions)}]);});evacuate.className='btn btn-primary rr-rescue-evacuate';operations.append(evacuate);
      addHintControl(()=>{setStatus(!called?'Mulai dengan menghubungi penolong satwa.':!secured?'Jaga jarak dan amankan area sebelum tindakan lain.':quiet<incident.quiet?'Kurangi gangguan '+incident.quiet+' kali setelah area aman.':!carrier?'Siapkan wadah mengikuti arahan penolong.':'Semua syarat terpenuhi; pilih Evakuasi sesuai arahan.');return true;});render();
    } else if(mechanic==='route'){
      const size=5,goal=24,cells=[],visited=[0],rocks=new Set(),stars=new Set([goal]);
      let seed=(state.level*7919+(state.difficulty==='sulit'?73013:state.difficulty==='sedang'?37019:11027))%2147483647;
      const random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
      const neighbors=index=>[index%size?index-1:-1,index%size<size-1?index+1:-1,index>=size?index-size:-1,index<size*(size-1)?index+size:-1].filter(next=>next>=0);
      const targetEdges=8+2*((state.level-1)%3),solution=[0],used=new Set(solution);let searchBudget=20000;
      const findRoute=current=>{
        if(--searchBudget<=0)return false;
        const remaining=targetEdges-solution.length+1;
        if(remaining===0)return current===goal;
        const options=neighbors(current).filter(next=>!used.has(next)&&Math.abs(next%size-goal%size)+Math.abs(Math.floor(next/size)-Math.floor(goal/size))<=remaining-1&&!(next===goal&&remaining!==1));
        for(let i=options.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[options[i],options[j]]=[options[j],options[i]];}
        for(const next of options){solution.push(next);used.add(next);if(findRoute(next))return true;used.delete(next);solution.pop();}
        return false;
      };
      if(!findRoute(0)){solution.splice(0,solution.length,0,1,2,3,4,9,14,19,24);}
      // Keep the mandatory stars in the same order as the validated route so
      // the level's move budget can always accommodate a complete solution.
      const firstStar=solution[Math.max(2,Math.floor((solution.length-1)*0.35))];
      const secondStar=solution[Math.max(3,Math.floor((solution.length-1)*0.7))];
      stars.add(firstStar);stars.add(secondStar);
      const rockCount=(state.difficulty==='sulit'?6:state.difficulty==='sedang'?4:2)+Math.min(2,Math.floor((state.level-1)/10));while(rocks.size<rockCount){const cell=Math.floor(random()*size*size);if(cell!==0&&cell!==goal&&!used.has(cell))rocks.add(cell);}
      const limit=targetEdges+3+Math.min(3,Math.floor((state.level-1)/5));
      prompt.textContent='STAR ROUTE · Rancang jalur baru untuk level ini. Hubungkan petak bertetangga, kumpulkan dua bintang di sepanjang rute, ambil bintang gerbang, dan hindari meteor dalam batas langkah.';
      const board=document.createElement('div');board.className='rr-star-board';const tools=document.createElement('div');tools.className='d-flex justify-content-center gap-2 w-100';box.append(board,tools);const status=document.createElement('strong');status.className='rr-star-status';box.insertBefore(status,board);
      const render=()=>{cells.forEach((button,index)=>{button.textContent=visited.includes(index)?(index===goal?'⚑':'●'):rocks.has(index)?'◆':stars.has(index)?'★':'·';button.disabled=rocks.has(index)||visited.includes(index);button.classList.toggle('is-visited',visited.includes(index));button.classList.toggle('is-star',stars.has(index));button.classList.toggle('is-rock',rocks.has(index));button.setAttribute('aria-label',index===goal?'Gerbang akhir dengan bintang':rocks.has(index)?'Meteor penghalang':stars.has(index)?'Bintang rute':'Petak rute');});status.textContent='Bintang '+visited.filter(index=>stars.has(index)).length+'/3 · '+Math.max(0,limit-state.moves)+' langkah tersisa';};
      for(let i=0;i<size*size;i++){const button=makeButton('',()=>{if(state.moves>=limit)return;const last=visited[visited.length-1],distance=Math.abs(i%size-last%size)+Math.abs(Math.floor(i/size)-Math.floor(last/size));if(distance!==1||rocks.has(i)||visited.includes(i)){state.moves++;state.score=Math.max(0,state.score-8);setStatus('Rute harus menyambung ke petak bertetangga dan tidak boleh melewati meteor atau mengulang petak.');}else if(i===goal&&visited.filter(index=>stars.has(index)).length<2){setStatus('Gerbang masih terkunci. Kumpulkan dua bintang rute sebelum tiba.');return;}else{visited.push(i);state.moves++;if(stars.has(i))state.score+=70;setStatus('Jalur tersambung. Bintang yang dikumpulkan: '+visited.filter(index=>stars.has(index)).length+'/3.');}updateHud();render();if(i===goal&&visited.includes(goal)&&visited.filter(index=>stars.has(index)).length===3)win('Rute selesai dengan seluruh bintang.',Math.max(160,480-state.moves*14));else if(state.moves>=limit)finishGame('lost',{message:'Batas langkah tercapai sebelum gerbang terbuka. Coba rute yang lebih efisien.'});});button.className='rr-star-cell';cells.push(button);board.append(button);}
      tools.append(makeButton('Undo langkah',()=>{if(visited.length<=1)return;const removed=visited.pop();if(stars.has(removed))state.score=Math.max(0,state.score-70);state.moves=Math.max(0,state.moves-1);updateHud();render();}));
      addHintControl(()=>{const pending=[firstStar,secondStar,goal].filter(target=>!visited.includes(target));const target=pending[0]??goal;setStatus('Petunjuk: rute aman tersisa memiliki bintang pada baris '+(Math.floor(target/size)+1)+', kolom '+(target%size+1)+'. Gerak hanya ke petak bertetangga.');return true;});render();
    } else if(mechanic==='tactics'){
      const target=[1,2,3,4,5,6,7,8,0],tiles=target.slice(),history=[],buttons=[],size=3;let seed=state.level*9301+49297;const random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;},neighbors=i=>[i%size?i-1:-1,i%size<size-1?i+1:-1,i>=size?i-size:-1,i<size*(size-1)?i+size:-1].filter(n=>n>=0);
      let empty=8,previous=-1;for(let n=0;n<Math.min(36,10+state.level);n++){const options=neighbors(empty).filter(i=>i!==previous),pick=options[Math.floor(random()*options.length)];[tiles[empty],tiles[pick]]=[tiles[pick],tiles[empty]];previous=empty;empty=pick;}if(tiles.every((v,i)=>v===target[i]))[tiles[8],tiles[7]]=[tiles[7],tiles[8]];
      prompt.textContent='TILE TACTICIAN · Geser ubin bertetangga ke ruang kosong untuk menyusun angka 1–8. Rencanakan langkah dan gunakan Undo bila perlu.';const board=document.createElement('div');board.className='rr-tile-board';const targetGuide=document.createElement('small');targetGuide.className='rr-tile-guide';targetGuide.textContent='Susunan tujuan: 1 · 2 · 3 / 4 · 5 · 6 / 7 · 8 · □';box.append(board,targetGuide);const render=()=>{buttons.forEach((b,i)=>{b.textContent=tiles[i]||'·';b.disabled=tiles[i]===0;b.classList.toggle('is-empty',tiles[i]===0);});};
      for(let i=0;i<9;i++){const b=makeButton('',()=>{const blank=tiles.indexOf(0);if(!neighbors(blank).includes(i))return;history.push(tiles.slice());[tiles[i],tiles[blank]]=[tiles[blank],tiles[i]];state.moves++;state.score+=4;updateHud();render();if(tiles.every((v,n)=>v===target[n]))win('Seluruh ubin kembali ke susunan target.',Math.max(150,500-state.moves*8));});b.className='rr-tile';buttons.push(b);board.append(b);}const controls=document.createElement('div');controls.className='d-flex justify-content-center gap-2 w-100';controls.append(makeButton('Undo',()=>{const old=history.pop();if(!old)return;tiles.splice(0,tiles.length,...old);state.moves=Math.max(0,state.moves-1);updateHud();render();}));box.append(controls);addHintControl(()=>{const mismatch=tiles.findIndex((v,i)=>v!==target[i]&&v!==0),tile=target[mismatch],at=tiles.indexOf(tile);setStatus('Petunjuk: ubin '+tile+' berada di posisi '+(Math.floor(at/3)+1)+','+(at%3+1)+'; targetnya posisi '+(Math.floor(mismatch/3)+1)+','+(mismatch%3+1)+'. Cari ubin itu yang bertetangga dengan ruang kosong.');return true;});render();
    } else if(mechanic==='orbit'){
      let elapsed=0,lastTick=performance.now(),pauseAt=0;const sessionLength=60,cycleLength=10;prompt.textContent='BREATH ORBIT · Ikuti lingkaran mengembang saat menarik napas nyaman dan mengecil saat mengembuskan. Tidak perlu menahan napas; berhenti kapan saja.';const stage=document.createElement('div');stage.className='rr-breath-stage';const orbit=document.createElement('div');orbit.className='rr-breath-orbit';const core=document.createElement('span');const phase=document.createElement('strong');phase.className='rr-breath-phase';const timerText=document.createElement('small');timerText.className='rr-breath-time';const stop=makeButton('Akhiri sesi',()=>finishGame('completed',{message:'Sesi napas diakhiri sesuai pilihanmu setelah '+Math.floor(elapsed)+' detik. Tidak ada pola wajib.'}));stop.className='btn btn-soft';stage.append(orbit,core,phase,timerText,stop);box.append(stage);state.pauseHandler=paused=>{if(paused)pauseAt=performance.now();else if(pauseAt){lastTick=performance.now();pauseAt=0;}};const timer=setInterval(()=>{if(!state.running||state.paused||state.finished)return;const now=performance.now();elapsed+=(now-lastTick)/1000;lastTick=now;const active=Math.min(sessionLength,Math.max(0,elapsed)),within=active%cycleLength,isInhale=within<4;phase.textContent=isInhale?'Tarik napas nyaman':'Hembuskan perlahan';orbit.classList.toggle('is-inhale',isInhale);timerText.textContent=Math.max(0,Math.ceil(sessionLength-active))+' detik · '+Math.floor(active/cycleLength)+' putaran';if(active>=sessionLength){clearInterval(timer);finishGame('completed',{message:'Sesi napas satu menit selesai. Kamu dapat berhenti atau mengulang kapan pun.'});}},100);cleanup.push(()=>clearInterval(timer));
    }
    return ()=>{timeouts.forEach(id=>window.clearTimeout(id));timeouts.clear();cleanup.forEach(fn=>fn());state.pauseHandler=previousPauseHandler;};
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
