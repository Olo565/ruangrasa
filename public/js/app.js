/* RuangRasa - JavaScript seperlunya (tanpa framework) */
(function () {
  'use strict';

  // Browser native constraint messages follow the browser language, not <html lang>.
  // Replace them with Indonesian while keeping native form validation enabled.
  document.addEventListener('invalid', function (event) {
    const field = event.target;
    if (!field || typeof field.setCustomValidity !== 'function' || !field.validity) { return; }

    let label = field.labels && field.labels.length ? field.labels[0].textContent.trim() : '';
    if (!label) { label = field.getAttribute('aria-label') || field.name || 'Kolom ini'; }
    label = label.replace(/\s+/g, ' ');

    let message = '';
    if (field.validity.valueMissing) {
      message = label + ' wajib diisi.';
    } else if (field.validity.typeMismatch && field.type === 'email') {
      message = 'Masukkan alamat email dengan format yang benar.';
    } else if (field.validity.typeMismatch && field.type === 'url') {
      message = 'Masukkan tautan dengan format yang benar.';
    } else if (field.validity.tooShort) {
      message = label + ' minimal ' + field.minLength + ' karakter.';
    } else if (field.validity.tooLong) {
      message = label + ' maksimal ' + field.maxLength + ' karakter.';
    } else if (field.validity.patternMismatch) {
      message = 'Format ' + label.toLowerCase() + ' tidak valid.';
    } else if (field.validity.rangeUnderflow) {
      message = label + ' tidak boleh kurang dari ' + field.min + '.';
    } else if (field.validity.rangeOverflow) {
      message = label + ' tidak boleh lebih dari ' + field.max + '.';
    } else if (field.validity.stepMismatch || field.validity.badInput) {
      message = 'Masukkan nilai ' + label.toLowerCase() + ' dengan format yang benar.';
    } else if (field.validity.typeMismatch) {
      message = 'Format ' + label.toLowerCase() + ' tidak valid.';
    } else if (field.validity.customError) {
      return;
    } else {
      message = 'Periksa kembali ' + label.toLowerCase() + '.';
    }

    field.setCustomValidity(message);
  }, true);

  document.addEventListener('input', function (event) {
    const field = event.target;
    if (field && typeof field.setCustomValidity === 'function') { field.setCustomValidity(''); }
  }, true);

  function getCsrfToken() {
    const meta = document.querySelector('meta[name="csrf-token"]');
    return meta ? (meta.getAttribute('content') || '') : '';
  }
  let activeMusicProvider = null;
  let jamendoCandidates = [];
  let jamendoQueue = [];
  let jamendoCurrentSrc = null;
  let jamendoCurrentTrack = null;
  let jamendoHistory = [];
  let jamendoPendingPlayback = null;
  let jamendoRetryTimer = null;
  let jamendoRetryAttempts = 0;
  let jamendoLastSavedTimeAt = 0;
  let spotifySdkPlayer = null;
  let spotifySdkDeviceId = null;
  let spotifySdkReady = false;
  let spotifySdkLoading = false;
  let spotifySdkUnsupported = false;
  let spotifySdkPremiumRequired = false;
  let spotifyAccessToken = null;
  let spotifyAccessTokenExpiresAt = 0;
  let spotifyTokenRequest = null;
  let spotifySdkHasTrack = false;
  let spotifySdkWasPlaying = false;
  let spotifySdkPlaying = false;
  let spotifyPendingTrack = null;
  let spotifyCurrentTrack = null;
  let spotifyCandidates = [];
  let spotifyQueue = [];
  let spotifyHistory = [];
  let spotifyCurrentId = null;
  let spotifyLastPlayback = null;
  let spotifyAdvancing = false;
  let spotifyApiFallbackTimer = null;
  let spotifyTrackDurationMs = 0;
  let spotifyEndTimer = null;
  let playerVolume = 1;

  function isSpotifyConnected() {
    const player = document.getElementById('spotify-player');
    const account = document.getElementById('spotify-account');
    return player?.dataset.spotifyConnected === '1' || account?.dataset.connected === '1';
  }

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

  function setPlayPauseButtonState(playing) {
    const button = document.getElementById('music-player-play-pause');
    if (button) {
      button.setAttribute('aria-label', playing ? 'Jeda' : 'Putar');
      button.innerHTML = playing ? '<i class="bi bi-pause-fill"></i>' : '<i class="bi bi-play-fill"></i>';
    }
    setPlayerPlaying(playing);
  }

  function setJamendoPlayState(playing) {
    setPlayPauseButtonState(playing);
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
      const volumeInput = document.getElementById('jamendo-volume');
      const currentVol = volumeInput ? Number(volumeInput.value) : (audio ? audio.volume : playerVolume);
      if (Number.isFinite(currentVol)) { playerVolume = currentVol; }
      const state = activeMusicProvider === 'spotify'
        ? {
            provider: 'spotify',
            track: spotifyCurrentTrack,
            time: 0,
            volume: playerVolume,
            playing: typeof playing === 'boolean' ? playing : spotifySdkPlaying,
            queue: spotifyQueue,
            history: spotifyHistory,
            candidates: spotifyCandidates,
            timestamp: Date.now()
          }
        : {
            provider: activeMusicProvider,
            track: jamendoCurrentTrack,
            time: audio ? audio.currentTime : 0,
            volume: audio ? audio.volume : playerVolume,
            playing: typeof playing === 'boolean' ? playing : (audio ? !audio.paused : false),
            queue: jamendoQueue,
            history: jamendoHistory,
            candidates: jamendoCandidates,
            timestamp: Date.now()
          };
      localStorage.setItem('rr_music_state', JSON.stringify(state));
    } catch (_) {}
  }

  function refreshJamendoTrackUrl(track) {
    const player = document.getElementById('spotify-player');
    const base = player?.dataset.jamendoTrackUrl;
    if (!track || !track.id || !base) {
      return Promise.reject(new Error('URL penyegar Jamendo tidak tersedia.'));
    }
    const endpoint = (toInternalUrl(base) || base).replace(/\/+$/, '') + '/' + encodeURIComponent(track.id);
    return fetch(endpoint, {
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' }
    }).then(function (response) {
      if (!response.ok) { throw new Error('Gagal memperbarui tautan Jamendo.'); }
      return response.json();
    }).then(function (data) {
      if (!data || !data.track || !/^https:\/\//i.test(data.track.audio || '')) {
        throw new Error('Tautan audio Jamendo tidak tersedia.');
      }
      track.src = data.track.audio;
      if (data.track.image && !track.image) { track.image = data.track.image; }
      return track;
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

  function configureJamendoUi() {
    const controls = document.getElementById('music-player-controls');
    const progress = document.getElementById('jamendo-player-progress');
    const volume = document.getElementById('jamendo-player-volume');
    const spotifyLink = document.getElementById('spotify-open-player');
    const playPause = document.getElementById('music-player-play-pause');
    const nextButton = document.getElementById('music-player-next');
    const previousButton = document.getElementById('music-player-previous');
    if (controls) { controls.hidden = false; }
    if (progress) { progress.hidden = false; }
    if (volume) { volume.hidden = false; }
    if (spotifyLink) { spotifyLink.hidden = true; }
    if (playPause) { playPause.hidden = false; }
    if (nextButton) { nextButton.hidden = false; }
    if (previousButton) { previousButton.disabled = jamendoHistory.length === 0; }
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
    configureJamendoUi();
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
    startJamendoTrack(previous, 'Memutar lagu sebelumnya…');
  }

  const jamendoAudio = document.getElementById('jamendo-player');
  if (jamendoAudio) {
    jamendoAudio.addEventListener('ended', function () {
      if (activeMusicProvider === 'jamendo') { playNextJamendo(); }
    });
  }

  function spotifyToken(forceRefresh) {
    if (!forceRefresh && spotifyAccessToken && spotifyAccessTokenExpiresAt > Date.now() + 30000) {
      return Promise.resolve(spotifyAccessToken);
    }
    if (!forceRefresh && spotifyTokenRequest) { return spotifyTokenRequest; }

    const player = document.getElementById('spotify-player');
    const rawUrl = player?.dataset.spotifyTokenUrl || '/musik/spotify/token';
    const baseUrl = toInternalUrl(rawUrl) || rawUrl;
    const url = forceRefresh ? baseUrl + (baseUrl.includes('?') ? '&' : '?') + 'refresh=1' : baseUrl;
    let request;
    request = fetch(url, { credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' } })
      .then(function (response) {
        if (!response.ok) {
          throw new Error(response.status === 401 ? 'Akun Spotify perlu dihubungkan kembali.' : 'Token Spotify belum tersedia.');
        }
        return response.json();
      }).then(function (data) {
        if (!data || typeof data.access_token !== 'string' || !data.access_token) {
          throw new Error('Token Spotify belum tersedia.');
        }
        spotifyAccessToken = data.access_token;
        const expiresIn = Number(data.expires_in);
        spotifyAccessTokenExpiresAt = Date.now() + (Number.isFinite(expiresIn) && expiresIn > 0 ? expiresIn * 1000 : 0);
        return spotifyAccessToken;
      }).finally(function () {
        if (spotifyTokenRequest === request) { spotifyTokenRequest = null; }
      });
    spotifyTokenRequest = request;
    return request;
  }

  function playSpotifySdkTrack(track, retried) {
    if (!track || !spotifySdkPlayer || !spotifySdkDeviceId) { return; }
    spotifySdkPlayer.activateElement().catch(function () {});
    spotifyToken(Boolean(retried)).then(function (token) {
      return fetch('https://api.spotify.com/v1/me/player/play?device_id=' + encodeURIComponent(spotifySdkDeviceId), {
        method: 'PUT',
        headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ uris: [track.uri] }),
      });
    }).then(async function (response) {
      if (response.status === 204 || response.ok) {
        spotifySdkHasTrack = true;
        spotifySdkPlaying = true;
        spotifySdkWasPlaying = true;
        spotifyPendingTrack = null;
        const host = document.getElementById('spotify-player-frame');
        if (host) { host.replaceChildren(); host.hidden = true; }
        setMusicPlayerStatus('Memutar penuh via Spotify');
        setPlayPauseButtonState(true);
        savePlayerState(true);
        return;
      }

      if (response.status === 401 && !retried) {
        playSpotifySdkTrack(track, true);
        return;
      }

      if (response.status === 404 && !retried) {
        const reconnected = await spotifySdkPlayer.connect().catch(function () { return false; });
        if (reconnected && spotifySdkDeviceId) {
          playSpotifySdkTrack(track, true);
          return;
        }
      }

      let payload = null;
      try { payload = await response.json(); } catch (_) {}
      const reason = payload?.error?.reason || '';
      if (response.status === 403 && reason === 'PREMIUM_REQUIRED') {
        spotifySdkPremiumRequired = true;
        spotifySdkHasTrack = false;
        spotifySdkPlaying = false;
        setPlayPauseButtonState(false);
        const playPause = document.getElementById('music-player-play-pause');
        const volume = document.getElementById('jamendo-player-volume');
        if (playPause) { playPause.hidden = true; }
        if (volume) { volume.hidden = true; }
        renderSpotifyFallback(track);
        setMusicPlayerStatus('Pemutaran di sini tidak tersedia untuk akun ini. Buka Spotify atau pilih Jamendo.');
        return;
      }

      throw new Error(response.status === 403 || response.status === 404
        ? 'Pemutaran penuh tidak tersedia untuk lagu, perangkat, atau akun ini. Gunakan Buka Spotify untuk melanjutkan.'
        : 'Spotify tidak dapat memulai lagu ini. Gunakan Buka Spotify atau pilih lagu lain.');
    }).catch(function (error) {
      spotifySdkPlaying = false;
      setPlayPauseButtonState(false);
      setMusicPlayerStatus(error.message || 'Pemutaran Spotify gagal. Gunakan Buka Spotify.');
      savePlayerState(false);
    });
  }

  function requestSpotifyPlayback() {
    const track = spotifyPendingTrack || spotifyCurrentTrack;
    if (!track) { return; }
    spotifyPendingTrack = track;

    if (!spotifySdkPlayer) {
      setMusicPlayerStatus('Menyiapkan pemutar Spotify…');
      ensureSpotifySdk();
      return;
    }

    if (!spotifySdkReady || !spotifySdkDeviceId) {
      spotifySdkPlayer.activateElement().catch(function () {});
      setMusicPlayerStatus('Pemutar Spotify masih disiapkan. Coba tekan putar lagi sebentar lagi.');
      spotifySdkPlayer.connect().then(function (connected) {
        if (!connected && activeMusicProvider === 'spotify') {
          setMusicPlayerStatus('Pemutar Spotify tidak dapat tersambung. Coba lagi atau buka Spotify.');
        }
      }).catch(function () {
        setMusicPlayerStatus('Pemutar Spotify tidak dapat tersambung. Coba lagi atau buka Spotify.');
      });
      return;
    }

    playSpotifySdkTrack(track);
  }

  function ensureSpotifySdk() {
    if (spotifySdkUnsupported || spotifySdkPremiumRequired) { return; }
    if (spotifySdkPlayer) {
      if (!spotifySdkReady && !spotifySdkLoading) {
        spotifySdkLoading = true;
        spotifySdkPlayer.connect().then(function (connected) {
          if (!connected) {
            spotifySdkLoading = false;
            if (activeMusicProvider === 'spotify') {
              setMusicPlayerStatus('Pemutar Spotify belum tersambung. Lagu tetap bisa diputar dari pemutar Spotify.');
            }
          }
        }).catch(function () {
          spotifySdkLoading = false;
          if (activeMusicProvider === 'spotify') {
            setMusicPlayerStatus('Pemutar Spotify belum tersambung. Lagu tetap bisa diputar dari pemutar Spotify.');
          }
        });
      }
      return;
    }
    if (spotifySdkLoading) { return; }
    const playerEl = document.getElementById('spotify-player');
    if (!playerEl || !playerEl.dataset.spotifyClientId) {
      setMusicPlayerStatus('Spotify belum dikonfigurasi.');
      return;
    }
    spotifySdkLoading = true;
    window.onSpotifyWebPlaybackSDKReady = function () {
      const currentPlayerEl = document.getElementById('spotify-player');
      spotifySdkPlayer = new window.Spotify.Player({
        name: 'RuangRasa',
        getOAuthToken: function (callback) {
          spotifyToken(false).then(callback).catch(function () {
            setMusicPlayerStatus('Sesi Spotify berakhir. Hubungkan kembali akun Spotify-mu.');
          });
        },
        volume: Number.isFinite(playerVolume) ? playerVolume : 0.8,
      });
      spotifySdkPlayer.addListener('ready', function (event) {
        spotifySdkReady = true;
        spotifySdkLoading = false;
        spotifySdkUnsupported = false;
        spotifySdkDeviceId = event.device_id;
        const volumeInput = document.getElementById('jamendo-volume');
        if (volumeInput) {
          const v = Number(volumeInput.value);
          if (Number.isFinite(v)) { spotifySdkPlayer.setVolume(v).catch(function () {}); }
        }
        if (activeMusicProvider === 'spotify') {
          if (spotifyPendingTrack && isSpotifyConnected() && !spotifySdkPremiumRequired) {
            playSpotifySdkTrack(spotifyPendingTrack);
          } else if (document.querySelector('#spotify-player-frame iframe')) {
            const controls = document.getElementById('music-player-controls');
            const playPause = document.getElementById('music-player-play-pause');
            const volume = document.getElementById('jamendo-player-volume');
            if (controls) { controls.hidden = false; }
            if (playPause) { playPause.hidden = false; }
            if (volume) { volume.hidden = false; }
            setMusicPlayerStatus('Lagu siap diputar. Gunakan tombol Putar di popup atau pemutar Spotify.');
          } else {
            setMusicPlayerStatus('Pemutar Spotify siap. Tekan putar untuk memulai.');
          }
        }
      });
      spotifySdkPlayer.addListener('not_ready', function () {
        spotifySdkReady = false;
        spotifySdkLoading = false;
        spotifySdkDeviceId = null;
      });
      spotifySdkPlayer.addListener('initialization_error', function () {
        spotifySdkLoading = false;
        spotifySdkReady = false;
        spotifySdkUnsupported = true;
        spotifySdkPlayer = null;
        if (activeMusicProvider === 'spotify' && (spotifyPendingTrack || spotifyCurrentTrack)) {
          const track = spotifyPendingTrack || spotifyCurrentTrack;
          const playPause = document.getElementById('music-player-play-pause');
          const volume = document.getElementById('jamendo-player-volume');
          if (playPause) { playPause.hidden = true; }
          if (volume) { volume.hidden = true; }
          renderSpotifyFallback(track);
          setMusicPlayerStatus('Pemutar belum tersedia di browser ini. Buka Spotify atau pilih Jamendo.');
        }
      });
      spotifySdkPlayer.addListener('autoplay_failed', function () {
        spotifySdkPlaying = false;
        setPlayPauseButtonState(false);
        setMusicPlayerStatus('Browser menahan putar otomatis. Tekan tombol Putar di pemutar.');
      });
      spotifySdkPlayer.addListener('player_state_changed', function (state) {
        if (!state || activeMusicProvider !== 'spotify') { return; }
        clearTimeout(spotifyEndTimer);
        spotifySdkHasTrack = Boolean(state.track_window && state.track_window.current_track);
        spotifySdkPlaying = !state.paused;
        setPlayPauseButtonState(spotifySdkPlaying);
        if ('mediaSession' in navigator) {
          try { navigator.mediaSession.playbackState = spotifySdkPlaying ? 'playing' : 'paused'; } catch (_) {}
        }
        savePlayerState(spotifySdkPlaying);
        const endedByPosition = state.paused && state.duration > 0 && state.position >= state.duration - 1500;
        const endedByReset = state.paused && state.position === 0 && spotifySdkWasPlaying
          && Boolean(state.track_window && Array.isArray(state.track_window.previous_tracks)
            && state.track_window.previous_tracks.some(function (t) { return t && t.id === spotifyCurrentId; }));
        if (endedByPosition || endedByReset) {
          spotifySdkWasPlaying = false;
          advanceSpotifyTrack();
        } else if (!state.paused && state.duration > 0) {
          spotifySdkWasPlaying = true;
          scheduleSpotifyAdvance(state.duration - state.position);
        } else if (state.paused) {
          spotifySdkWasPlaying = false;
        }
      });
      spotifySdkPlayer.addListener('authentication_error', function () {
        spotifySdkPlaying = false;
        setPlayPauseButtonState(false);
        setMusicPlayerStatus('Autentikasi Spotify berakhir. Hubungkan kembali akunmu.');
      });
      spotifySdkPlayer.addListener('account_error', function () {
        spotifySdkPremiumRequired = true;
        spotifySdkPlaying = false;
        setPlayPauseButtonState(false);
        if (activeMusicProvider === 'spotify' && spotifyCurrentTrack) {
          const playPause = document.getElementById('music-player-play-pause');
          const volume = document.getElementById('jamendo-player-volume');
          if (playPause) { playPause.hidden = true; }
          if (volume) { volume.hidden = true; }
          renderSpotifyFallback(spotifyCurrentTrack);
        }
        setMusicPlayerStatus('Pemutaran di sini tidak tersedia untuk akun ini. Buka Spotify atau pilih Jamendo.');
      });
      spotifySdkPlayer.addListener('playback_error', function (event) {
        spotifySdkPlaying = false;
        setPlayPauseButtonState(false);
        const track = spotifyCurrentTrack;
        const playPause = document.getElementById('music-player-play-pause');
        const volume = document.getElementById('jamendo-player-volume');
        if (playPause) { playPause.hidden = true; }
        if (volume) { volume.hidden = true; }
        if (track) { renderSpotifyFallback(track); }
        const detail = typeof event?.message === 'string' ? event.message.trim() : '';
        setMusicPlayerStatus(detail
          ? 'Pemutar beralih ke Spotify. Coba tombol putar di atas. (' + detail + ')'
          : 'Pemutar beralih ke Spotify. Coba tombol putar di atas atau buka Spotify.');
      });
      spotifySdkPlayer.connect().then(function (connected) {
        if (!connected && activeMusicProvider === 'spotify') {
          setMusicPlayerStatus('Pemutar Spotify tidak dapat tersambung. Gunakan Buka Spotify.');
        }
      });
      if (currentPlayerEl && !currentPlayerEl.dataset.spotifyClientId) {
        setMusicPlayerStatus('Spotify belum dikonfigurasi.');
      }
    };
    const script = document.createElement('script');
    script.src = 'https://sdk.scdn.co/spotify-player.js';
    script.async = true;
    script.onerror = function () {
      spotifySdkLoading = false;
      setMusicPlayerStatus('Pemutar tidak dapat dimuat. Coba lagi atau buka Spotify.');
    };
    document.body.appendChild(script);
  }

  function advanceSpotifyTrack() {
    if (spotifyAdvancing || activeMusicProvider !== 'spotify') { return; }
    const next = nextRandom(spotifyQueue, spotifyCandidates, spotifyCurrentId, 'id');
    if (!next) { setMusicPlayerStatus('Tidak ada lagu Spotify lain di daftar ini.'); return; }
    spotifyAdvancing = true;
    const current = spotifyCandidates.find(function (item) { return item.id === spotifyCurrentId; }) || spotifyCurrentTrack;
    if (current) { spotifyHistory.push(current); }
    activateSpotifyTrack(next, 'Memuat lagu berikutnya…', true, true);
  }

  function playPreviousSpotify() {
    const previous = spotifyHistory.pop();
    if (!previous) { setMusicPlayerStatus('Belum ada lagu sebelumnya.'); return; }
    const current = spotifyCandidates.find(function (item) { return item.id === spotifyCurrentId; }) || spotifyCurrentTrack;
    if (current) { spotifyQueue.unshift(current); }
    spotifyAdvancing = true;
    activateSpotifyTrack(previous, 'Memutar lagu sebelumnya…', true, true);
  }

  function scheduleSpotifyAdvance(milliseconds) {
    clearTimeout(spotifyEndTimer);
    if (!Number.isFinite(milliseconds) || milliseconds <= 0) { return; }
    spotifyEndTimer = window.setTimeout(advanceSpotifyTrack, milliseconds + 500);
  }

  function renderSpotifyFallback(track) {
    if (!track || activeMusicProvider !== 'spotify') { return; }
    ensureSpotifyHost();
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
        } else if (activeMusicProvider === 'spotify' && spotifySdkPlayer && spotifySdkReady) {
          spotifySdkPlayer.resume().catch(function () {});
        }
      });
      navigator.mediaSession.setActionHandler('pause', function () {
        const audio = document.getElementById('jamendo-player');
        if (activeMusicProvider === 'jamendo' && audio) {
          jamendoUserInitiatedPause = true;
          audio.pause();
          if ('mediaSession' in navigator) { navigator.mediaSession.playbackState = 'paused'; }
        } else if (activeMusicProvider === 'spotify' && spotifySdkPlayer && spotifySdkReady) {
          spotifySdkPlayer.pause().catch(function () {});
        }
      });
      navigator.mediaSession.setActionHandler('previoustrack', function () {
        if (activeMusicProvider === 'jamendo') { playPreviousJamendo(); }
        if (activeMusicProvider === 'spotify') { playPreviousSpotify(); }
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
        } else if (activeMusicProvider === 'spotify' && spotifySdkPlayer && spotifySdkReady) {
          spotifySdkPlayer.pause().catch(function () {});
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

  function stopJamendo() {
    clearTimeout(jamendoRetryTimer);
    jamendoPendingPlayback = null;
    jamendoRetryAttempts = 0;
    jamendoUserInitiatedPause = true;
    const audio = document.getElementById('jamendo-player');
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    jamendoCurrentTrack = null;
    jamendoCurrentSrc = null;
    jamendoQueue = [];
    jamendoHistory = [];
    jamendoCandidates = [];
  }

  function stopSpotify() {
    if (spotifySdkPlayer && activeMusicProvider === 'spotify') {
      spotifySdkPlayer.pause().catch(function () {});
    }
    spotifyPendingTrack = null;
    spotifyCurrentTrack = null;
    spotifyCurrentId = null;
    spotifySdkHasTrack = false;
    spotifySdkWasPlaying = false;
    spotifySdkPlaying = false;
    clearTimeout(spotifyApiFallbackTimer);
    spotifyLastPlayback = null;
    spotifyAdvancing = false;
    spotifyTrackDurationMs = 0;
    clearTimeout(spotifyEndTimer);
    const oldHost = document.getElementById('spotify-player-frame');
    if (oldHost) { oldHost.replaceChildren(); oldHost.hidden = true; }
    ensureSpotifyHost();
  }

  function activateSpotifyTrack(track, status, autoPlay, showFallbackWhilePreparing) {
    if (!track || !/^[A-Za-z0-9]{22}$/.test(track.id)) { return; }
    ensureSpotifyHost();
    const host = document.getElementById('spotify-player-frame');
    const controls = document.getElementById('music-player-controls');
    const progress = document.getElementById('jamendo-player-progress');
    const volume = document.getElementById('jamendo-player-volume');
    const volumeInput = document.getElementById('jamendo-volume');
    const spotifyLink = document.getElementById('spotify-open-player');
    const playPause = document.getElementById('music-player-play-pause');
    const nextButton = document.getElementById('music-player-next');
    const previousButton = document.getElementById('music-player-previous');
    const showImmediateFallback = Boolean(showFallbackWhilePreparing && autoPlay !== false
      && (!spotifySdkPlayer || !spotifySdkReady || !spotifySdkDeviceId));

    activeMusicProvider = 'spotify';
    spotifyCurrentTrack = track;
    spotifyCurrentId = track.id;
    spotifyTrackDurationMs = track.duration || 0;
    spotifySdkHasTrack = false;
    spotifySdkWasPlaying = false;
    spotifySdkPlaying = false;
    spotifyLastPlayback = null;
    clearTimeout(spotifyEndTimer);

    setPlayerTrack(track);
    setMediaMetadata(track.title, track.artist, track.image);
    if (controls) { controls.hidden = false; }
    if (progress) { progress.hidden = true; }
    if (spotifyLink) {
      spotifyLink.href = 'https://open.spotify.com/track/' + track.id;
      spotifyLink.hidden = false;
    }
    if (nextButton) { nextButton.hidden = false; }
    if (previousButton) { previousButton.disabled = spotifyHistory.length === 0; }

    const canUseSdk = isSpotifyConnected() && !spotifySdkUnsupported && !spotifySdkPremiumRequired;
    if (canUseSdk) {
      if (showImmediateFallback) {
        spotifyPendingTrack = null;
        if (playPause) { playPause.hidden = true; }
        if (volume) { volume.hidden = true; }
        renderSpotifyFallback(track);
        setMusicPlayerStatus('Lagu berikutnya siap diputar. Tekan tombol Putar di pemutar Spotify.');
        ensureSpotifySdk();
      } else {
        if (host) { host.replaceChildren(); host.hidden = true; }
        if (playPause) { playPause.hidden = false; }
        if (volume) { volume.hidden = false; }
        if (volumeInput && Number.isFinite(playerVolume)) { volumeInput.value = String(playerVolume); }
        setPlayPauseButtonState(false);
        spotifyPendingTrack = autoPlay === false ? null : track;
      }
      if (!showImmediateFallback && spotifySdkPlayer && spotifySdkReady && spotifySdkDeviceId) {
        if (autoPlay === false) {
          setMusicPlayerStatus(status || 'Pemutar Spotify siap. Tekan putar untuk memulai.');
        } else {
          setMusicPlayerStatus(status || 'Memuat Spotify…');
          playSpotifySdkTrack(track);
        }
      } else if (!showImmediateFallback) {
        setMusicPlayerStatus('Menyiapkan pemutar Spotify…');
        ensureSpotifySdk();
      }
    } else {
      if (playPause) { playPause.hidden = true; }
      if (volume) { volume.hidden = true; }
      renderSpotifyFallback(track);
      if (spotifySdkUnsupported) {
        setMusicPlayerStatus('Pemutar belum tersedia di browser ini. Buka Spotify atau pilih Jamendo.');
      } else if (spotifySdkPremiumRequired) {
        setMusicPlayerStatus('Pemutaran di sini tidak tersedia untuk akun ini. Buka Spotify atau pilih Jamendo.');
      } else {
        setMusicPlayerStatus('Musik siap diputar. Jika tidak terdengar, buka Spotify atau pilih Jamendo.');
      }
    }

    savePlayerState(false);
    window.setTimeout(function () { spotifyAdvancing = false; }, 800);
  }

  function hasActivePlayer() {
    if (activeMusicProvider === 'spotify') {
      const spotifyEmbed = document.getElementById('spotify-player-frame');
      const spotifyMounted = spotifyEmbed && (spotifyEmbed.tagName === 'IFRAME' || spotifyEmbed.querySelector('iframe'));
      return Boolean(spotifyCurrentTrack || spotifySdkPlayer || spotifyMounted);
    }
    if (activeMusicProvider === 'jamendo') {
      const audio = document.getElementById('jamendo-player');
      return Boolean(jamendoCurrentTrack || (audio && (audio.src || !audio.paused)));
    }
    return false;
  }

  function playJamendoTrack(track, candidates) {
    const player = document.getElementById('spotify-player');
    const audio = document.getElementById('jamendo-player');
    if (!player || !audio || !track || !track.src) { return; }

    stopSpotify();
    clearTimeout(jamendoRetryTimer);
    jamendoPendingPlayback = null;
    jamendoRetryAttempts = 0;
    jamendoUserInitiatedPause = false;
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
    ensureMobileAudioKeepAlive();
    configureJamendoUi();
    setPlayerOpen(true, true);

    audio.pause();
    audio.src = track.src;
    audio.preload = 'auto';
    audio.load();
    const volumeInput = document.getElementById('jamendo-volume');
    if (volumeInput) { audio.volume = Number(volumeInput.value); }
    jamendoPendingPlayback = audio;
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
    let pendingSubmitter = null;

    function closeModal() {
      modal.classList.remove('is-open');
      setTimeout(function () { modal.hidden = true; }, 260);
      pendingForm = null;
      pendingSubmitter = null;
    }

    function openModal(form, rawMessage, submitter) {
      pendingForm = form;
      pendingSubmitter = submitter;
      let title = 'Konfirmasi Hapus';
      let desc = rawMessage || 'Apakah kamu yakin ingin menghapus data ini?';

      const lower = (rawMessage || '').toLowerCase();
      if (lower.includes('lagu') || lower.includes('playlist')) {
        title = 'Hapus Lagu dari Playlist?';
        desc = 'Lagu ini akan dikeluarkan dari playlist pribadimu. Kamu masih bisa menambahkannya kembali nanti.';
      } else if (lower.includes('percakapan') || lower.includes('curhat') || lower.includes('pesan')) {
        title = 'Hapus Percakapan Curhat?';
        desc = 'Apakah kamu yakin ingin melepaskan percakapan ini beserta seluruh cerita di dalamnya?';
      } else if (lower.includes('jurnal')) {
        title = 'Hapus Catatan Jurnal?';
        desc = 'Apakah kamu yakin ingin melepaskan catatan jurnal ini?';
      } else if (lower.includes('perasaan')) {
        title = 'Hapus Catatan Perasaan?';
        desc = 'Apakah kamu yakin ingin melepaskan catatan perasaan ini dari perjalananmu?';
      } else if (lower.includes('akun')) {
        title = 'Hapus Akun Permanen?';
        desc = 'Apakah kamu yakin ingin melepaskan akun beserta seluruh cerita dan data di dalamnya? Tindakan ini tidak bisa dibatalkan.';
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
          const submitter = pendingSubmitter;
          closeModal();
          formToSubmit._rr_confirmed = true;
          if (typeof formToSubmit.requestSubmit === 'function') {
            formToSubmit.requestSubmit(submitter || undefined);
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
        openModal(form, msg, e.submitter || null);
      }
    }, true);
  }

  document.addEventListener('click', function (e) {
    const button = e.target.closest ? e.target.closest('[data-jamendo-play]') : null;
    if (!button) { return; }
    const candidates = Array.from(document.querySelectorAll('[data-jamendo-play]')).map(function (item) {
      return {
        id: item.getAttribute('data-track-id') || '',
        src: item.getAttribute('data-audio') || '',
        title: item.getAttribute('data-title') || 'Lagu Jamendo',
        artist: item.getAttribute('data-artist') || 'Jamendo',
        image: item.getAttribute('data-image') || '',
        provider: 'jamendo',
      };
    }).filter(function (item) { return item.src !== ''; });
    const selected = {
      id: button.getAttribute('data-track-id') || '',
      src: button.getAttribute('data-audio') || '',
      title: button.getAttribute('data-title') || 'Lagu Jamendo',
      artist: button.getAttribute('data-artist') || 'Jamendo',
      image: button.getAttribute('data-image') || '',
      provider: 'jamendo',
      fromSaved: button.getAttribute('data-from-saved') === '1',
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
      if (activeMusicProvider !== 'jamendo') { return; }
      // Jika pause terjadi otomatis oleh browser saat tab pindah ke latar belakang di HP (bukan ditekan user):
      if (document.hidden && !jamendoUserInitiatedPause) {
        if ('mediaSession' in navigator) { navigator.mediaSession.playbackState = 'playing'; }
        setTimeout(function () {
          if (document.hidden && !jamendoUserInitiatedPause && activeMusicProvider === 'jamendo' && e.target && e.target.paused) {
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
    if (e.target && e.target.id === 'jamendo-player' && activeMusicProvider === 'jamendo') {
      updateJamendoProgress(e.target);
      updateMediaPositionState();
      const nowMs = Date.now();
      if (nowMs - jamendoLastSavedTimeAt > 2000) {
        jamendoLastSavedTimeAt = nowMs;
        savePlayerState();
      }
    }
  }, true);
  document.addEventListener('loadedmetadata', function (e) {
    if (e.target && e.target.id === 'jamendo-player') {
      updateJamendoProgress(e.target);
      updateMediaPositionState();
    }
  }, true);
  document.addEventListener('waiting', function (e) {
    if (e.target && e.target.id === 'jamendo-player' && activeMusicProvider === 'jamendo') { setMusicPlayerStatus('Memuat lagu…'); }
  }, true);
  document.addEventListener('error', function (e) {
    if (e.target && e.target.id === 'jamendo-player' && activeMusicProvider === 'jamendo') {
      const audio = e.target;
      if (jamendoCurrentTrack && jamendoCurrentTrack.id && !jamendoCurrentTrack._refreshed) {
        jamendoCurrentTrack._refreshed = true;
        setMusicPlayerStatus('Memperbarui tautan audio Jamendo…');
        refreshJamendoTrackUrl(jamendoCurrentTrack).then(function (updated) {
          if (activeMusicProvider !== 'jamendo' || jamendoCurrentTrack !== updated) { return; }
          jamendoCurrentSrc = updated.src;
          audio.src = updated.src;
          audio.load();
          return audio.play();
        }).catch(function () {
          setJamendoPlayState(false);
          setMusicPlayerStatus('Lagu ini tidak dapat diputar. Pilih lagu lain atau buka halaman Jamendo.');
        });
        return;
      }
      setJamendoPlayState(false);
      setMusicPlayerStatus('Lagu ini tidak dapat diputar. Pilih lagu lain atau buka halaman Jamendo.');
    }
  }, true);

  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('#music-player-play-pause')) {
      const audio = document.getElementById('jamendo-player');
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
      if (activeMusicProvider === 'spotify') {
        if (!spotifySdkPlayer || !spotifySdkReady || !spotifySdkDeviceId || !spotifySdkHasTrack) {
          requestSpotifyPlayback();
        } else {
          spotifySdkPlayer.togglePlay().catch(function () { setMusicPlayerStatus('Pemutar Spotify belum siap. Coba lagi atau gunakan Buka Spotify.'); });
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
    if (e.target && e.target.id === 'jamendo-seek' && audio && Number.isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = (Number(e.target.value) / 1000) * audio.duration;
      updateMediaPositionState();
    }
    if (e.target && e.target.id === 'jamendo-volume') {
      const vol = Number(e.target.value);
      if (Number.isFinite(vol)) {
        playerVolume = vol;
        if (audio) { audio.volume = vol; }
        if (activeMusicProvider === 'spotify' && spotifySdkPlayer) {
          spotifySdkPlayer.setVolume(vol).catch(function () {});
        }
        savePlayerState();
      }
    }
  });

  function handleVisibilityChange() {
    const audio = document.getElementById('jamendo-player');
    if (activeMusicProvider === 'jamendo' && audio && jamendoCurrentTrack) {
      ensureMobileAudioKeepAlive();
    }
    if (!document.hidden) {
      if (activeMusicProvider === 'jamendo' && audio && jamendoCurrentTrack) {
        requestAudioWakeLock();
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
  window.addEventListener('pagehide', function () {
    if (hasActivePlayer()) { savePlayerState(); }
  });

  function applyRestoredJamendoAudio(audio, state) {
    configureJamendoUi();
    const volumeInput = document.getElementById('jamendo-volume');
    if (Number.isFinite(state.volume)) {
      playerVolume = state.volume;
      audio.volume = state.volume;
      if (volumeInput) { volumeInput.value = String(state.volume); }
    }
    audio.src = state.track.src;
    audio.preload = 'auto';
    const targetTime = Number.isFinite(state.time) && state.time > 0 ? state.time : 0;
    if (targetTime > 0) {
      const seekOnReady = function () {
        try {
          if (Number.isFinite(audio.duration) && audio.duration > 0) {
            audio.currentTime = Math.min(targetTime, Math.max(0, audio.duration - 1));
          } else {
            audio.currentTime = targetTime;
          }
        } catch (_) {}
      };
      if (audio.readyState >= 1) { seekOnReady(); }
      else { audio.addEventListener('loadedmetadata', seekOnReady, { once: true }); }
    }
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
  }

  function restorePlayerState() {
    try {
      const raw = localStorage.getItem('rr_music_state');
      if (!raw) { return; }
      const state = JSON.parse(raw);
      if (!state || !state.track) { return; }

      if (Date.now() - (state.timestamp || 0) > 12 * 3600 * 1000) { return; }

      if (state.provider === 'spotify' && /^[A-Za-z0-9]{22}$/.test(state.track.id || '')) {
        if (Number.isFinite(state.volume)) { playerVolume = state.volume; }
        spotifyQueue = Array.isArray(state.queue) ? state.queue : [];
        spotifyHistory = Array.isArray(state.history) ? state.history : [];
        spotifyCandidates = Array.isArray(state.candidates) ? state.candidates : [];
        activateSpotifyTrack(state.track, '', Boolean(state.playing));
        return;
      }

      if (!state.track.src) { return; }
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

      const ageMs = Date.now() - (state.timestamp || 0);
      if (state.track.id && ageMs > 10 * 60 * 1000) {
        refreshJamendoTrackUrl(state.track).then(function (updated) {
          jamendoCurrentSrc = updated.src;
          applyRestoredJamendoAudio(audio, state);
        }).catch(function () {
          applyRestoredJamendoAudio(audio, state);
        });
      } else {
        applyRestoredJamendoAudio(audio, state);
      }
    } catch (_) {}
  }

  // ---------- Renderer Markdown Aman untuk AI Chat ----------
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatInlineMarkdown(str) {
    return str
      // Bold: **teks** atau __teks__
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/__(.+?)__/g, '<strong>$1</strong>')
      // Italic: *teks* atau _teks_
      .replace(/(^|[^\*])\*([^\*]+?)\*([^\*]|$)/g, '$1<em>$2</em>$3')
      .replace(/(^|[^_])_([^_]+?)_([^_]|$)/g, '$1<em>$2</em>$3');
  }

  function renderMarkdown(rawText) {
    if (!rawText) return '';

    // Sanitasi awal: escape seluruh karakter HTML berbahaya (bebas XSS)
    const escaped = escapeHtml(rawText);

    const lines = escaped.split(/\r?\n/);
    let html = '';
    let inUl = false;
    let inOl = false;
    let currentParagraph = [];

    const flushParagraph = function () {
      if (currentParagraph.length > 0) {
        html += '<p>' + currentParagraph.join('<br>') + '</p>';
        currentParagraph = [];
      }
    };

    const closeLists = function () {
      if (inUl) { html += '</ul>'; inUl = false; }
      if (inOl) { html += '</ol>'; inOl = false; }
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        flushParagraph();
        closeLists();
        continue;
      }

      // Deteksi daftar poin (- atau *)
      const ulMatch = line.match(/^(\s*)[-*]\s+(.+)$/);
      if (ulMatch) {
        flushParagraph();
        if (inOl) { html += '</ol>'; inOl = false; }
        if (!inUl) { html += '<ul>'; inUl = true; }
        html += '<li>' + formatInlineMarkdown(ulMatch[2]) + '</li>';
        continue;
      }

      // Deteksi daftar bernomor (1., 2., dst.)
      const olMatch = line.match(/^(\s*)\d+\.\s+(.+)$/);
      if (olMatch) {
        flushParagraph();
        if (inUl) { html += '</ul>'; inUl = false; }
        if (!inOl) { html += '<ol>'; inOl = true; }
        html += '<li>' + formatInlineMarkdown(olMatch[2]) + '</li>';
        continue;
      }

      // Baris teks paragraf biasa
      closeLists();
      currentParagraph.push(formatInlineMarkdown(line));
    }

    flushParagraph();
    closeLists();

    return html;
  }

  // ---------- Teman Curhat ----------
  function initializeChat() {
  const form = document.getElementById('chat-form');
  if (form && !form.dataset.rrInitialized) {
    form.dataset.rrInitialized = '1';
    const box = document.getElementById('chat-box');
    const typing = document.getElementById('chat-typing');
    const errorBox = document.getElementById('chat-error');
    const extra = document.getElementById('chat-extra');
    const empty = document.getElementById('chat-empty');
    const input = form.querySelector('textarea');
    const button = form.querySelector('button[type="submit"]');
    const counter = document.getElementById('chat-count');
    const max = parseInt(input.getAttribute('maxlength') || '1500', 10);
    let isBusy = false;

    const scrollDown = function () { box.scrollTop = box.scrollHeight; };

    const updateCounter = function () {
      if (counter) { counter.textContent = input.value.length + '/' + max; }
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 160) + 'px';
    };

    // Render pesan awal yang sudah dimuat dari riwayat backend
    box.querySelectorAll('.chat-msg.assistant .chat-bubble').forEach(function (bubble) {
      if (!bubble.dataset.rendered) {
        bubble.innerHTML = renderMarkdown(bubble.textContent.trim());
        bubble.dataset.rendered = 'true';
      }
    });

    const addBubble = function (role, text) {
      if (empty) { empty.classList.add('d-none'); }
      const row = document.createElement('div');
      row.className = 'chat-msg ' + role;
      const bubble = document.createElement('div');
      bubble.className = 'chat-bubble';
      if (role === 'assistant') {
        bubble.innerHTML = renderMarkdown(text);
        bubble.dataset.rendered = 'true';
      } else {
        bubble.textContent = text; // User bubble tetap aman
      }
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
      isBusy = busy;
      button.disabled = busy;
      input.readOnly = busy;
      typing.classList.toggle('d-none', !busy);
      if (busy) { scrollDown(); }
    };

    // Tangani keyboard virtual Android agar navigasi tidak bertumpuk
    const setKeyboardState = function (isOpen) {
      if (isOpen) {
        document.body.classList.add('keyboard-open');
        setTimeout(scrollDown, 120);
      } else {
        document.body.classList.remove('keyboard-open');
      }
    };

    input.addEventListener('focus', function () {
      setKeyboardState(true);
    });

    input.addEventListener('blur', function () {
      setTimeout(function () {
        if (document.activeElement !== input) {
          setKeyboardState(false);
        }
      }, 200);
    });

    if (window.visualViewport && !window._rrViewportBound) {
      window._rrViewportBound = true;
      let initialHeight = window.visualViewport.height;
      window.visualViewport.addEventListener('resize', function () {
        const currentHeight = window.visualViewport.height;
        if (initialHeight - currentHeight > 100) {
          setKeyboardState(true);
        } else if (currentHeight >= initialHeight - 30) {
          const activeInput = document.querySelector('#chat-form textarea');
          if (document.activeElement !== activeInput) {
            setKeyboardState(false);
          }
          initialHeight = currentHeight;
        }
      });
    }

    input.addEventListener('input', updateCounter);
    input.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (!isBusy) {
          form.requestSubmit();
        }
      }
    });

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (isBusy) { return; }
      const text = input.value.trim();
      if (!text) { return; }

      errorBox.classList.add('d-none');
      const row = addBubble('user', text);
      setBusy(true);

      const controller = new AbortController();
      const timer = setTimeout(function () { controller.abort(); }, 60000);
      const actionUrl = toInternalUrl(form.getAttribute('action')) || form.getAttribute('action');

      try {
        const res = await fetch(actionUrl, {
          method: 'POST',
          headers: {
            'X-CSRF-TOKEN': getCsrfToken(),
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
  let breathingStarted = false;
  let breathingDeadline = 0;
  let breathingPausedRemainingMs = 0;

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
    const stopButton = document.getElementById('btn-breathing-stop');
    const toggleButton = document.getElementById('btn-breathing-toggle');
    breathingStarted = false;
    breathingPhase = 0;
    breathingCycle = 1;
    breathingTimerCount = 0;
    breathingDeadline = 0;
    breathingPausedRemainingMs = 0;
    if (core) { core.className = 'rr-breathing-core'; }
    if (core) { core.style.removeProperty('--breathing-duration'); }
    if (stateText) { stateText.textContent = 'Mulai Latihan'; }
    if (timerText) { timerText.textContent = '4-4-4-2'; }
    if (btnText) { btnText.textContent = 'Mulai Napas Tenang'; }
    if (icon) { icon.className = 'bi bi-play-fill me-1'; }
    if (cycleInfo) { cycleInfo.textContent = 'Siklus: Siap'; }
    if (stopButton) { stopButton.hidden = true; }
    if (toggleButton) { toggleButton.setAttribute('aria-pressed', 'false'); }
  }

  function initializeLanding() {
    // Interaksi pilihan perasaan
    const moodPicker = document.getElementById('mood-picker');
    if (moodPicker) {
      const dots = moodPicker.querySelectorAll('.rr-mood-choice');
      const defaultView = document.getElementById('mood-picker-default');
      const activeView = document.getElementById('mood-picker-selected');
      const moodIcon = document.getElementById('mood-picker-icon');
      const moodLabel = document.getElementById('mood-picker-label');
      const moodHint = document.getElementById('mood-picker-hint');

      dots.forEach(function (dot) {
        dot.addEventListener('click', function () {
          dots.forEach(function (d) {
            d.classList.remove('active');
            d.setAttribute('aria-pressed', 'false');
          });
          dot.classList.add('active');
          dot.setAttribute('aria-pressed', 'true');

          const label = dot.getAttribute('data-label') || '';
          const icon = dot.getAttribute('data-icon') || '';
          const hint = dot.getAttribute('data-hint') || '';

          if (moodIcon) {
            moodIcon.className = 'bi ' + icon;
          }
          if (moodLabel) {
            moodLabel.textContent = label;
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

    // Latihan napas
    const breathBtn = document.getElementById('btn-breathing-toggle');
    const breathCore = document.getElementById('breathing-core');
    const breathState = document.getElementById('breathing-state-text');
    const breathTimer = document.getElementById('breathing-timer-text');
    const breathBtnText = document.getElementById('breathing-btn-text');
    const breathIcon = document.getElementById('breathing-icon');
    const breathCycleInfo = document.getElementById('breathing-cycle-info');
    const breathInst = document.getElementById('breathing-instruction');
    const breathStop = document.getElementById('btn-breathing-stop');

    if (breathBtn && breathCore) {
      stopBreathingExercise();

      const phases = [
        { name: 'Tarik Napas', duration: 4, cls: 'inhale', inst: 'Hirup napas perlahan melalui hidung...' },
        { name: 'Tahan', duration: 4, cls: 'hold', inst: 'Tahan napasmu dengan lembut, rasakan ketenangan...' },
        { name: 'Hembuskan', duration: 4, cls: 'exhale', inst: 'Keluarkan napas perlahan melalui mulut...' },
        { name: 'Rileks', duration: 2, cls: 'rest', inst: 'Biarkan tubuhmu terasa ringan sejenak...' }
      ];

      function runPhaseTimer() {
        clearInterval(breathingInterval);
        breathingInterval = setInterval(function () {
          if (!breathingRunning) { return; }
          const remaining = Math.max(0, Math.ceil((breathingDeadline - Date.now()) / 1000));
          if (remaining > 0) {
            breathingTimerCount = remaining;
            breathTimer.textContent = remaining + 's';
          } else {
            clearInterval(breathingInterval);
            breathingInterval = null;
            breathingPhase = (breathingPhase + 1) % phases.length;
            if (breathingPhase === 0) {
              if (breathingCycle >= 3) {
                stopBreathingExercise();
                if (breathCycleInfo) { breathCycleInfo.textContent = 'Siklus: Selesai'; }
                if (breathInst) { breathInst.textContent = 'Latihan selesai. Istirahat sejenak atau mulai lagi jika kamu mau.'; }
                return;
              }
              breathingCycle++;
              if (breathCycleInfo) { breathCycleInfo.textContent = 'Siklus: ' + breathingCycle + '/3'; }
            }
            stepPhase();
          }
        }, 200);
      }

      function stepPhase() {
        if (!breathingRunning) { return; }
        const current = phases[breathingPhase];
        breathCore.className = 'rr-breathing-core ' + current.cls;
        breathCore.style.setProperty('--breathing-duration', current.duration + 's');
        breathState.textContent = current.name;
        if (breathInst) { breathInst.textContent = current.inst; }
        breathingTimerCount = current.duration;
        breathingDeadline = Date.now() + current.duration * 1000;
        breathTimer.textContent = breathingTimerCount + 's';
        runPhaseTimer();
      }

      breathBtn.addEventListener('click', function () {
        if (breathingRunning) {
          breathingPausedRemainingMs = Math.max(0, breathingDeadline - Date.now());
          breathingTimerCount = Math.ceil(breathingPausedRemainingMs / 1000);
          clearInterval(breathingInterval);
          breathingInterval = null;
          breathingRunning = false;
          breathState.textContent = 'Dijeda';
          breathCore.classList.add('is-paused');
          if (breathInst) { breathInst.textContent = 'Latihan dijeda. Lanjutkan saat kamu siap atau hentikan latihan.'; }
          if (breathBtnText) { breathBtnText.textContent = 'Lanjutkan'; }
          if (breathIcon) { breathIcon.className = 'bi bi-play-fill me-1'; }
          breathBtn.setAttribute('aria-pressed', 'false');
        } else {
          breathingRunning = true;
          if (!breathingStarted) {
            breathingStarted = true;
            breathingPhase = 0;
            breathingCycle = 1;
            if (breathCycleInfo) { breathCycleInfo.textContent = 'Siklus: 1/3'; }
            stepPhase();
          } else {
            breathCore.classList.remove('is-paused');
            breathState.textContent = phases[breathingPhase].name;
            if (breathInst) { breathInst.textContent = phases[breathingPhase].inst; }
            breathingDeadline = Date.now() + breathingPausedRemainingMs;
            breathingPausedRemainingMs = 0;
            runPhaseTimer();
          }
          if (breathBtnText) { breathBtnText.textContent = 'Jeda Latihan'; }
          if (breathIcon) { breathIcon.className = 'bi bi-pause-fill me-1'; }
          breathBtn.setAttribute('aria-pressed', 'true');
          if (breathStop) { breathStop.hidden = false; }
        }
      });

      if (breathStop) {
        breathStop.addEventListener('click', function () {
          stopBreathingExercise();
          if (breathInst) { breathInst.textContent = 'Latihan dihentikan. Kamu bisa mulai lagi kapan saja.'; }
        });
      }
    }

    // Pengacak inspirasi cerita
    const shuffleBtn = document.getElementById('btn-shuffle-prompts');
    const shuffleIcon = document.getElementById('shuffle-icon');
    const promptCards = document.querySelectorAll('.interactive-prompt');
    const copyToast = document.getElementById('prompt-copied-toast');
    const journalLink = document.getElementById('prompt-journal-link');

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
            if (textEl && set[i]) {
              textEl.textContent = set[i];
              card.setAttribute('aria-label', 'Pilih inspirasi: ' + set[i]);
              card.setAttribute('aria-pressed', 'false');
              card.title = 'Pilih untuk menyalin inspirasi ini';
            }
            card.style.opacity = '1';
            card.style.transform = 'none';
          }, 200);
        });
      });

      promptCards.forEach(function (card) {
        function selectPrompt() {
          promptCards.forEach(function (c) {
            c.classList.remove('is-selected');
            c.setAttribute('aria-pressed', 'false');
          });
          card.classList.add('is-selected');
          card.setAttribute('aria-pressed', 'true');

          const textEl = card.querySelector('.prompt-text');
          const promptText = textEl ? textEl.textContent.trim() : '';
          card.setAttribute('aria-label', 'Pilih inspirasi: ' + promptText);
          if (journalLink && promptText) {
            journalLink.href = journalLink.dataset.baseUrl + '?prompt=' + encodeURIComponent(promptText);
          }
          if (copyToast) { copyToast.textContent = 'Inspirasi dipilih. Kamu bisa menyalinnya atau langsung menulis di jurnal.'; }
          if (promptText && navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(promptText).then(function () {
              if (copyToast) {
                copyToast.textContent = 'Inspirasi disalin. Kamu juga bisa langsung menulisnya di jurnal.';
              }
            }).catch(function () {});
          }
          if (copyToast) { setTimeout(function () { if (copyToast) { copyToast.textContent = ''; } }, 3500); }
        }

        card.addEventListener('click', selectPrompt);
        card.addEventListener('keydown', function (event) {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            selectPrompt();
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
      btn.setAttribute('aria-label', 'Lihat atau sembunyikan kata sandi');
      btn.setAttribute('aria-pressed', 'false');
      btn.innerHTML = '<i class="bi bi-eye" aria-hidden="true"></i>';

      btn.addEventListener('click', function () {
        const isPassword = input.type === 'password';
        input.type = isPassword ? 'text' : 'password';
        btn.innerHTML = isPassword
          ? '<i class="bi bi-eye-slash" aria-hidden="true"></i>'
          : '<i class="bi bi-eye" aria-hidden="true"></i>';
        btn.setAttribute('aria-label', isPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi');
        btn.setAttribute('aria-pressed', isPassword ? 'true' : 'false');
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
      if (titleEl) { titleEl.textContent = 'Ada ruang untuk cerita hari ini'; }
      if (textEl) { textEl.textContent = 'Hai ' + userName + ', jika ada sesuatu yang ingin dilepaskan, aku akan menemanimu mendengarkannya.'; }
      if (btnEl) {
        btnEl.href = curhatUrl;
        btnEl.innerHTML = '<i class="bi bi-chat-heart-fill me-1"></i>Mulai bercerita';
      }
      if (iconEl) { iconEl.className = 'bi bi-chat-heart-fill'; }
    } else if (!hasChat) {
      if (badgeEl) { badgeEl.textContent = 'Teman Curhat'; }
      if (titleEl) { titleEl.textContent = 'Bagaimana kabar hatimu hari ini?'; }
      if (textEl) { textEl.textContent = 'Hai ' + userName + ', jika ada yang ingin dilepaskan, kamu bisa memulainya perlahan di sini.'; }
      if (btnEl) {
        btnEl.href = curhatUrl;
        btnEl.innerHTML = '<i class="bi bi-chat-heart-fill me-1"></i>Mulai bercerita';
      }
      if (iconEl) { iconEl.className = 'bi bi-chat-dots-fill'; }
    } else {
      if (badgeEl) { badgeEl.textContent = 'Perjalanan Perasaan'; }
      if (titleEl) { titleEl.textContent = 'Apa kabar hatimu hari ini?'; }
      if (textEl) { textEl.textContent = 'Hai ' + userName + ', berhenti sejenak boleh. Dengarkan rasa yang sedang singgah hari ini.'; }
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

  function initializeReportDialogs() {
    const reports = document.querySelectorAll('.rr-review-report');
    if (!reports.length) { return; }

    const syncReportLock = function () {
      document.body.classList.toggle('rr-report-open', Boolean(document.querySelector('.rr-review-report[open]')));
    };

    reports.forEach(function (report) {
      const backdrop = report.querySelector('.rr-report-backdrop');
      const closeButton = report.querySelector('[data-report-close]');

      report.addEventListener('toggle', function () {
        if (report.open) {
          reports.forEach(function (other) {
            if (other !== report) { other.open = false; }
          });
        }
        syncReportLock();
      });

      if (backdrop) {
        backdrop.addEventListener('click', function () {
          report.open = false;
          report.querySelector('summary')?.focus();
        });
      }

      if (closeButton) {
        closeButton.addEventListener('click', function () {
          report.open = false;
          report.querySelector('summary')?.focus();
        });
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') { return; }
      const openReport = document.querySelector('.rr-review-report[open]');
      if (!openReport) { return; }
      openReport.open = false;
      openReport.querySelector('summary')?.focus();
    });
  }

  function initializePage() {
    initializeReveal();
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
    initializeReportDialogs();
    if (isSpotifyConnected()) { ensureSpotifySdk(); }
  }

  function initializeReveal() {
    const reveals = document.querySelectorAll('.rr-reveal');
    if (!reveals.length) { return; }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      reveals.forEach(function (element) { element.classList.add('is-visible'); });
      return;
    }

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    reveals.forEach(function (element) { observer.observe(element); });
  }

  initializePage();
  restorePlayerState();

  // ---------- Spotify playback: loaded only after the user selects "Putar di sini" ----------
  document.addEventListener('click', function (e) {
    const btn = e.target.closest ? e.target.closest('[data-spotify-id]') : null;
    if (!btn) { return; }
    const id = btn.getAttribute('data-spotify-id') || '';
    if (!/^[A-Za-z0-9]{22}$/.test(id)) { return; }

    const player = document.getElementById('spotify-player');
    if (!player) { return; }
    stopJamendo();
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
    setPlayerOpen(true, true);
    activateSpotifyTrack(track, 'Memuat Spotify…', true);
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
    if (!link || link.target === '_blank' || link.hasAttribute('download')) { return false; }
    const rawHref = link.getAttribute('href');
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('javascript:')) { return false; }

    try {
      const target = new URL(link.href, window.location.href);
      if (!['http:', 'https:'].includes(target.protocol)) { return false; }
      // Abaikan tautan ke domain pihak ketiga (Spotify, Jamendo, Google, Lisensi CC)
      if (/spotify\.com|jamendo\.com|google\.com|googleapis\.com|creativecommons\.org/i.test(target.hostname)) {
        return false;
      }
      // Abaikan rute logout, OAuth, dan unduhan agar redirect penuh tetap bekerja normal
      if (/\/(keluar|logout|musik\/spotify\/hubungkan|musik\/spotify\/kembali|masuk\/google|pengaturan\/ekspor)\/?$/i.test(target.pathname)) {
        return false;
      }
      if (link.hasAttribute('data-no-spa')) { return false; }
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
  function renderPage(html, url, addHistory, options) {
    try {
      const next = new DOMParser().parseFromString(html, 'text/html');
      const incoming = next.querySelector('#konten');
      const current = document.querySelector('#konten');
      if (!incoming || !current || next.body.classList.contains('rr-auth') !== document.body.classList.contains('rr-auth')) {
        return false;
      }
      // Beri tahu modul halaman (termasuk mini games & audio) untuk membersihkan timer/listener sebelum DOM diganti.
      window.dispatchEvent(new CustomEvent('rr:before-navigate', { detail: { url: url } }));
      current.innerHTML = incoming.innerHTML;
      document.title = next.title || document.title;
      document.body.classList.toggle('rr-chat-page', next.body.classList.contains('rr-chat-page'));

      // Sinkronkan token CSRF dan status koneksi Spotify terbaru
      const nextCsrf = next.querySelector('meta[name="csrf-token"]');
      if (nextCsrf) {
        const curCsrf = document.querySelector('meta[name="csrf-token"]');
        if (curCsrf) { curCsrf.setAttribute('content', nextCsrf.getAttribute('content')); }
      }
      const nextPlayer = next.querySelector('#spotify-player');
      const curPlayer = document.getElementById('spotify-player');
      if (nextPlayer && curPlayer && nextPlayer.dataset.spotifyConnected !== undefined) {
        curPlayer.dataset.spotifyConnected = nextPlayer.dataset.spotifyConnected;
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
      const incomingUserMenu = next.querySelector('.rr-user');
      const currentUserMenu = document.querySelector('.rr-user');
      if (incomingUserMenu && currentUserMenu) {
        currentUserMenu.innerHTML = incomingUserMenu.innerHTML;
        currentUserMenu.setAttribute('aria-label', incomingUserMenu.getAttribute('aria-label') || 'Menu akun');
      }

      if (addHistory) {
        const cleanUrl = toInternalUrl(url);
        if (cleanUrl) { history.pushState({}, '', cleanUrl); }
      }
      const preserveScroll = Boolean(options?.preserveScroll);
      const savedScrollTop = Number(options?.scrollTop || 0);
      if (!preserveScroll) { window.scrollTo(0, 0); }

      try {
        initializePage();
      } catch (err) {
        console.warn('initializePage error:', err);
      }
      window.dispatchEvent(new CustomEvent('rr:page-loaded', { detail: { url: url } }));
      if (preserveScroll) {
        requestAnimationFrame(function () {
          const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
          window.scrollTo({ top: Math.min(savedScrollTop, maxScroll), behavior: 'auto' });
        });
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
    if (form.hasAttribute('data-native-navigation')) { return; }
    // Chat interaktif ditangani oleh script chat mandiri
    if (form.id === 'chat-form') { return; }

    const rawAction = form.getAttribute('action') || window.location.href;
    const internalAction = toInternalUrl(rawAction);
    if (!internalAction) { return; }

    const parsedAction = new URL(internalAction);
    if (/\/(keluar|logout)\/?$/i.test(parsedAction.pathname)) { return; }

    // Form yang menyimpan scroll tetap memakai SPA meski pemutar tidak aktif.
    if (!hasActivePlayer()
      && !form.hasAttribute('data-preserve-player-navigation')
      && !form.hasAttribute('data-preserve-scroll')
      && !form.hasAttribute('data-confirm')) { return; }

    e.preventDefault();
    const savedScrollTop = window.scrollY;
    const submitter = e.submitter;
    if (submitter) { submitter.disabled = true; }
    try {
      const response = await fetch(internalAction, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'X-Requested-With': 'XMLHttpRequest', 'Accept': 'text/html' },
      });
      if (!response.ok) { throw new Error('Permintaan gagal'); }
      const html = await response.text();
      const redirectUrl = response.url ? (toInternalUrl(response.url) || internalAction) : internalAction;
      if (!renderPage(html, redirectUrl, true, { preserveScroll: true, scrollTop: savedScrollTop })) {
        throw new Error('Halaman tujuan tidak dapat dimuat');
      }
    } catch (_) {
      if (submitter) { submitter.disabled = false; }
      form.submit();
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
    const settingsLink = e.target.closest ? e.target.closest('.rr-settings-nav a[href^="#"]') : null;
    if (settingsLink) {
      const target = document.getElementById(settingsLink.hash.slice(1));
      if (!target) { return; }

      e.preventDefault();
      const stickyHeader = document.querySelector('.rr-top');
      const headerOffset = stickyHeader ? stickyHeader.getBoundingClientRect().height : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - headerOffset - 12;
      const nextUrl = window.location.pathname + window.location.search + settingsLink.hash;
      history.replaceState(history.state, '', nextUrl);
      window.scrollTo({
        top: Math.max(0, top),
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      });
      return;
    }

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
