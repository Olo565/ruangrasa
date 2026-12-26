/* RuangRasa — Procedural Web Audio Engine (Zero External Files, Licensed 100% Original) */
(function () {
  'use strict';

  const STORAGE_KEY = 'rr_game_audio_pref_v1';

  const THEMES = {
    puzzle:      { tempo: 520, wave: 'sine',     accent: 'triangle', bass: 130.81, beat: 4, notes: [261.63, 329.63, 392.00, 329.63, 293.66, 349.23, 392.00, 440.00] },
    merge:       { tempo: 430, wave: 'triangle', accent: 'sine',     bass: 146.83, beat: 3, notes: [293.66, 369.99, 440.00, 587.33, 440.00, 369.99, 329.63, 392.00] },
    sudoku:      { tempo: 680, wave: 'sine',     accent: 'sine',     bass: 110.00, beat: 4, notes: [220.00, 261.63, 329.63, 392.00, 329.63, 261.63, 246.94, 293.66] },
    minesweeper: { tempo: 560, wave: 'triangle', accent: 'sawtooth', bass: 110.00, beat: 3, notes: [220.00, 261.63, 246.94, 293.66, 220.00, 329.63, 293.66, 246.94] },
    memory:      { tempo: 390, wave: 'sine',     accent: 'triangle', bass: 164.81, beat: 2, notes: [329.63, 392.00, 440.00, 523.25, 440.00, 392.00, 349.23, 392.00] },
    flow:        { tempo: 600, wave: 'sine',     accent: 'triangle', bass: 98.00,  beat: 3, notes: [196.00, 246.94, 293.66, 392.00, 329.63, 293.66, 246.94, 220.00] },
    unblock:     { tempo: 470, wave: 'triangle', accent: 'sine',     bass: 130.81, beat: 4, notes: [261.63, 293.66, 329.63, 392.00, 329.63, 293.66, 246.94, 261.63] },
    word:        { tempo: 580, wave: 'sine',     accent: 'triangle', bass: 123.47, beat: 3, notes: [246.94, 293.66, 369.99, 440.00, 369.99, 329.63, 293.66, 246.94] },
    colorsort:   { tempo: 490, wave: 'sine',     accent: 'triangle', bass: 174.61, beat: 2, notes: [349.23, 440.00, 523.25, 440.00, 392.00, 493.88, 523.25, 392.00] },
    snake:          { tempo: 260, wave: 'square',   accent: 'triangle', bass: 130.81, beat: 2, notes: [261.63, 329.63, 392.00, 523.25, 392.00, 329.63, 293.66, 392.00] },
    detective:      { tempo: 640, wave: 'triangle', accent: 'sawtooth', bass: 110.00, beat: 5, notes: [220.00, 261.63, 311.13, 329.63, 293.66, 261.63, 246.94, 220.00] },
    'pattern-pulse':  { tempo: 460, wave: 'sine',     accent: 'triangle', bass: 146.83, beat: 4, notes: [293.66, 349.23, 440.00, 523.25, 440.00, 349.23, 392.00, 293.66] },
    'cipher-cove':    { tempo: 590, wave: 'triangle', accent: 'sine',     bass: 110.00, beat: 3, notes: [220.00, 246.94, 293.66, 329.63, 293.66, 261.63, 246.94, 220.00] },
    'word-forge':     { tempo: 540, wave: 'sine',     accent: 'triangle', bass: 130.81, beat: 4, notes: [261.63, 293.66, 349.23, 392.00, 440.00, 392.00, 329.63, 293.66] },
    'memory-trail':   { tempo: 420, wave: 'sine',     accent: 'sine',     bass: 164.81, beat: 3, notes: [329.63, 392.00, 493.88, 440.00, 392.00, 329.63, 293.66, 329.63] },
    'maze-garden':    { tempo: 620, wave: 'sine',     accent: 'triangle', bass: 146.83, beat: 4, notes: [293.66, 329.63, 392.00, 440.00, 392.00, 329.63, 293.66, 261.63] },
    'star-route':     { tempo: 510, wave: 'sine',     accent: 'triangle', bass: 123.47, beat: 3, notes: [246.94, 329.63, 392.00, 493.88, 440.00, 392.00, 329.63, 293.66] },
    'light-weaver':   { tempo: 570, wave: 'triangle', accent: 'sine',     bass: 174.61, beat: 4, notes: [349.23, 440.00, 523.25, 659.25, 587.33, 523.25, 440.00, 392.00] },
    'quick-catch':    { tempo: 310, wave: 'triangle', accent: 'sine',     bass: 196.00, beat: 2, notes: [392.00, 440.00, 523.25, 587.33, 523.25, 440.00, 392.00, 493.88] },
    'echo-rhythm':    { tempo: 480, wave: 'triangle', accent: 'triangle', bass: 130.81, beat: 3, notes: [261.63, 392.00, 329.63, 440.00, 349.23, 392.00, 293.66, 329.63] },
    'story-choices':  { tempo: 720, wave: 'sine',     accent: 'sine',     bass: 130.81, beat: 4, notes: [261.63, 293.66, 329.63, 392.00, 329.63, 293.66, 246.94, 261.63] },
    'balance-bridge': { tempo: 560, wave: 'triangle', accent: 'sine',     bass: 98.00,  beat: 4, notes: [196.00, 246.94, 293.66, 329.63, 293.66, 261.63, 246.94, 196.00] },
    'number-riddle':  { tempo: 660, wave: 'sine',     accent: 'triangle', bass: 110.00, beat: 3, notes: [220.00, 293.66, 329.63, 392.00, 329.63, 293.66, 261.63, 220.00] },
    'tile-tactician': { tempo: 500, wave: 'triangle', accent: 'sine',     bass: 146.83, beat: 4, notes: [293.66, 329.63, 369.99, 440.00, 369.99, 329.63, 293.66, 261.63] },
    'signal-sleuth':  { tempo: 540, wave: 'triangle', accent: 'sawtooth', bass: 110.00, beat: 3, notes: [220.00, 261.63, 329.63, 311.13, 293.66, 261.63, 246.94, 220.00] },
    'breath-orbit':   { tempo: 1150, wave: 'sine',    accent: 'sine',     bass: 130.81, beat: 2, notes: [261.63, 293.66, 329.63, 392.00, 329.63, 293.66] },
    'treasure-map':   { tempo: 530, wave: 'triangle', accent: 'triangle', bass: 123.47, beat: 4, notes: [246.94, 293.66, 369.99, 392.00, 369.99, 329.63, 293.66, 246.94] },
    'logic-lock':     { tempo: 610, wave: 'sine',     accent: 'triangle', bass: 110.00, beat: 4, notes: [220.00, 246.94, 277.18, 329.63, 293.66, 261.63, 246.94, 220.00] },
    'wildlife-rescue':{ tempo: 650, wave: 'sine',     accent: 'sine',     bass: 174.61, beat: 4, notes: [349.23, 392.00, 440.00, 523.25, 440.00, 392.00, 349.23, 329.63] },
    'market-maker':   { tempo: 410, wave: 'triangle', accent: 'sine',     bass: 196.00, beat: 2, notes: [392.00, 493.88, 523.25, 587.33, 523.25, 493.88, 440.00, 392.00] },
  };

  let ctx = null;
  let bgmTimer = null;
  let bgmStep = 0;
  let activeTheme = null;
  let musicDucked = false;
  const voices = { music: new Set(), sfx: new Set() };
  let pref = { muted: false, music_volume: 65, sfx_volume: 65 };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved && typeof saved === 'object') {
      pref = {
        muted: Boolean(saved.muted),
        music_volume: Math.max(0, Math.min(100, Number(saved.music_volume ?? 65))),
        sfx_volume: Math.max(0, Math.min(100, Number(saved.sfx_volume ?? 65))),
      };
    }
  } catch (_) {}

  function ensureContext() {
    if (ctx) {
      if (ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }
      return ctx;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) { return null; }
    try {
      ctx = new AudioCtx();
      return ctx;
    } catch (_) {
      return null;
    }
  }

  function tone(freq, duration, wave, gainPeak, delay, channel) {
    if (pref.muted || gainPeak <= 0.0005) { return; }
    const ac = ensureContext();
    if (!ac) { return; }
    try {
      const now = ac.currentTime + (delay || 0);
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = wave || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ac.destination);
      const voiceGroup = channel === 'music' ? voices.music : voices.sfx;
      voiceGroup.add(osc);
      osc.addEventListener('ended', function () {
        voiceGroup.delete(osc);
        try { osc.disconnect(); } catch (_) {}
        try { gain.disconnect(); } catch (_) {}
      }, { once: true });
      osc.start(now);
      osc.stop(now + duration + 0.03);
    } catch (_) {}
  }

  /* 10-voice original procedural percussion bank for Echo Rhythm */
  const RHYTHM_VOICES = [
    { id: 'wood',      label: 'Ketukan kayu',        world: 1 },
    { id: 'bamboo',    label: 'Ketukan bambu',       world: 1 },
    { id: 'clap',      label: 'Tepukan tangan',      world: 1 },
    { id: 'softDrum',  label: 'Drum lembut',         world: 1 },
    { id: 'bell',      label: 'Bunyi lonceng',       world: 2 },
    { id: 'metal',     label: 'Ketukan logam',       world: 2 },
    { id: 'waterDrop', label: 'Tetesan air',         world: 2 },
    { id: 'crystal',   label: 'Bunyi kristal',       world: 3 },
    { id: 'electro',   label: 'Perkusi elektronik',  world: 3 },
    { id: 'ambient',   label: 'Ritme ambient',       world: 3 },
  ];

  let noiseBuffer = null;
  function getNoiseBuffer(ac) {
    if (noiseBuffer || typeof ac.createBuffer !== 'function') { return noiseBuffer; }
    try {
      const len = Math.max(1024, Math.floor((ac.sampleRate || 44100) * 0.22));
      const buf = ac.createBuffer(1, len, ac.sampleRate || 44100);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) { data[i] = Math.random() * 2 - 1; }
      noiseBuffer = buf;
    } catch (_) {}
    return noiseBuffer;
  }

  function sweepTone(fStart, fEnd, duration, wave, gainPeak) {
    if (pref.muted || pref.sfx_volume <= 0 || gainPeak <= 0.0005) { return; }
    const ac = ensureContext();
    if (!ac) { return; }
    try {
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = wave || 'triangle';
      osc.frequency.setValueAtTime(Math.max(40, fStart), now);
      if (osc.frequency.exponentialRampToValueAtTime) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, fEnd), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ac.destination);
      voices.sfx.add(osc);
      osc.addEventListener('ended', function () {
        voices.sfx.delete(osc);
        try { osc.disconnect(); } catch (_) {}
        try { gain.disconnect(); } catch (_) {}
      }, { once: true });
      osc.start(now);
      osc.stop(now + duration + 0.03);
    } catch (_) {}
  }

  function noiseBurst(duration, freq, gainPeak) {
    if (pref.muted || pref.sfx_volume <= 0 || gainPeak <= 0.0005) { return; }
    const ac = ensureContext();
    if (!ac || typeof ac.createBufferSource !== 'function') {
      sweepTone(freq * 1.4, freq * 0.6, duration, 'triangle', gainPeak * 0.8);
      return;
    }
    const buf = getNoiseBuffer(ac);
    if (!buf) {
      sweepTone(freq * 1.4, freq * 0.6, duration, 'triangle', gainPeak * 0.8);
      return;
    }
    try {
      const now = ac.currentTime;
      const src = ac.createBufferSource();
      const filter = typeof ac.createBiquadFilter === 'function' ? ac.createBiquadFilter() : null;
      const gain = ac.createGain();
      src.buffer = buf;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      if (filter) {
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(freq, now);
        filter.Q.setValueAtTime(2.4, now);
        src.connect(filter);
        filter.connect(gain);
      } else {
        src.connect(gain);
      }
      gain.connect(ac.destination);
      voices.sfx.add(src);
      src.addEventListener('ended', function () {
        voices.sfx.delete(src);
        try { src.disconnect(); } catch (_) {}
        try { filter?.disconnect(); } catch (_) {}
        try { gain.disconnect(); } catch (_) {}
      }, { once: true });
      src.start(now);
      src.stop(now + duration + 0.02);
    } catch (_) {}
  }

  function playRhythmVoice(voiceId, isAccent, scale) {
    if (pref.muted || pref.sfx_volume <= 0) { return; }
    const base = Math.min(0.46, (pref.sfx_volume / 100) * 0.28 * (Number(scale) || 1) * (isAccent ? 1.25 : 0.92));
    const acc = isAccent ? 1.18 : 1;
    switch (voiceId) {
      case 'wood':
        sweepTone(760 * acc, 410 * acc, 0.085, 'triangle', base);
        tone(1120 * acc, 0.045, 'sine', base * 0.35, 0);
        break;
      case 'bamboo':
        sweepTone(980 * acc, 620 * acc, 0.11, 'sine', base * 1.05);
        tone(1470 * acc, 0.06, 'triangle', base * 0.28, 0.005);
        break;
      case 'clap':
        noiseBurst(0.11, 1450 * acc, base * 0.95);
        noiseBurst(0.08, 2200 * acc, base * 0.55);
        break;
      case 'softDrum':
        sweepTone(190 * acc, 76, 0.18, 'sine', base * 1.15);
        noiseBurst(0.06, 420, base * 0.28);
        break;
      case 'bell':
        tone(659.25 * acc, 0.32, 'sine', base * 0.85, 0);
        tone(1318.5 * acc, 0.24, 'triangle', base * 0.42, 0);
        tone(1975.5 * acc, 0.14, 'sine', base * 0.22, 0.01);
        break;
      case 'metal':
        tone(840 * acc, 0.17, 'square', base * 0.26, 0);
        tone(1520 * acc, 0.15, 'triangle', base * 0.48, 0);
        noiseBurst(0.04, 3400, base * 0.3);
        break;
      case 'waterDrop':
        sweepTone(430 * acc, 1180 * acc, 0.13, 'sine', base * 0.95);
        break;
      case 'crystal':
        tone(1046.5 * acc, 0.26, 'sine', base * 0.78, 0);
        tone(1567.98 * acc, 0.2, 'sine', base * 0.46, 0.012);
        tone(2093 * acc, 0.12, 'triangle', base * 0.2, 0.02);
        break;
      case 'electro':
        sweepTone(520 * acc, 160, 0.11, 'sawtooth', base * 0.38);
        tone(780 * acc, 0.06, 'square', base * 0.22, 0);
        break;
      case 'ambient':
        tone(392 * acc, 0.34, 'sine', base * 0.82, 0);
        tone(587.33 * acc, 0.3, 'triangle', base * 0.44, 0.02);
        break;
      default:
        tone(isAccent ? 880 : 587.33, 0.11, 'triangle', base, 0);
    }
  }

  function stopVoices(group) {
    group.forEach(function (osc) {
      try { osc.stop(); } catch (_) {}
    });
    group.clear();
  }

  function stopAll() {
    musicDucked = false;
    stopMusic();
    stopVoices(voices.sfx);
    if (ctx && typeof ctx.suspend === 'function' && ctx.state === 'running') {
      ctx.suspend().catch(function () {});
    }
  }

  function setMusicDuck(ducked) {
    musicDucked = Boolean(ducked);
    if (musicDucked) {
      if (bgmTimer) { window.clearInterval(bgmTimer); bgmTimer = null; }
      stopVoices(voices.music);
    } else if (activeTheme && !pref.muted && pref.music_volume > 0 && !bgmTimer && !document.hidden) {
      startMusic(activeTheme);
    }
  }

  function stopMusic() {
    if (bgmTimer) {
      window.clearInterval(bgmTimer);
      bgmTimer = null;
    }
    stopVoices(voices.music);
    activeTheme = null;
  }

  function startMusic(themeName) {
    stopMusic();
    const theme = THEMES[themeName] || THEMES.puzzle;
    activeTheme = themeName || 'puzzle';
    if (pref.muted || pref.music_volume <= 0 || musicDucked) { return; }
    ensureContext();
    bgmStep = 0;

    function tick() {
      if (pref.muted || pref.music_volume <= 0 || musicDucked || document.hidden) { return; }
      const n = theme.notes[bgmStep % theme.notes.length];
      // Give each game its own pulse, bass and timbre. The level is deliberately
      // stronger than the old quiet ceiling while leaving headroom for layers.
      const baseVol = (pref.music_volume / 100) * (theme.wave === 'square' ? 0.12 : 0.28);
      tone(n, (theme.tempo / 1000) * 0.9, theme.wave, baseVol, 0, 'music');
      if (bgmStep % theme.beat === 0) {
        tone(theme.bass, (theme.tempo / 1000) * 1.7, 'sine', baseVol * 0.42, 0, 'music');
      }
      if (bgmStep % 2 === 0) {
        tone(n * 2, (theme.tempo / 1000) * 0.48, theme.accent, baseVol * 0.2, (theme.tempo / 1000) * 0.08, 'music');
      }
      bgmStep++;
    }

    tick();
    bgmTimer = window.setInterval(tick, theme.tempo);
  }

  function sfx(name) {
    if (pref.muted || pref.sfx_volume <= 0) { return; }
    const v = (pref.sfx_volume / 100) * 0.14;
    switch (name) {
      case 'click':
        tone(520, 0.06, 'sine', v * 0.55, 0);
        break;
      case 'start':
        tone(392, 0.11, 'triangle', v * 0.8, 0);
        tone(523.25, 0.16, 'triangle', v * 0.9, 0.09);
        break;
      case 'move':
        tone(330, 0.07, 'sine', v * 0.5, 0);
        break;
      case 'score':
        tone(587.33, 0.09, 'triangle', v * 0.7, 0);
        tone(783.99, 0.13, 'triangle', v * 0.75, 0.07);
        break;
      case 'hint':
      case 'clue':
        tone(523.25, 0.12, 'sine', v * 0.8, 0);
        tone(659.25, 0.15, 'sine', v * 0.8, 0.09);
        tone(783.99, 0.22, 'sine', v * 0.85, 0.18);
        break;
      case 'error':
        tone(220, 0.14, 'sawtooth', v * 0.4, 0);
        tone(185, 0.18, 'sawtooth', v * 0.35, 0.1);
        break;
      case 'levelComplete':
      case 'win':
        tone(392.00, 0.13, 'triangle', v * 0.85, 0);
        tone(493.88, 0.13, 'triangle', v * 0.85, 0.1);
        tone(587.33, 0.16, 'triangle', v * 0.9, 0.2);
        tone(783.99, 0.34, 'triangle', v, 0.31);
        break;
      case 'levelUnlock':
        tone(523.25, 0.12, 'sine', v * 0.9, 0);
        tone(659.25, 0.12, 'sine', v * 0.9, 0.09);
        tone(1046.5, 0.28, 'sine', v, 0.18);
        break;
      case 'lose':
        tone(293.66, 0.18, 'triangle', v * 0.75, 0);
        tone(246.94, 0.22, 'triangle', v * 0.7, 0.16);
        tone(196.00, 0.34, 'sine', v * 0.65, 0.34);
        break;
      case 'rhythmAccent':
        tone(880, 0.11, 'triangle', Math.min(0.45, v * 2.1), 0);
        tone(1320, 0.08, 'sine', Math.min(0.3, v * 1.4), 0.01);
        break;
      case 'rhythmBeat':
        tone(587.33, 0.1, 'triangle', Math.min(0.4, v * 1.8), 0);
        break;
      case 'rhythmTap':
        tone(659.25, 0.07, 'sine', Math.min(0.35, v * 1.5), 0);
        break;
      case 'coin':
        tone(987.77, 0.08, 'sine', v * 1.1, 0);
        tone(1318.51, 0.14, 'triangle', v * 1.2, 0.06);
        break;
      case 'clear':
        tone(523.25, 0.09, 'triangle', v * 1.0, 0);
        tone(659.25, 0.09, 'triangle', v * 1.0, 0.06);
        tone(783.99, 0.14, 'sine', v * 1.1, 0.12);
        break;
      case 'pour':
        tone(392, 0.09, 'sine', v * 0.7, 0);
        tone(466.16, 0.09, 'sine', v * 0.75, 0.06);
        tone(523.25, 0.11, 'sine', v * 0.8, 0.12);
        break;
      case 'merge':
        tone(440, 0.08, 'triangle', v * 0.9, 0);
        tone(659.25, 0.12, 'triangle', v * 1.05, 0.05);
        break;
      case 'unlock':
        tone(523.25, 0.1, 'triangle', v * 0.95, 0);
        tone(659.25, 0.1, 'triangle', v * 1.0, 0.08);
        tone(1046.5, 0.22, 'sine', v * 1.15, 0.16);
        break;
    }
  }

  function applyPreferences(next) {
    pref = {
      muted: Boolean(next.muted),
      music_volume: Math.max(0, Math.min(100, Number(next.music_volume ?? pref.music_volume))),
      sfx_volume: Math.max(0, Math.min(100, Number(next.sfx_volume ?? pref.sfx_volume))),
    };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(pref)); } catch (_) {}
    if (pref.muted || pref.sfx_volume <= 0) {
      stopVoices(voices.sfx);
    }
    if (pref.muted || pref.music_volume <= 0) {
      if (bgmTimer) { window.clearInterval(bgmTimer); bgmTimer = null; }
      stopVoices(voices.music);
    } else if (activeTheme && !bgmTimer && !document.hidden && !musicDucked) {
      startMusic(activeTheme);
    }
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden && bgmTimer) {
      window.clearInterval(bgmTimer);
      bgmTimer = null;
      stopVoices(voices.music);
    } else if (!document.hidden && activeTheme && !pref.muted && pref.music_volume > 0 && !bgmTimer && !musicDucked) {
      startMusic(activeTheme);
    }
  });

  window.RRGameAudio = {
    RHYTHM_VOICES,
    getPreferences: function () { return Object.assign({}, pref); },
    applyPreferences,
    startMusic,
    stopMusic,
    stopAll,
    setMusicDuck,
    playRhythmVoice,
    sfx,
    unlock: ensureContext,
  };
})();
