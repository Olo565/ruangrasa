/* RuangRasa - JavaScript seperlunya (tanpa framework) */
(function () {
  'use strict';

  const csrfMeta = document.querySelector('meta[name="csrf-token"]');
  const csrf = csrfMeta ? csrfMeta.getAttribute('content') : '';
  let spotifyIframeAPI = null;
  let spotifyController = null;
  let pendingSpotifyTrack = null;
  let spotifyCandidates = [];
  let spotifyQueue = [];
  let spotifyCurrentId = null;
  let spotifyEndHandled = false;
  let spotifyWasNearEnd = false;
  let spotifyPendingNext = null;
  let spotifyRetryTimer = null;
  let spotifyRetryAttempts = 0;
  let spotifyAdvanceTimer = null;
  let spotifyApiLoading = false;
  let jamendoCandidates = [];
  let jamendoQueue = [];
  let jamendoPendingPlayback = null;
  let jamendoRetryTimer = null;
  let jamendoRetryAttempts = 0;

  function setMusicPlayerStatus(message) {
    const status = document.getElementById('music-player-status');
    if (status) { status.textContent = message; }
  }

  function shuffled(items) {
    const result = items.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function nextRandom(queue, candidates, current, key) {
    if (!queue.length) {
      const alternatives = candidates.filter(function (item) { return item[key] !== current; });
      queue.push.apply(queue, shuffled(alternatives.length ? alternatives : candidates));
    }
    return queue.shift() || null;
  }

  function setMediaMetadata(title, artist) {
    if (!('mediaSession' in navigator) || typeof window.MediaMetadata !== 'function') { return; }
    navigator.mediaSession.metadata = new window.MediaMetadata({
      title: title || 'Musik pendamping',
      artist: artist || 'RuangRasa',
      album: 'Playlist RuangRasa',
    });
  }

  function stopSpotifyRetry() {
    clearTimeout(spotifyRetryTimer);
    spotifyRetryTimer = null;
    spotifyRetryAttempts = 0;
  }

  function stopSpotifyAdvanceTimer() {
    clearTimeout(spotifyAdvanceTimer);
    spotifyAdvanceTimer = null;
  }

  function retryPendingSpotifyPlayback() {
    if (!spotifyPendingNext || !spotifyController) { return; }
    spotifyController.resume();
    spotifyRetryAttempts += 1;
    if (spotifyRetryAttempts >= 20) {
      setMusicPlayerStatus('Spotify belum memulai lagu berikutnya. Browser mungkin sedang menahan pemutar latar.');
      return;
    }
    spotifyRetryTimer = window.setTimeout(retryPendingSpotifyPlayback, Math.min(5000, 1000 + spotifyRetryAttempts * 500));
  }

  function attemptPendingJamendoPlayback() {
    const audio = jamendoPendingPlayback;
    if (!audio || !audio.isConnected || !audio.paused) { return; }
    audio.play().catch(function () {
      if (audio !== jamendoPendingPlayback) { return; }
      jamendoRetryAttempts += 1;
      if (jamendoRetryAttempts >= 20) {
        setMusicPlayerStatus('Browser membatasi putar otomatis. Gunakan tombol putar di pemutar untuk melanjutkan.');
        return;
      }
      setMusicPlayerStatus('Lagu berikutnya tertahan browser. Pemutar mencoba lagi otomatis…');
      clearTimeout(jamendoRetryTimer);
      jamendoRetryTimer = window.setTimeout(attemptPendingJamendoPlayback, Math.min(5000, 750 + jamendoRetryAttempts * 500));
    });
  }

  function playNextJamendo() {
    const audio = document.getElementById('jamendo-player');
    if (!audio) { return; }
    const next = nextRandom(jamendoQueue, jamendoCandidates, audio.currentSrc || audio.src, 'src');
    if (!next) { return; }
    const title = document.getElementById('spotify-player-title');
    if (title) { title.textContent = next.title; }
    setMediaMetadata(next.title, next.artist);
    audio.preload = 'auto';
    audio.src = next.src;
    audio.load();
    jamendoPendingPlayback = audio;
    jamendoRetryAttempts = 0;
    setMusicPlayerStatus('Mencoba memutar lagu berikutnya…');
    attemptPendingJamendoPlayback();
  }

  function setupMediaSessionActions() {
    if (!('mediaSession' in navigator) || typeof navigator.mediaSession.setActionHandler !== 'function') { return; }
    try {
      navigator.mediaSession.setActionHandler('nexttrack', function () {
        if (spotifyController && spotifyCandidates.length) { playNextSpotify(); }
        else { playNextJamendo(); }
      });
      navigator.mediaSession.setActionHandler('play', function () {
        const audio = document.getElementById('jamendo-player');
        if (audio) { audio.play().catch(function () {}); }
        else if (spotifyController) { spotifyController.resume(); }
      });
      navigator.mediaSession.setActionHandler('pause', function () {
        const audio = document.getElementById('jamendo-player');
        if (audio) { audio.pause(); }
        else if (spotifyController) { spotifyController.pause(); }
      });
    } catch (_) {
      // Aksi media berbeda dukungannya pada tiap browser.
    }
  }

  setupMediaSessionActions();

  function ensureSpotifyHost() {
    const dock = document.querySelector('.rr-player-in');
    if (!dock || document.getElementById('spotify-player-frame')) { return; }
    const host = document.createElement('div');
    host.id = 'spotify-player-frame';
    host.hidden = true;
    dock.insertBefore(host, document.getElementById('jamendo-player') || null);
  }

  function stopSpotify() {
    pendingSpotifyTrack = null;
    spotifyCurrentId = null;
    spotifyEndHandled = false;
    spotifyWasNearEnd = false;
    spotifyPendingNext = null;
    stopSpotifyRetry();
    stopSpotifyAdvanceTimer();
    if (spotifyController) {
      spotifyController.destroy();
      spotifyController = null;
    }
    const oldHost = document.getElementById('spotify-player-frame');
    if (oldHost) { oldHost.remove(); }
    ensureSpotifyHost();
  }

  function playNextSpotify() {
    const next = nextRandom(spotifyQueue, spotifyCandidates, spotifyCurrentId, 'id');
    if (!next || !spotifyController) { return; }
    spotifyCurrentId = next.id;
    spotifyEndHandled = true;
    spotifyPendingNext = next;
    stopSpotifyRetry();
    stopSpotifyAdvanceTimer();
    setMusicPlayerStatus('Memuat lagu berikutnya…');
    const title = document.getElementById('spotify-player-title');
    if (title) { title.textContent = next.title; }
    setMediaMetadata(next.title, next.artist || 'Spotify');
    spotifyController.loadUri(next.uri);
    spotifyController.play();
    spotifyRetryTimer = window.setTimeout(retryPendingSpotifyPlayback, 1500);
  }

  function createSpotifyController() {
    const host = document.getElementById('spotify-player-frame');
    if (!spotifyIframeAPI || !host || !pendingSpotifyTrack || spotifyController) { return; }
    host.hidden = false;
    spotifyIframeAPI.createController(host, {
      width: '100%',
      height: 80,
      uri: pendingSpotifyTrack.uri,
    }, function (controller) {
      spotifyController = controller;
      controller.addListener('playback_started', function (event) {
        const uri = event.data && event.data.playingURI ? event.data.playingURI : '';
        const match = uri.match(/([A-Za-z0-9]{22})$/);
        if (match) {
          spotifyCurrentId = match[1];
          if (spotifyPendingNext && spotifyPendingNext.id === match[1]) {
            spotifyPendingNext = null;
            stopSpotifyRetry();
          }
          const current = spotifyCandidates.find(function (item) { return item.id === match[1]; });
          if (current) { setMediaMetadata(current.title, current.artist || 'Spotify'); }
        }
        setMusicPlayerStatus('');
        if ('mediaSession' in navigator) { navigator.mediaSession.playbackState = 'playing'; }
        spotifyEndHandled = false;
        spotifyWasNearEnd = false;
        stopSpotifyAdvanceTimer();
      });
      controller.addListener('playback_update', function (event) {
        const state = event.data || {};
        if (state.duration > 0 && state.position >= state.duration - 2500) { spotifyWasNearEnd = true; }
        else if (!state.isPaused && state.duration > 0) { spotifyWasNearEnd = false; }
        if (!state.isPaused && state.duration > 0 && state.position < state.duration && spotifyCurrentId && !spotifyEndHandled) {
          stopSpotifyAdvanceTimer();
          const trackId = spotifyCurrentId;
          spotifyAdvanceTimer = window.setTimeout(function () {
            if (spotifyCurrentId === trackId && !spotifyEndHandled) { playNextSpotify(); }
          }, Math.max(0, state.duration - state.position - 150));
        } else if (state.isPaused && !(state.duration > 0 && (state.position >= state.duration - 1500 || spotifyWasNearEnd))) {
          stopSpotifyAdvanceTimer();
        }
        if (!spotifyEndHandled && spotifyCurrentId && state.isPaused && state.duration > 0 && (state.position >= state.duration - 1500 || spotifyWasNearEnd)) {
          spotifyEndHandled = true;
          playNextSpotify();
        }
      });
      const iframe = document.querySelector('#spotify-player-frame iframe');
      if (iframe) { iframe.title = 'Pemutar Spotify'; }
    });
  }

  function startSpotify(track, candidates) {
    spotifyCandidates = candidates;
    spotifyQueue = shuffled(candidates.filter(function (item) { return item.id !== track.id; }));
    spotifyCurrentId = track.id;
    spotifyEndHandled = false;
    spotifyWasNearEnd = false;
    spotifyPendingNext = null;
    stopSpotifyRetry();
    stopSpotifyAdvanceTimer();
    pendingSpotifyTrack = track;
    if (spotifyController) {
      spotifyController.loadUri(track.uri);
      spotifyController.play();
      return;
    }
    if (spotifyIframeAPI) { createSpotifyController(); return; }
    if (spotifyApiLoading) { return; }
    spotifyApiLoading = true;
    window.onSpotifyIframeApiReady = function (api) {
      spotifyIframeAPI = api;
      spotifyApiLoading = false;
      createSpotifyController();
    };
    const script = document.createElement('script');
    script.src = 'https://open.spotify.com/embed/iframe-api/v1';
    script.async = true;
    script.onerror = function () { spotifyApiLoading = false; };
    document.body.appendChild(script);
  }

  function hasActivePlayer() {
    return Boolean(spotifyController || pendingSpotifyTrack || document.getElementById('jamendo-player'));
  }

  // Konfirmasi sebelum menghapus: <form data-confirm="Pesan...">
  document.addEventListener('submit', function (e) {
    const msg = e.target && e.target.getAttribute ? e.target.getAttribute('data-confirm') : null;
    if (msg && !window.confirm(msg)) {
      e.preventDefault();
    }
  });

  // Hanya satu lagu yang diputar dalam satu waktu
  document.addEventListener('play', function (e) {
    if (e.target && e.target.tagName === 'AUDIO') {
      document.querySelectorAll('audio').forEach(function (a) {
        if (a !== e.target) { a.pause(); }
      });
      if (e.target.id !== 'jamendo-player') {
        const dock = document.getElementById('spotify-player');
        const oldAudio = document.getElementById('jamendo-player');
        const availableTracks = Array.from(document.querySelectorAll('.track audio')).map(function (audio) {
          return {
            src: audio.currentSrc || audio.src,
            title: (audio.closest('.track') && audio.closest('.track').querySelector('strong') ? audio.closest('.track').querySelector('strong').textContent.trim() : 'Musik Jamendo'),
            artist: (audio.closest('.track') && audio.closest('.track').querySelector('.small.text-muted') ? audio.closest('.track').querySelector('.small.text-muted').textContent.trim() : 'Jamendo'),
          };
        }).filter(function (item) { return item.src; });
        const seenTracks = new Set();
        jamendoCandidates = availableTracks.filter(function (item) {
          if (seenTracks.has(item.src)) { return false; }
          seenTracks.add(item.src);
          return true;
        });
        jamendoQueue = shuffled(jamendoCandidates.filter(function (item) { return item.src !== (e.target.currentSrc || e.target.src); }));
        stopSpotify();
        if (oldAudio && oldAudio !== e.target) { oldAudio.pause(); oldAudio.remove(); }
        if (dock) {
          e.target.id = 'jamendo-player';
          e.target.classList.add('rr-player-audio');
          dock.appendChild(e.target);
          dock.hidden = false;
        }
        const title = document.getElementById('spotify-player-title');
        const trackTitle = e.target.closest('.track') && e.target.closest('.track').querySelector('strong');
        if (title && trackTitle) { title.textContent = trackTitle.textContent.trim(); }
        const trackArtist = e.target.closest('.track') && e.target.closest('.track').querySelector('.small.text-muted');
        setMediaMetadata(trackTitle ? trackTitle.textContent.trim() : 'Musik Jamendo', trackArtist ? trackArtist.textContent.trim() : 'Jamendo');
      }
    }
  }, true);

  document.addEventListener('ended', function (e) {
    if (!e.target || e.target.id !== 'jamendo-player') { return; }
    playNextJamendo();
  }, true);

  document.addEventListener('playing', function (e) {
    if (e.target === jamendoPendingPlayback) {
      jamendoPendingPlayback = null;
      jamendoRetryAttempts = 0;
      clearTimeout(jamendoRetryTimer);
    }
    if (e.target && e.target.id === 'jamendo-player') {
      setMusicPlayerStatus('');
      if ('mediaSession' in navigator) { navigator.mediaSession.playbackState = 'playing'; }
    }
  }, true);

  document.addEventListener('pause', function (e) {
    if (e.target && e.target.id === 'jamendo-player' && 'mediaSession' in navigator) {
      navigator.mediaSession.playbackState = 'paused';
    }
  }, true);

  function resumePendingMusic() {
    attemptPendingJamendoPlayback();
    retryPendingSpotifyPlayback();
  }

  document.addEventListener('visibilitychange', resumePendingMusic);
  window.addEventListener('focus', resumePendingMusic);

  // ---------- Teman Curhat ----------
  function initializeChat() {
  const form = document.getElementById('chat-form');
  if (form) {
    const box = document.getElementById('chat-box');
    const typing = document.getElementById('chat-typing');
    const errorBox = document.getElementById('chat-error');
    const extra = document.getElementById('chat-extra');
    const empty = document.getElementById('chat-empty');
    const input = form.querySelector('textarea');
    const button = form.querySelector('button[type="submit"]');
    const counter = document.getElementById('chat-count');
    const max = parseInt(input.getAttribute('maxlength') || '1500', 10);

    const scrollDown = function () { box.scrollTop = box.scrollHeight; };

    const updateCounter = function () {
      if (counter) { counter.textContent = input.value.length + '/' + max; }
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 160) + 'px';
    };

    const addBubble = function (role, text) {
      if (empty) { empty.classList.add('d-none'); }
      const row = document.createElement('div');
      row.className = 'chat-msg ' + role;
      const bubble = document.createElement('div');
      bubble.className = 'chat-bubble';
      bubble.textContent = text; // textContent: aman dari XSS
      row.appendChild(bubble);
      box.insertBefore(row, typing);
      scrollDown();
      return row;
    };

    const showError = function (message) {
      errorBox.querySelector('span').textContent = message;
      errorBox.classList.remove('d-none');
    };

    const showCrisis = function () {
      const tpl = document.getElementById('crisis-template');
      if (tpl && extra && !document.getElementById('crisis-live')) {
        const node = tpl.content.firstElementChild.cloneNode(true);
        node.id = 'crisis-live';
        extra.appendChild(node);
      }
    };

    const setBusy = function (busy) {
      button.disabled = busy;
      input.readOnly = busy;
      typing.classList.toggle('d-none', !busy);
      if (busy) { scrollDown(); }
    };

    input.addEventListener('input', updateCounter);
    input.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        form.requestSubmit();
      }
    });

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) { return; }

      errorBox.classList.add('d-none');
      const row = addBubble('user', text);
      setBusy(true);

      const controller = new AbortController();
      const timer = setTimeout(function () { controller.abort(); }, 60000);

      try {
        const res = await fetch(form.getAttribute('action'), {
          method: 'POST',
          headers: {
            'X-CSRF-TOKEN': csrf,
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
          },
          body: JSON.stringify({ message: text }),
          signal: controller.signal
        });

        let data = {};
        try { data = await res.json(); } catch (_) { /* respons bukan JSON */ }

        if (res.ok && data.reply) {
          addBubble('assistant', data.reply);
          input.value = '';
          updateCounter();
          if (data.crisis) { showCrisis(); }
        } else {
          row.remove(); // pesan belum terkirim; kembalikan ke kotak input
          input.value = text;
          updateCounter();
          let msg = data.error || (data.errors && data.errors.message && data.errors.message[0]) || null;
          if (!msg && res.status === 429) { msg = 'Kamu mengirim pesan terlalu sering. Tunggu sebentar lalu coba lagi.'; }
          if (!msg && res.status === 419) { msg = 'Sesimu sudah berakhir. Muat ulang halaman ini lalu coba lagi.'; }
          showError(msg || 'Terjadi kesalahan. Coba lagi.');
          if (data.crisis) { showCrisis(); }
        }
      } catch (err) {
        row.remove();
        input.value = text;
        updateCounter();
        showError('Koneksi terputus atau terlalu lama. Pesanmu belum terkirim, coba lagi.');
      } finally {
        clearTimeout(timer);
        setBusy(false);
        input.focus();
      }
    });

    updateCounter();
    scrollDown();
  }
  }

  // ---------- Grafik perubahan perasaan (SVG buatan sendiri) ----------
  function initializeMoodChart() {
  const chartEl = document.getElementById('mood-chart');
  if (chartEl) {
    const points = JSON.parse(chartEl.getAttribute('data-points') || '[]');
    const rows = JSON.parse(chartEl.getAttribute('data-moods') || '[]');
    const startStr = chartEl.getAttribute('data-start');
    const days = 30;
    const NS = 'http://www.w3.org/2000/svg';
    const W = 640, left = 78, top = 12, rowH = 30, right = 14;
    const H = top + rows.length * rowH + 30;
    const plotW = W - left - right;

    const make = function (name, attrs, text) {
      const n = document.createElementNS(NS, name);
      Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
      if (text) { n.textContent = text; }
      return n;
    };

    const start = new Date(startStr + 'T00:00:00');
    const xFor = function (dateStr) {
      const d = new Date(dateStr + 'T00:00:00');
      const idx = Math.round((d - start) / 86400000);
      return left + (Math.max(0, Math.min(days - 1, idx)) / (days - 1)) * plotW;
    };
    const label = function (d) { return d.getDate() + '/' + (d.getMonth() + 1); };

    const svg = make('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Grafik perubahan perasaan selama 30 hari terakhir' });
    const yIndex = {};

    rows.forEach(function (r, i) {
      const y = top + i * rowH + rowH / 2;
      yIndex[r.key] = y;
      svg.appendChild(make('line', { x1: left, x2: W - right, y1: y, y2: y, stroke: '#E2DDCE', 'stroke-width': 1 }));
      svg.appendChild(make('text', { x: left - 10, y: y + 4, 'text-anchor': 'end', 'font-size': 12, fill: '#5b6a5f' }, r.label));
    });

    const ticks = [0, 10, 20, 29];
    ticks.forEach(function (t) {
      const d = new Date(start.getTime() + t * 86400000);
      svg.appendChild(make('text', { x: left + (t / (days - 1)) * plotW, y: H - 8, 'text-anchor': 'middle', 'font-size': 11, fill: '#5b6a5f' }, label(d)));
    });

    const valid = points.filter(function (p) { return yIndex[p.mood] !== undefined; });
    if (valid.length > 1) {
      const d = valid.map(function (p, i) { return (i === 0 ? 'M' : 'L') + xFor(p.date).toFixed(1) + ' ' + yIndex[p.mood].toFixed(1); }).join(' ');
      svg.appendChild(make('path', { d: d, fill: 'none', stroke: '#82977A', 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }));
    }

    const colors = {};
    rows.forEach(function (r) { colors[r.key] = r.color; });
    valid.forEach(function (p) {
      const radius = 5 + (p.intensity ? p.intensity * 0.7 : 1.5);
      const c = make('circle', { cx: xFor(p.date), cy: yIndex[p.mood], r: radius, fill: colors[p.mood], 'fill-opacity': 0.9, stroke: '#FFFDF8', 'stroke-width': 1.5 });
      c.appendChild(make('title', {}, p.date + ': ' + p.mood + (p.intensity ? ' (intensitas ' + p.intensity + ')' : '')));
      svg.appendChild(c);
    });

    chartEl.innerHTML = '';
    chartEl.appendChild(svg);
  }
  }

  function initializePage() {
    initializeChat();
    initializeMoodChart();
  }
  initializePage();

  // ---------- Spotify Embed: dimuat hanya setelah pengguna menekan "Putar" ----------
  document.addEventListener('click', function (e) {
    const btn = e.target.closest ? e.target.closest('[data-spotify-id]') : null;
    if (!btn) { return; }
    const id = btn.getAttribute('data-spotify-id') || '';
    if (!/^[A-Za-z0-9]{22}$/.test(id)) { return; }

    const player = document.getElementById('spotify-player');
    const title = document.getElementById('spotify-player-title');
    if (!player) { return; }
    const audio = document.getElementById('jamendo-player');
    if (audio) { audio.pause(); audio.remove(); }
    const candidates = Array.from(document.querySelectorAll('[data-spotify-id]')).map(function (candidate) {
      const candidateId = candidate.getAttribute('data-spotify-id') || '';
      return { id: candidateId, uri: 'spotify:track:' + candidateId, title: candidate.getAttribute('data-title') || 'Lagu Spotify', artist: candidate.getAttribute('data-artist') || 'Spotify' };
    }).filter(function (item) { return /^[A-Za-z0-9]{22}$/.test(item.id); });
    const track = candidates.find(function (item) { return item.id === id; });
    if (!track) { return; }
    spotifyWasNearEnd = false;
    spotifyPendingNext = null;
    stopSpotifyRetry();
    if (!spotifyController) { ensureSpotifyHost(); }
    if (title) { title.textContent = track.title; }
    setMediaMetadata(track.title, track.artist);
    player.hidden = false;
    startSpotify(track, candidates);
  });

  // Posisi popup bisa dipindahkan dan diingat pada perangkat ini.
  function initializePlayerDragging() {
    const player = document.getElementById('spotify-player');
    const handle = player && player.querySelector('[data-player-drag-handle]');
    if (!player || !handle || handle.dataset.dragReady) { return; }
    handle.dataset.dragReady = 'true';
    try {
      const saved = JSON.parse(localStorage.getItem('ruangrasa-player-position') || 'null');
      if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
        player.style.width = Math.min(360, window.innerWidth - 16) + 'px';
        const x = Math.max(0, Math.min(saved.x, window.innerWidth - player.offsetWidth));
        const y = Math.max(0, Math.min(saved.y, window.innerHeight - player.offsetHeight));
        player.style.left = x + 'px';
        player.style.top = y + 'px';
        player.style.width = Math.min(360, window.innerWidth - 16) + 'px';
        player.style.right = 'auto';
        player.style.bottom = 'auto';
      }
    } catch (_) {}
    handle.addEventListener('pointerdown', function (event) {
      if (event.button !== 0 || player.hidden) { return; }
      const rect = player.getBoundingClientRect();
      const offsetX = event.clientX - rect.left;
      const offsetY = event.clientY - rect.top;
      handle.setPointerCapture(event.pointerId);
      function move(moveEvent) {
        player.style.width = Math.min(360, window.innerWidth - 16) + 'px';
        const x = Math.max(0, Math.min(moveEvent.clientX - offsetX, window.innerWidth - player.offsetWidth));
        const y = Math.max(0, Math.min(moveEvent.clientY - offsetY, window.innerHeight - player.offsetHeight));
        player.style.left = x + 'px';
        player.style.top = y + 'px';
        player.style.right = 'auto';
        player.style.bottom = 'auto';
      }
      function finish() {
        handle.removeEventListener('pointermove', move);
        handle.removeEventListener('pointerup', finish);
        handle.removeEventListener('pointercancel', finish);
        const position = player.getBoundingClientRect();
        try { localStorage.setItem('ruangrasa-player-position', JSON.stringify({ x: position.left, y: position.top })); } catch (_) {}
      }
      handle.addEventListener('pointermove', move);
      handle.addEventListener('pointerup', finish, { once: true });
      handle.addEventListener('pointercancel', finish, { once: true });
    });
    window.addEventListener('resize', function () {
      if (!player.style.left || player.hidden) { return; }
      const rect = player.getBoundingClientRect();
      player.style.left = Math.max(0, Math.min(rect.left, window.innerWidth - player.offsetWidth)) + 'px';
      player.style.top = Math.max(0, Math.min(rect.top, window.innerHeight - player.offsetHeight)) + 'px';
    });
  }
  initializePlayerDragging();

  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('#spotify-player-close')) {
      const player = document.getElementById('spotify-player');
      const audio = document.getElementById('jamendo-player');
      stopSpotify();
      if (audio) { audio.pause(); audio.remove(); }
      if (player) { player.hidden = true; }
    }
  });

  // Ganti isi halaman sambil mempertahankan pemutar yang berada di luar #konten.
  function renderPage(html, url, addHistory) {
    const next = new DOMParser().parseFromString(html, 'text/html');
    const incoming = next.querySelector('#konten');
    const current = document.querySelector('#konten');
    if (!incoming || !current || next.body.classList.contains('rr-auth') !== document.body.classList.contains('rr-auth')) { return false; }
    current.innerHTML = incoming.innerHTML;
    document.title = next.title;
    document.body.classList.toggle('rr-chat-page', next.body.classList.contains('rr-chat-page'));
    ['.rr-nav', '.rr-bottom'].forEach(function (selector) {
      document.querySelectorAll(selector + ' a').forEach(function (link) {
        const match = Array.from(next.querySelectorAll(selector + ' a')).find(function (candidate) {
          return candidate.pathname === link.pathname;
        });
        if (match) { link.className = match.className; }
      });
    });
    if (addHistory) { history.pushState({}, '', url); }
    window.scrollTo(0, 0);
    initializePage();
    return true;
  }

  async function visit(url, addHistory) {
    try {
      const response = await fetch(url, { headers: { 'X-Requested-With': 'XMLHttpRequest' } });
      if (!response.ok) { window.location.href = url; return; }
      const html = await response.text();
      if (!renderPage(html, response.url, addHistory)) { window.location.href = url; }
    } catch (_) {
      window.location.href = url;
    }
  }

  // Semua form halaman yang berhasil diarahkan ulang diproses tanpa membongkar pemutar.
  document.addEventListener('submit', async function (e) {
    const form = e.target;
    if (e.defaultPrevented || !form || form.method.toLowerCase() === 'get' || !hasActivePlayer() || form.target === '_blank') { return; }
    const target = new URL(form.action, window.location.href);
    if (target.origin !== window.location.origin || /\/(logout|account\/destroy)\/?$/.test(target.pathname)) { return; }
    e.preventDefault();
    const submitter = e.submitter;
    if (submitter) { submitter.disabled = true; }
    setMusicPlayerStatus('Menyimpan…');
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'X-Requested-With': 'XMLHttpRequest', 'Accept': 'text/html' },
      });
      if (!response.ok) { throw new Error('Permintaan gagal'); }
      const html = await response.text();
      if (!renderPage(html, response.url, true)) { throw new Error('Halaman tujuan tidak dapat dimuat'); }
      setMusicPlayerStatus('');
    } catch (_) {
      if (submitter) { submitter.disabled = false; }
      setMusicPlayerStatus('Perubahan belum berhasil disimpan. Coba lagi.');
    }
  });

  /*
   * Formulir Curhat memakai fetch sendiri; listener global memeriksa defaultPrevented
   * sehingga pesan tetap ditangani oleh alur Curhat dan tidak terkirim dua kali.
   */
  // Perbarui hasil pencarian musik saat pengguna berhenti mengetik sejenak.
  let musicSearchTimer = null;
  let musicSearchController = null;
  let musicSearchVersion = 0;
  document.addEventListener('input', function (e) {
    const input = e.target;
    if (!input.matches || !input.matches('#q')) { return; }
    const form = input.form;
    const status = document.getElementById('music-search-status');
    if (!form) { return; }
    clearTimeout(musicSearchTimer);
    if (musicSearchController) { musicSearchController.abort(); }
    const query = input.value.trim();
    if (query.length < 3) {
      if (status) { status.textContent = 'Ketik minimal 3 karakter untuk mencari.'; }
      return;
    }
    if (status) { status.textContent = 'Pencarian dijadwalkan…'; }
    const version = ++musicSearchVersion;
    musicSearchTimer = setTimeout(async function () {
      const target = new URL(form.action, window.location.href);
      new FormData(form).forEach(function (value, key) { target.searchParams.set(key, value); });
      musicSearchController = new AbortController();
      if (status) { status.textContent = 'Mencari lagu…'; }
      try {
        const response = await fetch(target.href, {
          headers: { 'X-Requested-With': 'XMLHttpRequest' },
          signal: musicSearchController.signal
        });
        if (!response.ok) { throw new Error('Pencarian gagal'); }
        const html = await response.text();
        const next = new DOMParser().parseFromString(html, 'text/html');
        const incomingResults = next.querySelector('#music-results');
        const currentResults = document.getElementById('music-results');
        if (!incomingResults || !currentResults || version !== musicSearchVersion) { return; }
        currentResults.innerHTML = incomingResults.innerHTML;
        history.replaceState({}, '', target.href);
        if (status) { status.textContent = 'Hasil pencarian diperbarui.'; }
      } catch (error) {
        if (error.name !== 'AbortError' && status) { status.textContent = 'Pencarian gagal. Coba lagi.'; }
      }
    }, 600);
  });

  document.addEventListener('click', function (e) {
    const link = e.target.closest ? e.target.closest('a[href]') : null;
    if (!link || !hasActivePlayer() || link.target || link.hasAttribute('download')) { return; }
    const target = new URL(link.href, window.location.href);
    if (target.origin !== window.location.origin || target.pathname === window.location.pathname && target.search === window.location.search || target.hash) { return; }
    if (!link.closest('.rr-top, .rr-bottom, .rr-brand, .dropdown-menu, #konten')) { return; }
    e.preventDefault();
    visit(target.href, true);
  });

  document.addEventListener('submit', function (e) {
    const form = e.target;
    if (!form || form.method.toLowerCase() !== 'get' || !form.closest('#konten') || !hasActivePlayer()) { return; }
    e.preventDefault();
    const target = new URL(form.action, window.location.href);
    new FormData(form).forEach(function (value, key) { target.searchParams.set(key, value); });
    visit(target.href, true);
  });

  window.addEventListener('popstate', function () { visit(window.location.href, false); });
})();
