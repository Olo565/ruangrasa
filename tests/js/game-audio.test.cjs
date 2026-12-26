const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('public/js/game-audio.js', 'utf8');

function createAudioHarness() {
  const context = {
    currentTime: 0,
    destination: {},
    oscillators: [],
    createOscillator() {
      const oscillator = {
        stoppedNow: false,
        handlers: {},
        frequency: { setValueAtTime() {} },
        connect() {},
        disconnect() {},
        addEventListener(name, callback) { this.handlers[name] = callback; },
        start() {},
        stop(when) {
          if (when === undefined) {
            this.stoppedNow = true;
            this.handlers.ended?.();
          }
        },
      };
      this.oscillators.push(oscillator);
      return oscillator;
    },
    createGain() {
      return {
        gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
        connect() {},
        disconnect() {},
      };
    },
  };
  const timers = new Set();
  let timerId = 0;
  let visibilityHandler = null;
  const window = {
    AudioContext: class { constructor() { return context; } },
    setInterval() { const id = ++timerId; timers.add(id); return id; },
    clearInterval(id) { timers.delete(id); },
    addEventListener() {},
  };
  const document = {
    hidden: false,
    addEventListener(name, callback) {
      if (name === 'visibilitychange') visibilityHandler = callback;
    },
  };

  vm.runInNewContext(source, {
    window,
    document,
    localStorage: { getItem() { return null; }, setItem() {} },
    Set,
    Boolean,
    Number,
    Math,
    JSON,
  });

  return { audio: window.RRGameAudio, context, timers, document, get visibilityHandler() { return visibilityHandler; } };
}

test('music volume stops music voices without cutting active sound effects', () => {
  const { audio, context } = createAudioHarness();
  audio.startMusic('puzzle');
  const musicCount = context.oscillators.length;
  audio.sfx('score');
  const sfxVoice = context.oscillators.at(-1);

  audio.applyPreferences({ muted: false, music_volume: 0, sfx_volume: 65 });

  assert(context.oscillators.slice(0, musicCount).every((voice) => voice.stoppedNow));
  assert.equal(sfxVoice.stoppedNow, false);
});

test('mute stops both music and active sound effects', () => {
  const { audio, context } = createAudioHarness();
  audio.startMusic('memory');
  audio.sfx('score');

  audio.applyPreferences({ muted: true, music_volume: 65, sfx_volume: 65 });

  assert(context.oscillators.every((voice) => voice.stoppedNow));
});

test('hidden document stops the music timer and visible document resumes it', () => {
  const { audio, timers, document, visibilityHandler } = createAudioHarness();
  assert.equal(typeof visibilityHandler, 'function');
  audio.startMusic('flow');
  assert.equal(timers.size, 1);

  document.hidden = true;
  visibilityHandler();
  assert.equal(timers.size, 0);

  document.hidden = false;
  visibilityHandler();
  assert.equal(timers.size, 1);
});

test('full teardown stops active voices and clears the music timer', () => {
  const { audio, context, timers } = createAudioHarness();
  audio.startMusic('puzzle');
  audio.sfx('click');

  audio.stopAll();

  assert(context.oscillators.every((voice) => voice.stoppedNow));
  assert.equal(timers.size, 0);
});
