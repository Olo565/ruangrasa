/* RuangRasa - JavaScript seperlunya (tanpa framework) */
(function () {
  'use strict';

  const csrfMeta = document.querySelector('meta[name="csrf-token"]');
  const csrf = csrfMeta ? csrfMeta.getAttribute('content') : '';
  let activeMusicProvider = null;
  let jamendoCandidates = [];
  let jamendoQueue = [];
  let jamendoCurrentSrc = null;
  let jamendoCurrentTrack = null;
  let jamendoHistory = [];
  let jamendoPendingPlayback = null;
  let jamendoRetryTimer = null;
  let jamendoRetryAttempts = 0;
  let spotifyIframeApi = null;
  let spotifyController = null;
  let spotifyPendingTrack = null;
  let spotifyCandidates = [];
  let spotifyQueue = [];
  let spotifyHistory = [];
  let spotifyCurrentId = null;
  let spotifyLastPlayback = null;
  let spotifyAdvancing = false;
  let spotifyApiFallbackTimer = null;
  let spotifyTrackDurationMs = 0;
  let spotifyEndTimer = null;

  function setMusicPlayerStatus(message) {
    const status = document.getElementById('music-player-status');
    if (status) { status.textContent = message; }
  }

  function setPlayerOpen(open, focusPlayer = false) {
    const player = document.getElementById('spotify-player');
    const launcher = document.getElementById('music-player-launcher');
    if (!player || !launcher) { return; }
    player.classList.toggle('is-open', open);
    player.setAttribute('aria-hidden', String(!open));
    if (open) { player.removeAttribute('inert'); }
    else { player.setAttribute('inert', ''); }
    launcher.hidden = open;
    launcher.setAttribute('aria-expanded', String(open));
    if (open && focusPlayer) { document.getElementById('spotify-player-close')?.focus(); }
    if (!open && focusPlayer) { launcher.focus(); }
  }

  function setPlayerPlaying(playing) {
    const indicator = document.getElementById('music-player-playing-indicator');
    if (indicator) { indicator.hidden = !playing; }
    const equalizer = document.getElementById('music-player-equalizer');
    if (equalizer) { equalizer.classList.toggle('is-playing', playing); }
  }

  function setPlayerTrack(track) {
    if (!track) { return; }
    const heading = document.getElementById('spotify-player-title');
    const meta = document.getElementById('music-player-meta');
    const label = document.getElementById('music-player-label');
    const cover = document.getElementById('music-player-cover');
    const fallback = document.getElementById('music-player-cover-fallback');
    const name = document.getElementById('music-player-track');
    const artist = document.getElementById('music-player-artist');
    const source = document.getElementById('music-player-source');
    const player = document.getElementById('spotify-player');
    const title = track.title || 'Musik pendamping';
    if (name) { name.textContent = title; }
    if (artist) { artist.textContent = track.artist || 'RuangRasa'; }
    if (source) { source.textContent = track.provider === 'spotify' ? 'Spotify' : 'Jamendo'; }
    if (player) { player.dataset.provider = track.provider || ''; }
    if (cover) {
      if (track.image) {
        cover.src = track.image;
        cover.hidden = false;
        if (fallback) { fallback.hidden = true; }
      } else {
        cover.removeAttribute('src');
        cover.hidden = true;
        if (fallback) { fallback.hidden = false; }
      }
    }
    if (meta) { meta.hidden = false; }
    if (label) { label.hidden = true; }
    const empty = document.getElementById('music-player-empty');
    if (empty) { empty.hidden = true; }
    if (heading) { heading.title = title + (track.artist ? ' — ' + track.artist : ''); }
  }

  function setJamendoTrack(track) {
    setPlayerTrack(track);
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) { return '0:00'; }
    const value = Math.floor(seconds);
    return Math.floor(value / 60) + ':' + String(value % 60).padStart(2, '0');
  }

  function updateJamendoProgress(audio) {
    const seek = document.getElementById('jamendo-seek');
    const current = document.getElementById('jamendo-current-time');
    const duration = document.getElementById('jamendo-duration');
    if (!audio) { return; }
    if (current) { current.textContent = formatTime(audio.currentTime); }
    if (duration) { duration.textContent = formatTime(audio.duration); }
    if (seek && Number.isFinite(audio.duration) && audio.duration > 0 && !seek.matches(':active')) {
      seek.value = String(Math.round((audio.currentTime / audio.duration) * 1000));
    }
  }

  function setJamendoPlayState(playing) {
    const button = document.getElementById('music-player-play-pause');
    if (button) {
      button.setAttribute('aria-label', playing ? 'Jeda' : 'Putar');
      button.innerHTML = playing ? '<i class="bi bi-pause-fill"></i>' : '<i class="bi bi-play-fill"></i>';
    }
    setPlayerPlaying(playing);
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
      if (!alternatives.length) { return null; }
      queue.push.apply(queue, shuffled(alternatives));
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
    const next = nextRandom(jamendoQueue, jamendoCandidates, jamendoCurrentSrc, 'src');
    if (!next) { setMusicPlayerStatus('Tidak ada lagu Jamendo lain di daftar ini.'); return; }
    if (jamendoCurrentTrack) { jamendoHistory.push(jamendoCurrentTrack); }
    startJamendoTrack(next, 'Mencoba memutar lagu berikutnya…');
  }

  function startJamendoTrack(track, status) {
    const audio = document.getElementById('jamendo-player');
    if (!audio || !track) { return; }
    clearTimeout(jamendoRetryTimer);
    jamendoPendingPlayback = null;
    jamendoCurrentTrack = track;
    jamendoCurrentSrc = track.src;
    activeMusicProvider = 'jamendo';
    setJamendoTrack(track);
    setMediaMetadata(track.title, track.artist);
    audio.pause();
    audio.preload = 'auto';
    audio.src = track.src;
    audio.load();
    jamendoPendingPlayback = audio;
    jamendoRetryAttempts = 0;
    setJamendoPlayState(true);
    setMusicPlayerStatus(status || 'Memuat lagu…');
    attemptPendingJamendoPlayback();
  }

  function playPreviousJamendo() {
    const previous = jamendoHistory.pop();
    if (!previous) { setMusicPlayerStatus('Belum ada lagu sebelumnya.'); return; }
    if (jamendoCurrentTrack) { jamendoQueue.unshift(jamendoCurrentTrack); }
    startJamendoTrack(previous, 'Memutar lagu sebelumnya…');
    const button = document.getElementById('music-player-previous');
    if (button) { button.disabled = jamendoHistory.length === 0; }
  }

  const jamendoAudio = document.getElementById('jamendo-player');
  if (jamendoAudio) {
    jamendoAudio.addEventListener('ended', function () {
      if (activeMusicProvider === 'jamendo') { playNextJamendo(); }
    });
  }

  function loadSpotifyIframeApi() {
    if (spotifyIframeApi || document.querySelector('script[data-spotify-iframe-api]')) { return; }
    window.onSpotifyIframeApiReady = function (api) {
      spotifyIframeApi = api;
      createSpotifyController();
    };
    const script = document.createElement('script');
    script.src = 'https://open.spotify.com/embed/iframe-api/v1';
    script.async = true;
    script.dataset.spotifyIframeApi = 'true';
    script.onerror = function () {
      if (activeMusicProvider !== 'spotify') { return; }
      clearTimeout(spotifyApiFallbackTimer);
      renderSpotifyFallback(spotifyPendingTrack);
      setMusicPlayerStatus('Pemutar Spotify dimuat dengan kontrol standar.');
    };
    document.body.appendChild(script);
  }

  function advanceSpotifyTrack() {
    if (spotifyAdvancing || activeMusicProvider !== 'spotify') { return; }
    const next = nextRandom(spotifyQueue, spotifyCandidates, spotifyCurrentId, 'id');
    if (!next) { setMusicPlayerStatus('Tidak ada lagu Spotify lain di daftar ini.'); return; }
    spotifyAdvancing = true;
    const current = spotifyCandidates.find(function (item) { return item.id === spotifyCurrentId; });
    if (current) { spotifyHistory.push(current); }
    playSpotifyTrack(next, 'Memuat lagu berikutnya…');
  }

  function playSpotifyTrack(track, status) {
    if (!track || activeMusicProvider !== 'spotify') { return; }
    spotifyCurrentId = track.id;
    spotifyTrackDurationMs = track.duration || 0;
    clearTimeout(spotifyEndTimer);
    setPlayerTrack(track);
    setMediaMetadata(track.title, track.artist);
    const openLink = document.getElementById('spotify-open-player');
    if (openLink) { openLink.href = 'https://open.spotify.com/track/' + track.id; }
    setMusicPlayerStatus(status || 'Memuat lagu…');
    spotifyLastPlayback = null;
    if (spotifyController) {
      spotifyController.loadUri(track.uri);
      Promise.resolve(spotifyController.play()).catch(function () {
        setMusicPlayerStatus('Tekan putar pada Spotify untuk melanjutkan ke lagu berikutnya.');
      }).finally(function () { window.setTimeout(function () { spotifyAdvancing = false; }, 1000); });
    } else {
      renderSpotifyFallback(track);
      setMusicPlayerStatus('Lagu berikutnya siap. Tekan putar di pemutar Spotify.');
      window.setTimeout(function () { spotifyAdvancing = false; }, 1000);
    }
    const previousButton = document.getElementById('music-player-previous');
    if (previousButton) { previousButton.disabled = spotifyHistory.length === 0; }
  }

  function playPreviousSpotify() {
    const previous = spotifyHistory.pop();
    if (!previous) { setMusicPlayerStatus('Belum ada lagu sebelumnya.'); return; }
    const current = spotifyCandidates.find(function (item) { return item.id === spotifyCurrentId; });
    if (current) { spotifyQueue.unshift(current); }
    spotifyAdvancing = true;
    playSpotifyTrack(previous, 'Memutar lagu sebelumnya…');
  }

  function scheduleSpotifyAdvance(milliseconds) {
    clearTimeout(spotifyEndTimer);
    if (!Number.isFinite(milliseconds) || milliseconds <= 0) { return; }
    spotifyEndTimer = window.setTimeout(advanceSpotifyTrack, milliseconds + 500);
  }

  function createSpotifyController() {
    if (!spotifyIframeApi || !spotifyPendingTrack || spotifyController) { return; }
    const host = document.getElementById('spotify-player-frame');
    if (!host) { return; }
    const firstTrack = spotifyPendingTrack;
    host.replaceChildren();
    spotifyIframeApi.createController(host, { uri: firstTrack.uri, width: '100%', height: 152 }, function (controller) {
      spotifyController = controller;
      controller.addListener('playback_started', function () {
        setPlayerPlaying(true);
        if (activeMusicProvider === 'spotify' && spotifyTrackDurationMs > 0) {
          scheduleSpotifyAdvance(spotifyTrackDurationMs);
        }
      });
      controller.addListener('playback_update', function (event) {
        const state = event && event.data;
        if (!state || activeMusicProvider !== 'spotify') { return; }
        setPlayerPlaying(!state.isPaused && !state.isBuffering);
        spotifyLastPlayback = state;
        const duration = Number(state.duration) > 0 ? Number(state.duration) : spotifyTrackDurationMs;
        if (state.isPaused && !state.isBuffering && duration > 0
          && Number(state.position) >= duration - 1500) {
          advanceSpotifyTrack();
        } else if (state.isPaused) {
          clearTimeout(spotifyEndTimer);
        } else if (!state.isBuffering && duration > 0) {
          scheduleSpotifyAdvance(duration - Number(state.position || 0));
        }
      });
    });
  }

  function renderSpotifyFallback(track) {
    if (!track || activeMusicProvider !== 'spotify') { return; }
    if (spotifyController) {
      try { spotifyController.destroy(); } catch (_) { /* Embed mungkin sudah dilepas. */ }
      spotifyController = null;
    }
    const host = document.getElementById('spotify-player-frame');
    if (!host) { return; }
    host.replaceChildren();
    host.hidden = false;
    const iframe = document.createElement('iframe');
    iframe.src = 'https://open.spotify.com/embed/track/' + track.id + '?utm_source=generator&autoplay=1';
    iframe.title = 'Spotify: ' + track.title + ' oleh ' + track.artist;
    iframe.width = '100%';
    iframe.height = '152';
    iframe.loading = 'eager';
    iframe.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
    iframe.setAttribute('allowfullscreen', '');
    iframe.setAttribute('frameborder', '0');
    iframe.style.borderRadius = '12px';
    host.appendChild(iframe);
  }

  function setupMediaSessionActions() {
    if (!('mediaSession' in navigator) || typeof navigator.mediaSession.setActionHandler !== 'function') { return; }
    try {
      navigator.mediaSession.setActionHandler('nexttrack', function () {
        if (activeMusicProvider === 'jamendo') { playNextJamendo(); }
      });
      navigator.mediaSession.setActionHandler('play', function () {
        const audio = document.getElementById('jamendo-player');
        if (activeMusicProvider === 'jamendo' && audio) { audio.play().catch(function () {}); }
      });
      navigator.mediaSession.setActionHandler('pause', function () {
        const audio = document.getElementById('jamendo-player');
        if (activeMusicProvider === 'jamendo' && audio) { audio.pause(); }
      });
    } catch (_) {
      // Aksi media berbeda dukungannya pada tiap browser.
    }
  }

  setupMediaSessionActions();

  function ensureSpotifyHost() {
    const dock = document.querySelector('.rr-player-in');
    if (!dock) { return; }
    const existing = document.getElementById('spotify-player-frame');
    if (existing && existing.tagName !== 'IFRAME') { return; }
    const host = document.createElement('div');
    host.id = 'spotify-player-frame';
    host.hidden = true;
    if (existing) { existing.replaceWith(host); }
    else { dock.insertBefore(host, document.getElementById('jamendo-player') || null); }
  }

  function stopSpotify() {
    if (spotifyController) {
      try { spotifyController.destroy(); } catch (_) { /* Embed mungkin sudah dilepas. */ }
    }
    spotifyController = null;
    spotifyPendingTrack = null;
    clearTimeout(spotifyApiFallbackTimer);
    spotifyLastPlayback = null;
    spotifyAdvancing = false;
    spotifyTrackDurationMs = 0;
    clearTimeout(spotifyEndTimer);
    const oldHost = document.getElementById('spotify-player-frame');
    if (oldHost) { oldHost.remove(); }
    ensureSpotifyHost();
  }

  function renderSpotifyEmbed(track) {
    if (!track || !/^[A-Za-z0-9]{22}$/.test(track.id)) { return; }
    ensureSpotifyHost();
    const host = document.getElementById('spotify-player-frame');
    if (!host) { return; }
    host.hidden = false;
    spotifyPendingTrack = track;
    setMusicPlayerStatus('Memuat pemutar Spotify…');
    loadSpotifyIframeApi();
    createSpotifyController();
    clearTimeout(spotifyApiFallbackTimer);
    spotifyApiFallbackTimer = window.setTimeout(function () {
      if (activeMusicProvider === 'spotify') {
        const mountedEmbed = document.querySelector('#spotify-player iframe');
        if (mountedEmbed) {
          setMusicPlayerStatus('');
          return;
        }
        renderSpotifyFallback(track);
        setMusicPlayerStatus('Pemutar Spotify dimuat dengan kontrol standar.');
      }
    }, 5000);
    const playPause = document.getElementById('music-player-play-pause');
    const nextButton = document.getElementById('music-player-next');
    if (playPause) { playPause.hidden = true; }
    if (nextButton) { nextButton.hidden = false; }
  }

  function hasActivePlayer() {
    const audio = document.getElementById('jamendo-player');
    const spotifyEmbed = document.getElementById('spotify-player-frame');
    const spotifyMounted = spotifyEmbed && (spotifyEmbed.tagName === 'IFRAME' || spotifyEmbed.querySelector('iframe'));
    return Boolean(activeMusicProvider === 'spotify' && spotifyMounted)
      || Boolean(activeMusicProvider === 'jamendo' && audio && !audio.paused);
  }

  function playJamendoTrack(track, candidates) {
    const player = document.getElementById('spotify-player');
    const audio = document.getElementById('jamendo-player');
    if (!player || !audio || !track || !track.src) { return; }

    stopSpotify();
    clearTimeout(jamendoRetryTimer);
    jamendoPendingPlayback = null;
    jamendoRetryAttempts = 0;
    jamendoCandidates = candidates.filter(function (item, index, all) {
      return item.src && all.findIndex(function (candidate) { return candidate.src === item.src; }) === index;
    });
    jamendoQueue = shuffled(jamendoCandidates.filter(function (item) { return item.src !== track.src; }));
    jamendoHistory = [];
    jamendoCurrentSrc = track.src;
    jamendoCurrentTrack = track;
    activeMusicProvider = 'jamendo';
    setJamendoTrack(track);
    setMediaMetadata(track.title, track.artist);

    const controls = document.getElementById('music-player-controls');
    const progress = document.getElementById('jamendo-player-progress');
    const volume = document.getElementById('jamendo-player-volume');
    const spotifyLink = document.getElementById('spotify-open-player');
    if (controls) { controls.hidden = false; }
    if (progress) { progress.hidden = false; }
    if (volume) { volume.hidden = false; }
    if (spotifyLink) { spotifyLink.hidden = true; }
    const playPause = document.getElementById('music-player-play-pause');
    if (playPause) { playPause.hidden = false; }
    const nextButton = document.getElementById('music-player-next');
    if (nextButton) { nextButton.hidden = false; }
    const previousButton = document.getElementById('music-player-previous');
    if (previousButton) { previousButton.disabled = true; }
    setPlayerOpen(true, true);

    audio.pause();
    audio.src = track.src;
    audio.preload = 'auto';
    audio.load();
    const volumeInput = document.getElementById('jamendo-volume');
    if (volumeInput) { audio.volume = Number(volumeInput.value); }
    setJamendoPlayState(true);
    setMusicPlayerStatus('Memuat lagu…');
    audio.play().catch(function () {
      setJamendoPlayState(false);
      setMusicPlayerStatus('Lagu tidak dapat diputar. Coba lagi atau pilih lagu lain.');
    });
  }

  // Konfirmasi sebelum menghapus: <form data-confirm="Pesan...">
  document.addEventListener('submit', function (e) {
    const msg = e.target && e.target.getAttribute ? e.target.getAttribute('data-confirm') : null;
    if (msg && !window.confirm(msg)) {
      e.preventDefault();
    }
  });

  document.addEventListener('click', function (e) {
    const button = e.target.closest ? e.target.closest('[data-jamendo-play]') : null;
    if (!button) { return; }
    const candidates = Array.from(document.querySelectorAll('[data-jamendo-play]')).map(function (item) {
      return {
        src: item.getAttribute('data-audio') || '',
        title: item.getAttribute('data-title') || 'Lagu Jamendo',
        artist: item.getAttribute('data-artist') || 'Jamendo',
        image: item.getAttribute('data-image') || '',
        provider: 'jamendo',
      };
    }).filter(function (item) { return item.src !== ''; });
    const selected = {
      src: button.getAttribute('data-audio') || '',
      title: button.getAttribute('data-title') || 'Lagu Jamendo',
      artist: button.getAttribute('data-artist') || 'Jamendo',
      image: button.getAttribute('data-image') || '',
      provider: 'jamendo',
    };
    if (!/^https:\/\//i.test(selected.src)) {
      setMusicPlayerStatus('Tautan lagu tidak valid.');
      return;
    }
    playJamendoTrack(selected, candidates);
  });

  document.addEventListener('playing', function (e) {
    if (e.target === jamendoPendingPlayback) {
      jamendoPendingPlayback = null;
      jamendoRetryAttempts = 0;
      clearTimeout(jamendoRetryTimer);
    }
    if (e.target && e.target.id === 'jamendo-player') {
      setJamendoPlayState(true);
      updateJamendoProgress(e.target);
      setMusicPlayerStatus('');
      if ('mediaSession' in navigator) { navigator.mediaSession.playbackState = 'playing'; }
    }
  }, true);

  document.addEventListener('pause', function (e) {
    if (e.target && e.target.id === 'jamendo-player') {
      setJamendoPlayState(false);
      if ('mediaSession' in navigator) { navigator.mediaSession.playbackState = 'paused'; }
    }
  }, true);

  document.addEventListener('timeupdate', function (e) {
    if (e.target && e.target.id === 'jamendo-player') { updateJamendoProgress(e.target); }
  }, true);
  document.addEventListener('loadedmetadata', function (e) {
    if (e.target && e.target.id === 'jamendo-player') { updateJamendoProgress(e.target); }
  }, true);
  document.addEventListener('waiting', function (e) {
    if (e.target && e.target.id === 'jamendo-player') { setMusicPlayerStatus('Memuat lagu…'); }
  }, true);
  document.addEventListener('error', function (e) {
    if (e.target && e.target.id === 'jamendo-player') {
      setJamendoPlayState(false);
      setMusicPlayerStatus('Lagu ini tidak dapat diputar. Pilih lagu lain atau buka halaman Jamendo.');
    }
  }, true);

  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('#music-player-play-pause')) {
      const audio = document.getElementById('jamendo-player');
      if (activeMusicProvider === 'jamendo' && audio) {
        if (audio.paused) { audio.play().catch(function () { setMusicPlayerStatus('Browser menahan pemutaran. Tekan putar sekali lagi.'); }); }
        else { audio.pause(); }
      }
    }
    if (e.target.closest && e.target.closest('#music-player-next')) {
      if (activeMusicProvider === 'jamendo') { playNextJamendo(); }
      if (activeMusicProvider === 'spotify') { advanceSpotifyTrack(); }
    }
    if (e.target.closest && e.target.closest('#music-player-previous')) {
      if (activeMusicProvider === 'jamendo') { playPreviousJamendo(); }
      if (activeMusicProvider === 'spotify') { playPreviousSpotify(); }
    }
  });

  document.addEventListener('input', function (e) {
    const audio = document.getElementById('jamendo-player');
    if (!audio) { return; }
    if (e.target && e.target.id === 'jamendo-seek' && Number.isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = (Number(e.target.value) / 1000) * audio.duration;
    }
    if (e.target && e.target.id === 'jamendo-volume') { audio.volume = Number(e.target.value); }
  });

  function resumePendingMusic() {
    attemptPendingJamendoPlayback();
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
    if (!player) { return; }
    const audio = document.getElementById('jamendo-player');
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    clearTimeout(jamendoRetryTimer);
    jamendoPendingPlayback = null;
    const candidates = Array.from(document.querySelectorAll('[data-spotify-id]')).map(function (candidate) {
      const candidateId = candidate.getAttribute('data-spotify-id') || '';
      const cover = candidate.closest('.track') && candidate.closest('.track').querySelector('.track-cover');
      return {
        id: candidateId,
        uri: 'spotify:track:' + candidateId,
        title: candidate.getAttribute('data-title') || 'Lagu Spotify',
        artist: candidate.getAttribute('data-artist') || 'Spotify',
        image: cover && cover.tagName === 'IMG' ? cover.src : '',
        duration: Number(candidate.getAttribute('data-duration') || 0) * 1000,
        provider: 'spotify',
      };
    }).filter(function (item, index, all) {
      return /^[A-Za-z0-9]{22}$/.test(item.id)
        && all.findIndex(function (candidate) { return candidate.id === item.id; }) === index;
    });
    const track = candidates.find(function (item) { return item.id === id; });
    if (!track) { return; }
    stopSpotify();
    spotifyCandidates = candidates;
    spotifyQueue = shuffled(candidates.filter(function (item) { return item.id !== track.id; }));
    spotifyHistory = [];
    spotifyCurrentId = track.id;
    spotifyTrackDurationMs = track.duration || 0;
    ensureSpotifyHost();
    const spotifyFrame = document.getElementById('spotify-player-frame');
    if (spotifyFrame) { spotifyFrame.replaceChildren(); }
    const controls = document.getElementById('music-player-controls');
    const progress = document.getElementById('jamendo-player-progress');
    const volume = document.getElementById('jamendo-player-volume');
    const spotifyLink = document.getElementById('spotify-open-player');
    const playPause = document.getElementById('music-player-play-pause');
    const nextButton = document.getElementById('music-player-next');
    const previousButton = document.getElementById('music-player-previous');
    if (controls) { controls.hidden = false; }
    if (progress) { progress.hidden = true; }
    if (volume) { volume.hidden = true; }
    if (playPause) { playPause.hidden = true; }
    if (nextButton) { nextButton.hidden = false; }
    if (previousButton) { previousButton.disabled = true; }
    if (spotifyLink) {
      spotifyLink.href = 'https://open.spotify.com/track/' + id;
      spotifyLink.hidden = false;
    }
    activeMusicProvider = 'spotify';
    setJamendoPlayState(false);
    setPlayerTrack(track);
    setMediaMetadata(track.title, track.artist);
    setPlayerOpen(true, true);
    setMusicPlayerStatus('Memuat Spotify…');
    renderSpotifyEmbed(track);
  });

  document.getElementById('music-player-launcher')?.addEventListener('click', function () {
    setPlayerOpen(true, true);
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest) { return; }
    if (e.target.closest('#spotify-player-close')) { setPlayerOpen(false, true); return; }
    const player = document.getElementById('spotify-player');
    if (player?.classList.contains('is-open') && !e.target.closest('#spotify-player, #music-player-launcher, [data-spotify-id], [data-jamendo-play]')) {
      setPlayerOpen(false);
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.getElementById('spotify-player')?.classList.contains('is-open')) {
      setPlayerOpen(false, true);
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
