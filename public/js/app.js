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
  let spotifyPlaybackPlayer = null;
  let spotifyPlaybackDeviceId = null;
  let spotifyPlaybackConfig = null;
  let spotifyPlaybackSdkLoading = false;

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
    if (heading) { heading.title = title + (track.artist ? ' â€” ' + track.artist : ''); }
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

  let wakeLockSentinel = null;
  let jamendoUserInitiatedPause = false;
  let audioContextKeepAlive = null;
  let audioKeepAliveNode = null;

  function ensureMobileAudioKeepAlive() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioContextKeepAlive) {
        audioContextKeepAlive = new AudioCtx();
      }
      if (audioContextKeepAlive.state === 'suspended') {
        audioContextKeepAlive.resume();
      }
      if (!audioKeepAliveNode && audioContextKeepAlive) {
        // Buffer hening (silent buffer) 1 detik yang di-loop agar audio pipeline tetap aktif di OS HP
        const buffer = audioContextKeepAlive.createBuffer(1, audioContextKeepAlive.sampleRate, audioContextKeepAlive.sampleRate);
        audioKeepAliveNode = audioContextKeepAlive.createBufferSource();
        audioKeepAliveNode.buffer = buffer;
        audioKeepAliveNode.loop = true;
        audioKeepAliveNode.connect(audioContextKeepAlive.destination);
        audioKeepAliveNode.start(0);
      }
    } catch (_) {}
  }

  async function requestAudioWakeLock() {
    if ('wakeLock' in navigator && !wakeLockSentinel) {
      try {
        wakeLockSentinel = await navigator.wakeLock.request('screen');
        wakeLockSentinel.addEventListener('release', function () {
          wakeLockSentinel = null;
        });
      } catch (_) {}
    }
  }
  function releaseAudioWakeLock() {
    if (wakeLockSentinel) {
      try { wakeLockSentinel.release(); } catch (_) {}
      wakeLockSentinel = null;
    }
  }

  function setMediaMetadata(title, artist, image) {
    if (!('mediaSession' in navigator) || typeof window.MediaMetadata !== 'function') { return; }
    const artwork = [];
    const origin = window.location.origin;
    if (image) {
      const fullImage = image.startsWith('http') ? image : origin + (image.startsWith('/') ? '' : '/') + image;
      artwork.push(
        { src: fullImage, sizes: '96x96', type: 'image/jpeg' },
        { src: fullImage, sizes: '128x128', type: 'image/jpeg' },
        { src: fullImage, sizes: '192x192', type: 'image/jpeg' },
        { src: fullImage, sizes: '256x256', type: 'image/jpeg' },
        { src: fullImage, sizes: '512x512', type: 'image/jpeg' }
      );
    }
    artwork.push(
      { src: origin + '/favicon.ico', sizes: '64x64', type: 'image/x-icon' }
    );

    try {
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: title || 'Musik pendamping',
        artist: artist || 'RuangRasa',
        album: 'RuangRasa Music',
        artwork: artwork,
      });
      navigator.mediaSession.playbackState = 'playing';
    } catch (_) {}
  }

  function updateMediaPositionState() {
    if (!('mediaSession' in navigator) || typeof navigator.mediaSession.setPositionState !== 'function') { return; }
    const audio = document.getElementById('jamendo-player');
    if (audio && Number.isFinite(audio.duration) && audio.duration > 0 && Number.isFinite(audio.currentTime)) {
      try {
        navigator.mediaSession.setPositionState({
          duration: audio.duration,
          playbackRate: audio.playbackRate || 1,
          position: Math.min(audio.currentTime, audio.duration)
        });
      } catch (_) {}
    }
  }

  function savePlayerState(playing) {
    try {
      const audio = document.getElementById('jamendo-player');
      const state = {
        provider: activeMusicProvider,
        track: jamendoCurrentTrack,
        time: audio ? audio.currentTime : 0,
        volume: audio ? audio.volume : 1,
        playing: typeof playing === 'boolean' ? playing : (audio ? !audio.paused : false),
        queue: jamendoQueue,
        history: jamendoHistory,
        candidates: jamendoCandidates,
        timestamp: Date.now()
      };
      localStorage.setItem('rr_music_state', JSON.stringify(state));
    } catch (_) {}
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
      setMusicPlayerStatus('Lagu berikutnya tertahan browser. Pemutar mencoba lagi otomatisâ€¦');
      clearTimeout(jamendoRetryTimer);
      jamendoRetryTimer = window.setTimeout(attemptPendingJamendoPlayback, Math.min(5000, 750 + jamendoRetryAttempts * 500));
    });
  }

  function playNextJamendo() {
    const next = nextRandom(jamendoQueue, jamendoCandidates, jamendoCurrentSrc, 'src');
    if (!next) { setMusicPlayerStatus('Tidak ada lagu Jamendo lain di daftar ini.'); return; }
    if (jamendoCurrentTrack) { jamendoHistory.push(jamendoCurrentTrack); }
    startJamendoTrack(next, 'Mencoba memutar lagu berikutnyaâ€¦');
  }

  function startJamendoTrack(track, status) {
    const audio = document.getElementById('jamendo-player');
    if (!audio || !track) { return; }
    jamendoUserInitiatedPause = false;
    clearTimeout(jamendoRetryTimer);
    jamendoPendingPlayback = null;
    jamendoCurrentTrack = track;
    jamendoCurrentSrc = track.src;
    activeMusicProvider = 'jamendo';
    setJamendoTrack(track);
    setMediaMetadata(track.title, track.artist, track.image);
    ensureMobileAudioKeepAlive();
    audio.preload = 'auto';
    audio.src = track.src;
    audio.load();
    jamendoPendingPlayback = audio;
    jamendoRetryAttempts = 0;
    setJamendoPlayState(true);
    setMusicPlayerStatus(status || 'Memuat lagu…');
    savePlayerState(true);
    attemptPendingJamendoPlayback();
  }

  function playPreviousJamendo() {
    const previous = jamendoHistory.pop();
    if (!previous) { setMusicPlayerStatus('Belum ada lagu sebelumnya.'); return; }
    if (jamendoCurrentTrack) { jamendoQueue.unshift(jamendoCurrentTrack); }
    startJamendoTrack(previous, 'Memutar lagu sebelumnyaâ€¦');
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
    playSpotifyTrack(next, 'Memuat lagu berikutnyaâ€¦');
  }

  function spotifyAccessToken() {
    if (!spotifyPlaybackConfig) { return Promise.reject(new Error('Hubungkan Spotify dulu.')); }
    return fetch(spotifyPlaybackConfig.dataset.tokenUrl, {
      headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
      credentials: 'same-origin'
    }).then(function (response) {
      if (!response.ok) { throw new Error('Sesi Spotify habis. Hubungkan Spotify lagi.'); }
      return response.json();
    }).then(function (data) { return data.access_token; });
  }

  async function playSpotifySdkTrack(track) {
    if (!spotifyPlaybackPlayer || !spotifyPlaybackDeviceId) {
      setMusicPlayerStatus('Pemutar Spotify sedang disiapkan. Coba tekan lagu ini lagi sebentar.');
      return;
    }
    try {
      if (typeof spotifyPlaybackPlayer.activateElement === 'function') {
        await spotifyPlaybackPlayer.activateElement();
      }
      const token = await spotifyAccessToken();
      const response = await fetch('https://api.spotify.com/v1/me/player/play?device_id=' + encodeURIComponent(spotifyPlaybackDeviceId), {
        method: 'PUT',
        headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ uris: [track.uri] })
      });
      if (response.status === 403) { throw new Error('Pemutaran penuh perlu akun Spotify Premium yang aktif.'); }
      if (response.status === 401) { throw new Error('Izin Spotify kedaluwarsa. Hubungkan akun Spotify lagi.'); }
      if (!response.ok) { throw new Error('Spotify belum siap memutar lagu ini. Coba lagi atau buka di Spotify.'); }
      spotifyCurrentId = track.id;
      spotifyTrackDurationMs = track.duration || 0;
      setPlayerTrack(track);
      setMediaMetadata(track.title, track.artist, track.image);
      setMusicPlayerStatus('');
      setPlayerOpen(true);
    } catch (error) {
      setMusicPlayerStatus(error.message || 'Spotify belum berhasil memutar lagu ini.');
    }
  }

  function initializeSpotifyPlaybackSdk() {
    spotifyPlaybackConfig = document.getElementById('spotify-playback-config');
    if (!spotifyPlaybackConfig || !spotifyPlaybackConfig.dataset.tokenUrl || spotifyPlaybackPlayer || spotifyPlaybackSdkLoading) { return; }
    spotifyPlaybackSdkLoading = true;

    window.onSpotifyWebPlaybackSDKReady = function () {
      if (!window.Spotify || spotifyPlaybackPlayer) { return; }
      spotifyPlaybackPlayer = new window.Spotify.Player({
        name: 'RuangRasa',
        volume: 0.8,
        getOAuthToken: function (callback) {
          spotifyAccessToken().then(callback).catch(function () {
            setMusicPlayerStatus('Sesi Spotify perlu diperbarui. Muat ulang atau hubungkan lagi.');
          });
        }
      });

      spotifyPlaybackPlayer.addListener('ready', function (event) {
        spotifyPlaybackDeviceId = event.device_id;
        setMusicPlayerStatus('Spotify siap memutar lagu penuh.');
      });
      spotifyPlaybackPlayer.addListener('not_ready', function () {
        spotifyPlaybackDeviceId = null;
        setMusicPlayerStatus('Pemutar Spotify terputus. Muat ulang halaman untuk menyambungkan lagi.');
      });
      spotifyPlaybackPlayer.addListener('player_state_changed', function (state) {
        if (!state || activeMusicProvider !== 'spotify') { return; }
        const current = state.track_window && state.track_window.current_track;
        if (current) {
          spotifyCurrentId = current.id;
          spotifyTrackDurationMs = state.duration;
          setPlayerTrack({ title: current.name, artist: current.artists.map(function (artist) { return artist.name; }).join(', '), provider: 'spotify' });
          setMediaMetadata(current.name, current.artists.map(function (artist) { return artist.name; }).join(', '));
        }
        setJamendoPlayState(!state.paused);
        if ('mediaSession' in navigator) { navigator.mediaSession.playbackState = state.paused ? 'paused' : 'playing'; }
        const progress = document.getElementById('jamendo-player-progress');
        const currentTime = document.getElementById('jamendo-current-time');
        const duration = document.getElementById('jamendo-duration');
        const seek = document.getElementById('jamendo-seek');
        if (progress) { progress.hidden = false; }
        if (currentTime) { currentTime.textContent = formatTime(state.position / 1000); }
        if (duration) { duration.textContent = formatTime(state.duration / 1000); }
        if (seek && state.duration > 0 && !seek.matches(':active')) {
          seek.value = String(Math.round((state.position / state.duration) * 1000));
        }
        if (state.paused && state.position >= state.duration - 1200 && state.duration > 0) {
          advanceSpotifyTrack();
        } else if (state.paused) {
          clearTimeout(spotifyEndTimer);
        } else if (state.duration > 0) {
          scheduleSpotifyAdvance(state.duration - state.position);
        }
      });
      spotifyPlaybackPlayer.addListener('account_error', function () {
        setMusicPlayerStatus('Spotify Web Player perlu akun Premium yang aktif.');
      });
      spotifyPlaybackPlayer.addListener('authentication_error', function () {
        setMusicPlayerStatus('Izin Spotify habis. Hubungkan akun Spotify lagi.');
      });
      spotifyPlaybackPlayer.addListener('initialization_error', function () {
        setMusicPlayerStatus('Browser ini belum mendukung pemutar penuh Spotify. Coba browser terbaru.');
      });
      spotifyPlaybackPlayer.addListener('playback_error', function () {
        setMusicPlayerStatus('Spotify gagal memuat lagu penuh. Periksa koneksi lalu coba lagi.');
      });
      spotifyPlaybackPlayer.connect().then(function (connected) {
        if (!connected) { setMusicPlayerStatus('Spotify belum berhasil menyambungkan pemutar.'); }
      });
    };

    const script = document.createElement('script');
    script.src = 'https://sdk.scdn.co/spotify-player.js';
    script.async = true;
    script.onerror = function () {
      spotifyPlaybackSdkLoading = false;
      setMusicPlayerStatus('Pemutar penuh Spotify gagal dimuat.');
    };
    document.head.appendChild(script);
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
    setMusicPlayerStatus(status || 'Memuat laguâ€¦');
    spotifyLastPlayback = null;
    if (spotifyPlaybackConfig) {
      if (status) { setMusicPlayerStatus(status); }
      playSpotifySdkTrack(track).finally(function () { window.setTimeout(function () { spotifyAdvancing = false; }, 500); });
    } else if (spotifyController) {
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
    playSpotifyTrack(previous, 'Memutar lagu sebelumnyaâ€¦');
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
      // Explicitly preserve Spotify's encrypted-media permission on API-created embeds.
      const iframe = host.querySelector('iframe');
      if (iframe) {
        iframe.setAttribute('allow', 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture');
        iframe.setAttribute('allowfullscreen', '');
      }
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
    iframe.src = 'https://open.spotify.com/embed/track/' + track.id + '?utm_source=generator';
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
      navigator.mediaSession.setActionHandler('play', function () {
        const audio = document.getElementById('jamendo-player');
        if (activeMusicProvider === 'jamendo' && audio) {
          jamendoUserInitiatedPause = false;
          ensureMobileAudioKeepAlive();
          audio.play().catch(function () {});
          if ('mediaSession' in navigator) { navigator.mediaSession.playbackState = 'playing'; }
        }
      });
      navigator.mediaSession.setActionHandler('pause', function () {
        const audio = document.getElementById('jamendo-player');
        if (activeMusicProvider === 'jamendo' && audio) {
          jamendoUserInitiatedPause = true;
          audio.pause();
          if ('mediaSession' in navigator) { navigator.mediaSession.playbackState = 'paused'; }
        }
      });
      navigator.mediaSession.setActionHandler('previoustrack', function () {
        if (activeMusicProvider === 'jamendo') { playPreviousJamendo(); }
      });
      navigator.mediaSession.setActionHandler('nexttrack', function () {
        if (activeMusicProvider === 'jamendo') { playNextJamendo(); }
        if (activeMusicProvider === 'spotify') { advanceSpotifyTrack(); }
      });
      navigator.mediaSession.setActionHandler('seekto', function (details) {
        const audio = document.getElementById('jamendo-player');
        if (activeMusicProvider === 'jamendo' && audio && Number.isFinite(details.seekTime)) {
          audio.currentTime = details.seekTime;
          updateMediaPositionState();
        }
      });
      navigator.mediaSession.setActionHandler('seekbackward', function (details) {
        const audio = document.getElementById('jamendo-player');
        if (activeMusicProvider === 'jamendo' && audio) {
          audio.currentTime = Math.max(audio.currentTime - (details.seekOffset || 10), 0);
          updateMediaPositionState();
        }
      });
      navigator.mediaSession.setActionHandler('seekforward', function (details) {
        const audio = document.getElementById('jamendo-player');
        if (activeMusicProvider === 'jamendo' && audio) {
          audio.currentTime = Math.min(audio.currentTime + (details.seekOffset || 10), audio.duration || audio.currentTime);
          updateMediaPositionState();
        }
      });
      navigator.mediaSession.setActionHandler('stop', function () {
        const audio = document.getElementById('jamendo-player');
        if (activeMusicProvider === 'jamendo' && audio) {
          jamendoUserInitiatedPause = true;
          audio.pause();
          audio.currentTime = 0;
          if ('mediaSession' in navigator) { navigator.mediaSession.playbackState = 'paused'; }
        }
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
    if (spotifyPlaybackPlayer && activeMusicProvider === 'spotify') {
      spotifyPlaybackPlayer.pause().catch(function () {});
    }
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
    setMusicPlayerStatus('Memuat pemutar Spotifyâ€¦');
    renderSpotifyFallback(track);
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
      || Boolean(activeMusicProvider === 'jamendo' && audio && (audio.src || !audio.paused))
      || Boolean(jamendoCurrentTrack);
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
    setMediaMetadata(track.title, track.artist, track.image);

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
    savePlayerState(true);
    audio.play().catch(function () {
      setJamendoPlayState(false);
      setMusicPlayerStatus('Lagu tidak dapat diputar. Coba lagi atau pilih lagu lain.');
    });
  }

  // ---------- Modal Konfirmasi Kustom (Menggantikan confirm bawaan browser) ----------
  function initializeCustomConfirm() {
    const modal = document.getElementById('rr-confirm-modal');
    if (!modal || modal._rr_initialized) { return; }
    modal._rr_initialized = true;

    const titleEl = document.getElementById('rr-confirm-title');
    const descEl = document.getElementById('rr-confirm-message');
    const okBtn = document.getElementById('rr-confirm-ok');
    const cancelBtn = document.getElementById('rr-confirm-cancel');
    let pendingForm = null;

    function closeModal() {
      modal.classList.remove('is-open');
      setTimeout(function () { modal.hidden = true; }, 260);
      pendingForm = null;
    }

    function openModal(form, rawMessage) {
      pendingForm = form;
      let title = 'Konfirmasi Hapus';
      let desc = rawMessage || 'Apakah kamu yakin ingin menghapus data ini?';

      const lower = (rawMessage || '').toLowerCase();
      if (lower.includes('lagu') || lower.includes('playlist')) {
        title = 'Hapus Lagu dari Playlist?';
        desc = 'Lagu ini akan dikeluarkan dari playlist pribadimu. Kamu masih bisa menambahkannya kembali nanti.';
      } else if (lower.includes('percakapan') || lower.includes('curhat') || lower.includes('pesan')) {
        title = 'Hapus Percakapan Curhat?';
        desc = 'Riwayat percakapan ini beserta seluruh ceritamu di dalamnya akan dihapus secara permanen.';
      } else if (lower.includes('jurnal')) {
        title = 'Hapus Catatan Jurnal?';
        desc = 'Catatan jurnal ini akan dihapus secara permanen. RuangRasa menjaga penuh privasimu.';
      } else if (lower.includes('perasaan')) {
        title = 'Hapus Catatan Perasaan?';
        desc = 'Catatan check-in perasaan ini akan dihapus dari riwayat grafik perasaanmu.';
      } else if (lower.includes('akun')) {
        title = 'Hapus Akun Permanen?';
        desc = 'Seluruh data perasaan, jurnal, curhat, dan playlist akan dihapus selamanya. Ini tidak bisa dibatalkan.';
      }

      if (titleEl) { titleEl.textContent = title; }
      if (descEl) { descEl.textContent = desc; }

      modal.hidden = false;
      void modal.offsetWidth;
      modal.classList.add('is-open');
      if (cancelBtn) { cancelBtn.focus(); }
    }

    if (cancelBtn) {
      cancelBtn.addEventListener('click', closeModal);
    }
    if (okBtn) {
      okBtn.addEventListener('click', function () {
        if (pendingForm) {
          const formToSubmit = pendingForm;
          closeModal();
          formToSubmit._rr_confirmed = true;
          if (typeof formToSubmit.requestSubmit === 'function') {
            formToSubmit.requestSubmit();
          } else {
            formToSubmit.submit();
          }
        }
      });
    }

    modal.addEventListener('click', function (e) {
      if (e.target === modal) {
        closeModal();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) {
        closeModal();
      }
    });

    document.addEventListener('submit', function (e) {
      const form = e.target;
      if (!form || !form.getAttribute) { return; }
      const msg = form.getAttribute('data-confirm');
      if (msg && !form._rr_confirmed) {
        e.preventDefault();
        e.stopImmediatePropagation();
        openModal(form, msg);
      }
    }, true);
  }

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
      updateMediaPositionState();
      setMusicPlayerStatus('');
      if ('mediaSession' in navigator) { navigator.mediaSession.playbackState = 'playing'; }
      savePlayerState(true);
      requestAudioWakeLock();
    }
  }, true);

  document.addEventListener('pause', function (e) {
    if (e.target && e.target.id === 'jamendo-player') {
      // Jika pause terjadi otomatis oleh browser saat tab pindah ke latar belakang di HP (bukan ditekan user):
      if (document.hidden && !jamendoUserInitiatedPause) {
        if ('mediaSession' in navigator) { navigator.mediaSession.playbackState = 'playing'; }
        setTimeout(function () {
          if (document.hidden && !jamendoUserInitiatedPause && e.target && e.target.paused) {
            e.target.play().catch(function () {});
          }
        }, 120);
        return;
      }
      setJamendoPlayState(false);
      if ('mediaSession' in navigator) { navigator.mediaSession.playbackState = 'paused'; }
      savePlayerState(false);
      releaseAudioWakeLock();
    }
  }, true);

  document.addEventListener('timeupdate', function (e) {
    if (e.target && e.target.id === 'jamendo-player') {
      updateJamendoProgress(e.target);
      updateMediaPositionState();
    }
  }, true);
  document.addEventListener('loadedmetadata', function (e) {
    if (e.target && e.target.id === 'jamendo-player') {
      updateJamendoProgress(e.target);
      updateMediaPositionState();
    }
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
      if (activeMusicProvider === 'spotify' && spotifyPlaybackPlayer) {
        spotifyPlaybackPlayer.togglePlay().catch(function () {
          setMusicPlayerStatus('Pemutar Spotify belum siap.');
        });
      }
      if (activeMusicProvider === 'jamendo' && audio) {
        if (audio.paused) {
          jamendoUserInitiatedPause = false;
          ensureMobileAudioKeepAlive();
          audio.play().catch(function () { setMusicPlayerStatus('Browser menahan pemutaran. Tekan putar sekali lagi.'); });
        } else {
          jamendoUserInitiatedPause = true;
          audio.pause();
        }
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
    if (e.target && e.target.id === 'jamendo-seek' && activeMusicProvider === 'spotify' && spotifyPlaybackPlayer && spotifyTrackDurationMs > 0) {
      spotifyPlaybackPlayer.seek((Number(e.target.value) / 1000) * spotifyTrackDurationMs).catch(function () {});
      return;
    }
    if (e.target && e.target.id === 'jamendo-volume' && activeMusicProvider === 'spotify' && spotifyPlaybackPlayer) {
      spotifyPlaybackPlayer.setVolume(Number(e.target.value)).catch(function () {});
      return;
    }
    if (!audio) { return; }
    if (e.target && e.target.id === 'jamendo-seek' && Number.isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = (Number(e.target.value) / 1000) * audio.duration;
      updateMediaPositionState();
    }
    if (e.target && e.target.id === 'jamendo-volume') {
      audio.volume = Number(e.target.value);
      savePlayerState();
    }
  });

  function handleVisibilityChange() {
    const audio = document.getElementById('jamendo-player');
    ensureMobileAudioKeepAlive();
    if (!document.hidden) {
      requestAudioWakeLock();
      if (activeMusicProvider === 'jamendo' && audio && jamendoCurrentTrack) {
        try {
          const raw = localStorage.getItem('rr_music_state');
          if (raw) {
            const state = JSON.parse(raw);
            if (state && state.playing && audio.paused && !jamendoUserInitiatedPause) {
              audio.play().catch(function () {});
            }
          }
        } catch (_) {}
      }
    } else {
      if (activeMusicProvider === 'jamendo' && audio && !audio.paused) {
        if ('mediaSession' in navigator) {
          navigator.mediaSession.playbackState = 'playing';
        }
      }
    }
  }

  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('pageshow', handleVisibilityChange);
  window.addEventListener('focus', handleVisibilityChange);

  function restorePlayerState() {
    try {
      const raw = localStorage.getItem('rr_music_state');
      if (!raw) { return; }
      const state = JSON.parse(raw);
      if (!state || !state.track || !state.track.src) { return; }

      if (Date.now() - (state.timestamp || 0) > 12 * 3600 * 1000) { return; }

      const audio = document.getElementById('jamendo-player');
      if (!audio) { return; }

      activeMusicProvider = 'jamendo';
      jamendoCurrentTrack = state.track;
      jamendoCurrentSrc = state.track.src;
      jamendoQueue = Array.isArray(state.queue) ? state.queue : [];
      jamendoHistory = Array.isArray(state.history) ? state.history : [];
      jamendoCandidates = Array.isArray(state.candidates) ? state.candidates : [];

      setJamendoTrack(state.track);
      setMediaMetadata(state.track.title, state.track.artist, state.track.image);

      audio.src = state.track.src;
      audio.preload = 'auto';
      if (Number.isFinite(state.volume)) { audio.volume = state.volume; }
      if (Number.isFinite(state.time) && state.time > 0) {
        audio.currentTime = state.time;
      }

      const controls = document.getElementById('music-player-controls');
      const progress = document.getElementById('jamendo-player-progress');
      const volume = document.getElementById('jamendo-player-volume');
      const empty = document.getElementById('music-player-empty');
      if (controls) { controls.hidden = false; }
      if (progress) { progress.hidden = false; }
      if (volume) { volume.hidden = false; }
      if (empty) { empty.hidden = true; }

      if (state.playing) {
        setJamendoPlayState(true);
        audio.play().then(function () {
          requestAudioWakeLock();
        }).catch(function () {
          setJamendoPlayState(false);
          setMusicPlayerStatus('Tekan putar untuk melanjutkan musik.');
        });
      } else {
        setJamendoPlayState(false);
      }
    } catch (_) {}
  }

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

  // ---------- Halaman Awal / Landing Interaktif ----------
  let breathingInterval = null;
  let breathingPhase = 0;
  let breathingCycle = 1;
  let breathingRunning = false;
  let breathingTimerCount = 0;

  function stopBreathingExercise() {
    clearInterval(breathingInterval);
    breathingInterval = null;
    breathingRunning = false;
    const core = document.getElementById('breathing-core');
    const stateText = document.getElementById('breathing-state-text');
    const timerText = document.getElementById('breathing-timer-text');
    const btnText = document.getElementById('breathing-btn-text');
    const icon = document.getElementById('breathing-icon');
    const cycleInfo = document.getElementById('breathing-cycle-info');
    if (core) { core.className = 'rr-breathing-core'; }
    if (stateText) { stateText.textContent = 'Mulai Latihan'; }
    if (timerText) { timerText.textContent = '4-4-4'; }
    if (btnText) { btnText.textContent = 'Mulai Napas Tenang'; }
    if (icon) { icon.className = 'bi bi-play-fill me-1'; }
    if (cycleInfo) { cycleInfo.textContent = 'Siklus: Siap'; }
  }

  function initializeLanding() {
    // 1. Scroll Reveal Observer
    const reveals = document.querySelectorAll('.rr-reveal');
    if (reveals.length > 0) {
      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              observer.unobserve(entry.target);
            }
          });
        }, { threshold: 0.12 });
        reveals.forEach(function (el) { observer.observe(el); });
      } else {
        reveals.forEach(function (el) { el.classList.add('is-revealed'); });
      }
    }

    // 2. Interactive Mood Arch
    const arch = document.getElementById('mood-interactive-arch');
    if (arch) {
      const dots = arch.querySelectorAll('.rr-arch-dot');
      const aura = document.getElementById('arch-aura');
      const defaultView = document.getElementById('arch-default-view');
      const activeView = document.getElementById('arch-active-view');
      const moodBadge = document.getElementById('arch-mood-badge');
      const moodIcon = document.getElementById('arch-mood-icon');
      const moodLabel = document.getElementById('arch-mood-label');
      const moodQuote = document.getElementById('arch-mood-quote');
      const moodHint = document.getElementById('arch-mood-hint');

      const quotes = {
        sedih: 'Hati yang terasa berat boleh menangis. Air mata adalah caramu menyembuhkan apa yang tidak sanggup diucapkan.',
        lelah: 'Tubuh dan pikiranmu sedang butuh jeda. Berhenti sejenak bukan berarti kamu menyerah.',
        kecewa: 'Harapan yang pupus memang menyakitkan. Beri waktu hatimu untuk pulih dan memaafkan situasi.',
        cemas: 'Tarik napas perlahan. Hal yang kamu khawatirkan belum tentu terjadi saat ini. Kamu aman.',
        marah: 'Rasa kesalmu valid. Mari beri ruang untuk meredakannya tanpa menyakiti dirimu sendiri.',
        tenang: 'Nikmati keheningan ini. Simpan rasa damai ini sebagai tempat beristirahat di hatimu.',
        bahagia: 'Rayakan senyum kecil ini. Kamu layak menikmati hari yang menyenangkan!'
      };

      dots.forEach(function (dot) {
        dot.addEventListener('click', function () {
          dots.forEach(function (d) { d.classList.remove('active'); });
          dot.classList.add('active');

          const mood = dot.getAttribute('data-mood') || '';
          const label = dot.getAttribute('data-label') || '';
          const icon = dot.getAttribute('data-icon') || '';
          const color = dot.getAttribute('data-color') || '#82977A';
          const hint = dot.getAttribute('data-hint') || '';

          if (aura) {
            aura.style.setProperty('--arch-glow-color', color);
            aura.style.opacity = '0.9';
          }
          if (moodBadge) {
            moodBadge.style.background = color;
          }
          if (moodIcon) {
            moodIcon.className = 'bi ' + icon;
          }
          if (moodLabel) {
            moodLabel.textContent = label;
          }
          if (moodQuote) {
            moodQuote.textContent = quotes[mood] || hint;
          }
          if (moodHint) {
            moodHint.textContent = hint;
          }

          if (defaultView) { defaultView.hidden = true; }
          if (activeView) {
            activeView.hidden = false;
          }
        });
      });
    }

    // 3. Calming Box Breathing Exercise
    const breathBtn = document.getElementById('btn-breathing-toggle');
    const breathCore = document.getElementById('breathing-core');
    const breathState = document.getElementById('breathing-state-text');
    const breathTimer = document.getElementById('breathing-timer-text');
    const breathBtnText = document.getElementById('breathing-btn-text');
    const breathIcon = document.getElementById('breathing-icon');
    const breathCycleInfo = document.getElementById('breathing-cycle-info');
    const breathInst = document.getElementById('breathing-instruction');

    if (breathBtn && breathCore) {
      stopBreathingExercise();

      const phases = [
        { name: 'Tarik Napas', duration: 4, cls: 'inhale', inst: 'Hirup napas perlahan melalui hidung...' },
        { name: 'Tahan', duration: 4, cls: 'hold', inst: 'Tahan napasmu dengan lembut, rasakan ketenangan...' },
        { name: 'Hembuskan', duration: 4, cls: 'exhale', inst: 'Keluarkan napas perlahan melalui mulut...' },
        { name: 'Rileks', duration: 2, cls: 'rest', inst: 'Biarkan tubuhmu terasa ringan sejenak...' }
      ];

      function stepPhase() {
        if (!breathingRunning) { return; }
        const current = phases[breathingPhase];
        breathCore.className = 'rr-breathing-core ' + current.cls;
        breathState.textContent = current.name;
        if (breathInst) { breathInst.textContent = current.inst; }
        breathingTimerCount = current.duration;
        breathTimer.textContent = breathingTimerCount + 's';

        clearInterval(breathingInterval);
        breathingInterval = setInterval(function () {
          if (!breathingRunning) { return; }
          breathingTimerCount--;
          if (breathingTimerCount > 0) {
            breathTimer.textContent = breathingTimerCount + 's';
          } else {
            clearInterval(breathingInterval);
            breathingPhase = (breathingPhase + 1) % phases.length;
            if (breathingPhase === 0) {
              breathingCycle++;
              if (breathCycleInfo) { breathCycleInfo.textContent = 'Siklus: ' + breathingCycle + '/3'; }
            }
            stepPhase();
          }
        }, 1000);
      }

      breathBtn.addEventListener('click', function () {
        if (breathingRunning) {
          stopBreathingExercise();
          if (breathInst) { breathInst.textContent = 'Latihan dijeda. Tekan mulai kapan saja kamu siap.'; }
        } else {
          breathingRunning = true;
          breathingPhase = 0;
          breathingCycle = 1;
          if (breathBtnText) { breathBtnText.textContent = 'Jeda Latihan'; }
          if (breathIcon) { breathIcon.className = 'bi bi-pause-fill me-1'; }
          if (breathCycleInfo) { breathCycleInfo.textContent = 'Siklus: 1/3'; }
          stepPhase();
        }
      });
    }

    // 4. Live Chat Empathy Simulator
    const curhatChips = document.querySelectorAll('.btn-demo-chip');
    const demoUser = document.getElementById('demo-user-bubble');
    const demoAi = document.getElementById('demo-ai-text');
    const demoTyping = document.getElementById('demo-typing');

    if (curhatChips.length > 0 && demoUser && demoAi && demoTyping) {
      const demoData = [
        {
          user: '"Hari ini rasanya capek banget dan hampa..."',
          ai: '"Aku mendengarkanmu. Rasa lelah dan hampa itu nyata, dan kamu tidak perlu memaksakan diri terlihat kuat hari ini. Mau ceritakan apa yang paling menguras energimu?"'
        },
        {
          user: '"Banyak pikiran numpuk sampai susah tenang..."',
          ai: '"Wajar sekali merasa cemas saat banyak hal berkecamuk di kepala. Mari tarik napas sejenak bersama. Apa satu hal kecil yang paling mendesak di pikiranmu sekarang?"'
        },
        {
          user: '"Ada hal kecil yang bikin aku senang hari ini!"',
          ai: '"Senang sekali mendengarnya! Hal sekecil apa pun sangat berharga untuk dirayakan. Boleh aku tahu apa hal baik yang membuat hatimu tersenyum hari ini?"'
        }
      ];

      curhatChips.forEach(function (chip) {
        chip.addEventListener('click', function () {
          curhatChips.forEach(function (c) { c.classList.remove('active'); });
          chip.classList.add('active');

          const idx = parseInt(chip.getAttribute('data-curhat-index') || '0', 10);
          const data = demoData[idx] || demoData[0];

          demoUser.textContent = data.user;
          demoAi.hidden = true;
          demoTyping.hidden = false;

          setTimeout(function () {
            demoTyping.hidden = true;
            demoAi.textContent = data.ai;
            demoAi.hidden = false;
          }, 650);
        });
      });
    }

    // 5. Interactive Prompts Shuffler
    const shuffleBtn = document.getElementById('btn-shuffle-prompts');
    const shuffleIcon = document.getElementById('shuffle-icon');
    const promptCards = document.querySelectorAll('.interactive-prompt');
    const copyToast = document.getElementById('prompt-copied-toast');

    if (shuffleBtn && promptCards.length > 0) {
      const promptSets = [
        [
          'Hal yang paling memenuhi pikiranku hari ini...',
          'Sekarang, yang paling aku butuhkan...',
          'Satu hal kecil yang berhasil kulalui...'
        ],
        [
          'Perasaan yang paling sulit kuungkapkan akhir-akhir ini...',
          'Jika hariku punya warna hari ini, warnanya adalah...',
          'Satu beban yang sebenarnya ingin kulepaskan...'
        ],
        [
          'Kapan terakhir kali aku merasa bangga pada diriku sendiri?',
          'Apa yang sebenarnya ingin kudengar dari seseorang hari ini?',
          'Hal apa yang membuatku merasa aman dan tenang?'
        ]
      ];

      let currentSetIdx = 0;
      let rot = 0;

      shuffleBtn.addEventListener('click', function () {
        rot += 360;
        if (shuffleIcon) {
          shuffleIcon.style.transition = 'transform 0.5s ease';
          shuffleIcon.style.transform = 'rotate(' + rot + 'deg)';
        }

        currentSetIdx = (currentSetIdx + 1) % promptSets.length;
        const set = promptSets[currentSetIdx];

        promptCards.forEach(function (card, i) {
          card.style.opacity = '0.3';
          card.style.transform = 'scale(0.96)';
          card.classList.remove('is-selected');

          setTimeout(function () {
            const textEl = card.querySelector('.prompt-text');
            if (textEl && set[i]) { textEl.textContent = set[i]; }
            card.style.opacity = '1';
            card.style.transform = 'none';
          }, 200);
        });
      });

      promptCards.forEach(function (card) {
        card.addEventListener('click', function () {
          promptCards.forEach(function (c) { c.classList.remove('is-selected'); });
          card.classList.add('is-selected');

          const textEl = card.querySelector('.prompt-text');
          const promptText = textEl ? textEl.textContent.trim() : '';
          if (promptText && navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(promptText).then(function () {
              if (copyToast) {
                copyToast.innerHTML = '<i class="bi bi-check-circle-fill me-1"></i> Kalimat disalin! Siap kamu tempel saat bercerita.';
                setTimeout(function () { if (copyToast) { copyToast.innerHTML = ''; } }, 3500);
              }
            }).catch(function () {});
          }
        });
      });
    }
  }

  // ---------- Password Visibility Toggle & Live Strength Meter ----------
  function initializePasswordToggles() {
    const passwordInputs = document.querySelectorAll('input[type="password"]');
    passwordInputs.forEach(function (input) {
      if (input.dataset.hasToggle) { return; }
      input.dataset.hasToggle = 'true';

      const wrapper = document.createElement('div');
      wrapper.className = 'rr-password-wrapper';
      input.parentNode.insertBefore(wrapper, input);
      wrapper.appendChild(input);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rr-password-toggle';
      btn.setAttribute('aria-label', 'Lihat atau sembunyikan password');
      btn.tabIndex = -1;
      btn.innerHTML = '<i class="bi bi-eye"></i>';

      btn.addEventListener('click', function () {
        const isPassword = input.type === 'password';
        input.type = isPassword ? 'text' : 'password';
        btn.innerHTML = isPassword ? '<i class="bi bi-eye-slash"></i>' : '<i class="bi bi-eye"></i>';
        btn.setAttribute('aria-label', isPassword ? 'Sembunyikan password' : 'Lihat password');
      });

      wrapper.appendChild(btn);
    });
  }

  function initializePasswordMeter() {
    const pwdInput = document.querySelector('form[action*="daftar"] input#password, form[action*="password"] input#password');
    if (!pwdInput || pwdInput.dataset.hasMeter) { return; }
    pwdInput.dataset.hasMeter = 'true';

    const meter = document.createElement('div');
    meter.className = 'rr-password-meter';
    const fill = document.createElement('div');
    fill.className = 'rr-password-meter-fill';
    meter.appendChild(fill);

    const helper = document.createElement('div');
    helper.className = 'small mt-1 text-muted';
    helper.id = 'password-meter-feedback';

    const parent = pwdInput.closest('.rr-password-wrapper') || pwdInput;
    if (parent.nextSibling) {
      parent.parentNode.insertBefore(meter, parent.nextSibling);
      parent.parentNode.insertBefore(helper, meter.nextSibling);
    } else {
      parent.parentNode.appendChild(meter);
      parent.parentNode.appendChild(helper);
    }

    pwdInput.addEventListener('input', function () {
      const val = pwdInput.value;
      if (val.length === 0) {
        fill.style.width = '0%';
        helper.textContent = '';
        return;
      }

      const hasLen = val.length >= 12;
      const hasLetters = /[a-zA-Z]/.test(val);
      const hasNumbers = /[0-9]/.test(val);

      let score = 0;
      if (hasLen) { score++; }
      if (hasLetters) { score++; }
      if (hasNumbers) { score++; }

      if (score === 1) {
        fill.style.width = '33%';
        fill.style.backgroundColor = '#C0645A';
        helper.textContent = 'Kurang kuat: pastikan minimal 12 karakter dan kombinasi huruf & angka.';
        helper.style.color = '#C0645A';
      } else if (score === 2) {
        fill.style.width = '66%';
        fill.style.backgroundColor = '#D9A53A';
        helper.textContent = 'Cukup: ' + (!hasLen ? 'tambah hingga 12 karakter.' : 'tambahkan huruf dan angka.');
        helper.style.color = '#B58B6B';
      } else if (score === 3) {
        fill.style.width = '100%';
        fill.style.backgroundColor = '#82977A';
        helper.textContent = 'Kuat: memenuhi seluruh syarat keamanan!';
        helper.style.color = '#344638';
      }
    });
  }

  // ---------- Live Mood & Intensity Interactions ----------
  function initializeMoodFormInteractions() {
    const moodRadios = document.querySelectorAll('input[name="mood"]');
    if (moodRadios.length === 0) { return; }

    const intensityMap = {
      '': '1 = ringan, 5 = sangat kuat.',
      '1': '1 = Sangat ringan, hampir tidak terasa',
      '2': '2 = Ringan, terasa sepintas',
      '3': '3 = Sedang, mulai memengaruhi harimu',
      '4': '4 = Kuat, sangat terasa di tubuh dan pikiran',
      '5': '5 = Sangat kuat, mendominasi perhatianmu'
    };

    moodRadios.forEach(function (radio) {
      radio.addEventListener('change', function () {
        if (!radio.checked) { return; }
        const chip = radio.closest('.mood-chip');
        const form = radio.closest('form');
        const panel = radio.closest('.rr-panel');
        if (!chip || !panel) { return; }

        const color = chip.style.getPropertyValue('--m') || '#82977A';
        const soft = chip.style.getPropertyValue('--ms') || '#E6ECE0';

        panel.classList.add('rr-panel-mood-tint');
        panel.style.backgroundColor = soft;
        panel.style.borderColor = color;

        let feedback = form.querySelector('.rr-mood-live-feedback');
        if (!feedback) {
          feedback = document.createElement('div');
          feedback.className = 'rr-mood-live-feedback small text-center my-2 fw-semibold';
          const fieldset = radio.closest('fieldset');
          if (fieldset && fieldset.nextSibling) {
            fieldset.parentNode.insertBefore(feedback, fieldset.nextSibling);
          }
        }
        const moodName = chip.textContent.trim();
        feedback.innerHTML = '<span class="badge rounded-pill text-white" style="background:' + color + '"><i class="bi bi-heart-fill me-1"></i> ' + moodName + '</span>';
        feedback.style.animation = 'moodPop 0.3s ease';
      });

      if (radio.checked) {
        radio.dispatchEvent(new Event('change'));
      }
    });

    const intensityRadios = document.querySelectorAll('input[name="intensity"]');
    intensityRadios.forEach(function (radio) {
      radio.addEventListener('change', function () {
        if (!radio.checked) { return; }
        const form = radio.closest('form');
        if (!form) { return; }
        const formText = form.querySelector('.form-text');
        if (formText && intensityMap[radio.value] !== undefined) {
          formText.textContent = intensityMap[radio.value];
          formText.style.color = 'var(--rr-forest)';
          formText.style.fontWeight = '500';
        }
      });
    });
  }

  // ---------- Auto-expanding Textareas & Word Counters ----------
  function initializeAutoResizeTextareas() {
    const textareas = document.querySelectorAll('textarea');
    textareas.forEach(function (ta) {
      if (ta.dataset.hasAutoResize) { return; }
      ta.dataset.hasAutoResize = 'true';

      function resize() {
        ta.style.height = 'auto';
        ta.style.height = Math.min(ta.scrollHeight, 220) + 'px';
      }

      ta.addEventListener('input', resize);
      if (ta.value.length > 0) {
        resize();
      }
    });

    const journalBody = document.getElementById('body');
    if (journalBody && !journalBody.dataset.hasWordCounter) {
      journalBody.dataset.hasWordCounter = 'true';
      const counterDiv = document.createElement('div');
      counterDiv.className = 'small text-muted mt-1 text-end';
      counterDiv.id = 'journal-live-word-count';
      counterDiv.textContent = '0 kata · ~0 menit membaca';
      journalBody.parentNode.appendChild(counterDiv);

      journalBody.addEventListener('input', function () {
        const text = journalBody.value.trim();
        const words = text ? text.split(/\s+/).length : 0;
        const readTime = Math.ceil(words / 180);
        counterDiv.textContent = words + ' kata · ~' + (words > 0 ? readTime : 0) + ' menit membaca';
      });
    }
  }

  // ---------- Quick Curhat Starters Chips ----------
  function initializeQuickCurhatChips() {
    const chatForm = document.getElementById('chat-form');
    if (!chatForm || chatForm.dataset.hasQuickChips) { return; }
    chatForm.dataset.hasQuickChips = 'true';

    const textarea = chatForm.querySelector('textarea[name="message"]');
    if (!textarea) { return; }

    const chipsContainer = document.createElement('div');
    chipsContainer.className = 'chat-quick-chips';

    const starterPrompts = [
      'Tolong dengarkan dulu tanpa nasihat ya...',
      'Hari ini rasanya capek dan kewalahan...',
      'Ada hal yang bikin aku cemas akhir-akhir ini...',
      'Aku bingung harus mulai cerita dari mana...'
    ];

    starterPrompts.forEach(function (prompt) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chat-quick-chip';
      chip.innerHTML = '<i class="bi bi-chat-dots me-1"></i>' + prompt;
      chip.addEventListener('click', function () {
        textarea.value = prompt;
        textarea.focus();
        textarea.dispatchEvent(new Event('input'));
      });
      chipsContainer.appendChild(chip);
    });

    chatForm.parentNode.insertBefore(chipsContainer, chatForm);
  }

  // ---------- Animated Number Counters ----------
  function initializeStatCounters() {
    const numbers = document.querySelectorAll('.rr-counter-number');
    numbers.forEach(function (el) {
      const target = parseInt(el.textContent.trim(), 10);
      if (isNaN(target) || target <= 0 || el.dataset.animated) { return; }
      el.dataset.animated = 'true';
      el.textContent = '0';

      const duration = 700;
      const start = performance.now();

      function updateCounter(now) {
        const progress = Math.min((now - start) / duration, 1);
        const current = Math.floor(progress * target);
        el.textContent = String(current);
        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        } else {
          el.textContent = String(target);
        }
      }
      requestAnimationFrame(updateCounter);
    });
  }

  // ---------- Gentle Daily Reminder Notification ----------
  function initializeGentleReminder() {
    const reminder = document.getElementById('rr-gentle-reminder');
    if (!reminder || reminder._rr_initialized) { return; }
    reminder._rr_initialized = true;

    // Periksa apakah sudah ditutup di sesi browsing hari ini
    const todayKey = 'rr_reminder_' + new Date().toISOString().slice(0, 10);
    if (sessionStorage.getItem(todayKey)) {
      return;
    }

    const userName = reminder.getAttribute('data-user-name') || 'Teman';
    const hasMood = reminder.getAttribute('data-has-mood') === '1';
    const hasChat = reminder.getAttribute('data-has-chat') === '1';

    // Jika hari ini pengguna sudah check-in dan sudah curhat, tidak perlu diingatkan
    if (hasMood && hasChat) {
      return;
    }

    const iconEl = document.getElementById('rr-reminder-icon');
    const badgeEl = document.getElementById('rr-reminder-badge');
    const titleEl = document.getElementById('rr-reminder-title');
    const textEl = document.getElementById('rr-reminder-text');
    const btnEl = document.getElementById('rr-reminder-btn');
    const closeBtn = document.getElementById('rr-reminder-close');
    const snoozeBtn = document.getElementById('rr-reminder-snooze');

    const curhatUrl = reminder.getAttribute('data-curhat-url') || '/curhat';
    const moodUrl = reminder.getAttribute('data-mood-url') || '/perasaan';

    if (!hasChat && !hasMood) {
      if (badgeEl) { badgeEl.textContent = 'Menyapa Hatimu'; }
      if (titleEl) { titleEl.textContent = 'Hari ini belum curhat dong...'; }
      if (textEl) { textEl.textContent = 'Hai ' + userName + ', ada cerita atau beban yang mengganjal hari ini? Curhat dong, aku selalu siap mendengarkanmu.'; }
      if (btnEl) {
        btnEl.href = curhatUrl;
        btnEl.innerHTML = '<i class="bi bi-chat-heart-fill me-1"></i>Curhat Sekarang';
      }
      if (iconEl) { iconEl.className = 'bi bi-chat-heart-fill'; }
    } else if (!hasChat) {
      if (badgeEl) { badgeEl.textContent = 'Teman Curhat'; }
      if (titleEl) { titleEl.textContent = 'Hari ini belum curhat dong...'; }
      if (textEl) { textEl.textContent = 'Hai ' + userName + ', luangkan beberapa menit untuk melegakan pikiranmu.'; }
      if (btnEl) {
        btnEl.href = curhatUrl;
        btnEl.innerHTML = '<i class="bi bi-chat-heart-fill me-1"></i>Curhat Dong';
      }
      if (iconEl) { iconEl.className = 'bi bi-chat-dots-fill'; }
    } else {
      if (badgeEl) { badgeEl.textContent = 'Perjalanan Perasaan'; }
      if (titleEl) { titleEl.textContent = 'Hari ini belum check-in perasaan'; }
      if (textEl) { textEl.textContent = 'Hai ' + userName + ', bagaimana cuaca hatimu hari ini? Tandai perasaanmu sejenak.'; }
      if (btnEl) {
        btnEl.href = moodUrl;
        btnEl.innerHTML = '<i class="bi bi-heart-pulse-fill me-1"></i>Check-in Perasaan';
      }
      if (iconEl) { iconEl.className = 'bi bi-heart-pulse-fill'; }
    }

    function dismissReminder() {
      reminder.classList.remove('is-visible');
      sessionStorage.setItem(todayKey, 'dismissed');
      setTimeout(function () { reminder.hidden = true; }, 420);
    }

    if (closeBtn) { closeBtn.addEventListener('click', dismissReminder); }
    if (snoozeBtn) { snoozeBtn.addEventListener('click', dismissReminder); }

    // Tampilkan secara halus setelah 2.2 detik halaman termuat
    setTimeout(function () {
      reminder.hidden = false;
      void reminder.offsetWidth;
      reminder.classList.add('is-visible');

    }, 2200);
  }

  function initializePage() {
    initializeChat();
    initializeMoodChart();
    initializeLanding();
    initializePasswordToggles();
    initializePasswordMeter();
    initializeMoodFormInteractions();
    initializeAutoResizeTextareas();
    initializeQuickCurhatChips();
    initializeStatCounters();
    initializeCustomConfirm();
    initializeGentleReminder();
    initializeSpotifyPlaybackSdk();
  }
  initializePage();
  restorePlayerState();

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
    if (progress) { progress.hidden = !spotifyPlaybackConfig; }
    if (volume) { volume.hidden = !spotifyPlaybackConfig; }
    if (playPause) { playPause.hidden = !spotifyPlaybackConfig; }
    if (nextButton) { nextButton.hidden = false; }
    if (previousButton) { previousButton.disabled = true; }
    if (spotifyLink) {
      spotifyLink.href = 'https://open.spotify.com/track/' + id;
      spotifyLink.hidden = false;
    }
    activeMusicProvider = 'spotify';
    setJamendoPlayState(false);
    setPlayerTrack(track);
    setMediaMetadata(track.title, track.artist, track.image);
    setPlayerOpen(true, true);
    if (spotifyPlaybackConfig) {
      if (spotifyFrame) { spotifyFrame.replaceChildren(); spotifyFrame.hidden = true; }
      setMusicPlayerStatus('Menyambungkan pemutar Spotify...');
      playSpotifySdkTrack(track);
    } else {
      setMusicPlayerStatus('Memuat Spotify…');
      renderSpotifyEmbed(track);
    }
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

  // Normalisasi URL internal (menghubungkan path internal tanpa terganggu oleh perbedaan domain APP_URL vs localhost)
  function toInternalUrl(rawHref) {
    try {
      const parsed = new URL(rawHref, window.location.href);
      return window.location.origin + parsed.pathname + parsed.search + parsed.hash;
    } catch (_) {
      return null;
    }
  }

  function isInternalNavigableLink(link) {
    if (!link || link.target === '_blank' || link.hasAttribute('download') || link.hasAttribute('data-full-navigation')) { return false; }
    const rawHref = link.getAttribute('href');
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('javascript:')) { return false; }

    try {
      const target = new URL(link.href, window.location.href);
      // Abaikan tautan ke domain pihak ketiga (Spotify, Jamendo, Google, Lisensi CC)
      if (/spotify\.com|jamendo\.com|google\.com|googleapis\.com|creativecommons\.org/i.test(target.hostname)) {
        return false;
      }
      // Abaikan rute logout
      if (/\/(keluar|logout)\/?$/i.test(target.pathname)) {
        return false;
      }
      // Jangan reload jika hanya klik URL yang sama persis dengan hash
      if (target.pathname === window.location.pathname && target.search === window.location.search && target.hash) {
        return false;
      }
      // Tautan di dalam layout aplikasi
      return Boolean(link.closest('.rr-top, .rr-bottom, .rr-brand, .dropdown-menu, #konten, .chat-box, .rr-panel'));
    } catch (_) {
      return false;
    }
  }

  // Ganti isi halaman sambil mempertahankan pemutar yang berada di luar #konten.
  function renderPage(html, url, addHistory) {
    try {
      const next = new DOMParser().parseFromString(html, 'text/html');
      const incoming = next.querySelector('#konten');
      const current = document.querySelector('#konten');
      if (!incoming || !current || next.body.classList.contains('rr-auth') !== document.body.classList.contains('rr-auth')) {
        return false;
      }
      current.innerHTML = incoming.innerHTML;
      document.title = next.title || document.title;
      document.body.classList.toggle('rr-chat-page', next.body.classList.contains('rr-chat-page'));

      // Sinkronkan token CSRF baru jika ada
      const nextCsrf = next.querySelector('meta[name="csrf-token"]');
      if (nextCsrf) {
        const curCsrf = document.querySelector('meta[name="csrf-token"]');
        if (curCsrf) { curCsrf.setAttribute('content', nextCsrf.getAttribute('content')); }
      }

      // Perbarui navigasi aktif (desktop & mobile)
      ['.rr-nav', '.rr-bottom'].forEach(function (selector) {
        document.querySelectorAll(selector + ' a').forEach(function (link) {
          const match = Array.from(next.querySelectorAll(selector + ' a')).find(function (candidate) {
            return candidate.pathname === link.pathname;
          });
          if (match) { link.className = match.className; }
        });
      });

      if (addHistory) {
        const cleanUrl = toInternalUrl(url);
        if (cleanUrl) { history.pushState({}, '', cleanUrl); }
      }
      window.scrollTo(0, 0);

      try {
        initializePage();
      } catch (err) {
        console.warn('initializePage error:', err);
      }

      return true;
    } catch (err) {
      console.warn('renderPage error:', err);
      return false;
    }
  }

  async function visit(url, addHistory) {
    const internalUrl = toInternalUrl(url) || url;
    try {
      const response = await fetch(internalUrl, {
        headers: { 'X-Requested-With': 'XMLHttpRequest', 'Accept': 'text/html' }
      });
      if (!response.ok) { window.location.href = internalUrl; return; }
      const html = await response.text();
      const finalUrl = response.url ? (toInternalUrl(response.url) || internalUrl) : internalUrl;
      if (!renderPage(html, finalUrl, addHistory)) { window.location.href = internalUrl; }
    } catch (_) {
      window.location.href = internalUrl;
    }
  }

  // Semua form halaman yang berhasil diarahkan ulang diproses tanpa membongkar pemutar.
  document.addEventListener('submit', async function (e) {
    const form = e.target;
    if (e.defaultPrevented || !form || form.method.toLowerCase() === 'get' || form.target === '_blank') { return; }
    // Chat interaktif ditangani oleh script chat mandiri
    if (form.id === 'chat-form') { return; }

    const rawAction = form.getAttribute('action') || window.location.href;
    const internalAction = toInternalUrl(rawAction);
    if (!internalAction) { return; }

    const parsedAction = new URL(internalAction);
    if (/\/(keluar|logout)\/?$/i.test(parsedAction.pathname)) { return; }

    // Intersep form jika player aktif atau form ditandai preserve
    if (!hasActivePlayer() && !form.hasAttribute('data-preserve-player-navigation')) { return; }

    e.preventDefault();
    const submitter = e.submitter;
    if (submitter) { submitter.disabled = true; }
    setMusicPlayerStatus('Menyimpan…');
    try {
      const response = await fetch(internalAction, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'X-Requested-With': 'XMLHttpRequest', 'Accept': 'text/html' },
      });
      if (!response.ok) { throw new Error('Permintaan gagal'); }
      const html = await response.text();
      const redirectUrl = response.url ? (toInternalUrl(response.url) || internalAction) : internalAction;
      if (!renderPage(html, redirectUrl, true)) { throw new Error('Halaman tujuan tidak dapat dimuat'); }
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
      const rawAction = form.getAttribute('action') || window.location.href;
      const target = new URL(toInternalUrl(rawAction) || rawAction);
      new FormData(form).forEach(function (value, key) { target.searchParams.set(key, value); });
      musicSearchController = new AbortController();
      if (status) { status.textContent = 'Mencari lagu…'; }
      try {
        const response = await fetch(target.href, {
          headers: { 'X-Requested-With': 'XMLHttpRequest', 'Accept': 'text/html' },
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
    if (!isInternalNavigableLink(link)) { return; }
    const targetUrl = toInternalUrl(link.href);
    if (!targetUrl) { return; }

    e.preventDefault();
    visit(targetUrl, true);
  });

  document.addEventListener('submit', function (e) {
    const form = e.target;
    if (!form || form.method.toLowerCase() !== 'get' || !form.closest('#konten')) { return; }
    const rawAction = form.getAttribute('action') || window.location.href;
    const targetUrl = toInternalUrl(rawAction);
    if (!targetUrl) { return; }

    e.preventDefault();
    const target = new URL(targetUrl);
    new FormData(form).forEach(function (value, key) { target.searchParams.set(key, value); });
    visit(target.href, true);
  });

  window.addEventListener('popstate', function () {
    const curUrl = toInternalUrl(window.location.href) || window.location.href;
    visit(curUrl, false);
  });
})();
