const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const batch5 = require('../../public/js/minigames-batch5.js');

const minigamesSrc = fs.readFileSync('public/js/minigames.js', 'utf8');
const audioSrc = fs.readFileSync('public/js/game-audio.js', 'utf8');
const artSrc = fs.readFileSync('public/js/minigames-art.js', 'utf8');

const ALL_30_SLUGS = [
  'block-puzzle', 'number-merge', 'sudoku', 'minesweeper', 'memory-cards',
  'flow-connect', 'unblock-puzzle', 'word-search', 'color-sort', 'snake',
  'detektif-emosi', 'pattern-pulse', 'cipher-cove', 'word-forge', 'memory-trail',
  'maze-garden', 'star-route', 'light-weaver', 'quick-catch', 'echo-rhythm',
  'story-choices', 'balance-bridge', 'number-riddle', 'tile-tactician', 'signal-sleuth',
  'breath-orbit', 'treasure-map', 'logic-lock', 'wildlife-rescue', 'market-maker',
];

test('zero UTF-8 mojibake exists across application source directories', () => {
  const dirs = ['app', 'bootstrap', 'config', 'database', 'lang', 'public/css', 'public/js', 'resources', 'routes'];
  const exts = new Set(['.php', '.js', '.mjs', '.cjs', '.css', '.json', '.html', '.svg']);
  const bad = /(?:\u00c3[\u0080-\u00bf]|\u00c2[\u00a0-\u00ff]|\u00e2[\u0080-\u00bf\u20ac\u201a-\u203a\u2122\u0152\u0153\u0160\u0161\u0178\u017d\u017e\u0192\u02c6\u02dc]|\u00f0\u0178|\ufffd)/;
  const hits = [];
  function walk(dir) {
    if (!fs.existsSync(dir)) return;
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.name === 'node_modules' || ent.name === 'vendor' || ent.name === 'storage') continue;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (exts.has(path.extname(full))) {
        const text = fs.readFileSync(full, 'utf8');
        text.split(/\r?\n/).forEach((line, i) => {
          if (bad.test(line)) hits.push(`${full}:${i + 1}`);
        });
      }
    }
  }
  dirs.forEach(walk);
  assert.deepEqual(hits, [], `Unexpected mojibake found at: ${hits.join(', ')}`);
});

test('Block Puzzle provides expanded unique polyomino pool and next-piece preview', () => {
  assert(batch5.BP_SHAPES_BASIC.length >= 10, 'basic pool expanded');
  assert(batch5.BP_SHAPES_MID.length >= 20, 'mid pool expanded');
  assert(batch5.BP_SHAPES_ADV.length >= 26, 'adv pool expanded');
  const keys = new Set(batch5.BP_SHAPES_ADV.map((s) => JSON.stringify(s)));
  assert.equal(keys.size, batch5.BP_SHAPES_ADV.length, 'all block shapes must be unique');
  const lv1 = batch5.buildBlockPuzzleLevel(1, 'mudah');
  assert(Array.isArray(lv1.nextPreview) && lv1.nextPreview.length === 2);
});

test('Snake and Pattern Pulse make Santai genuinely relaxed and strictly slower than higher modes', () => {
  for (let lv = 1; lv <= 60; lv++) {
    const s = ['mudah', 'sedang', 'sulit', 'ahli'].map((m) => batch5.buildSnakeLevel(lv, m).speedMs);
    assert(s[0] >= 320, `Snake lv ${lv} mudah must be >= 320ms, got ${s[0]}`);
    assert(s[0] > s[1] && s[1] > s[2] && s[2] > s[3], `Snake lv ${lv} speeds must strictly decrease: ${s}`);

    const p = ['mudah', 'sedang', 'sulit', 'ahli'].map((m) => batch5.buildPatternPulseLevel(lv, m));
    assert(p[0].showMs >= 760 && p[0].gapMs >= 280, `Pattern Pulse lv ${lv} mudah too fast`);
    assert(p[0].showMs > p[1].showMs && p[1].showMs > p[2].showMs && p[2].showMs > p[3].showMs);
  }
});

test('Word Search genuinely mixes diagonal and reverse directions instead of only H/V', () => {
  const diagSeen = { mudah: 0, sedang: 0, sulit: 0, ahli: 0 };
  const revSeen = { sulit: 0, ahli: 0 };
  for (const mode of ['mudah', 'sedang', 'sulit', 'ahli']) {
    for (let lv = 1; lv <= 20; lv++) {
      const cfg = batch5.buildWordSearchLevel(lv, mode);
      for (const entry of cfg.placedWords) {
        const [r0, c0] = entry.coords[0];
        const [r1, c1] = entry.coords[1];
        const dr = r1 - r0, dc = c1 - c0;
        if (dr !== 0 && dc !== 0) diagSeen[mode]++;
        if ((dr < 0 || dc < 0) && mode in revSeen) revSeen[mode]++;
      }
    }
  }
  assert(diagSeen.mudah > 0 && diagSeen.sedang > 0 && diagSeen.sulit > 0 && diagSeen.ahli > 0, `diagonal missing: ${JSON.stringify(diagSeen)}`);
  assert(revSeen.sulit > 0 && revSeen.ahli > 0, `reverse missing: ${JSON.stringify(revSeen)}`);
});

test('all 30 games have tutorial mini-practice branches and original SVG backdrops for all 3 worlds', () => {
  const sandbox = { window: { matchMedia: () => ({ matches: false }) }, document: { createElement: () => ({}) }, Math, Array, Set, Number, String, Boolean };
  vm.runInNewContext(artSrc, sandbox);
  const art = sandbox.window.RRGameArt;
  assert(art && typeof art.sceneBackdrop === 'function');
  for (const slug of ALL_30_SLUGS) {
    assert(minigamesSrc.includes(`slug === '${slug}'`), `missing renderTutorialPractice branch for ${slug}`);
    for (const w of [1, 2, 3]) {
      const svg = art.sceneBackdrop(slug, w);
      assert(svg.includes('<svg') && svg.includes('</svg>'), `missing SVG backdrop for ${slug} world ${w}`);
    }
  }
  assert(art.detectiveFigure().includes('<svg'));
  assert(art.witnessPortrait('calm').includes('<svg'));
  assert(art.customerFigure(0, 'happy').includes('<svg'));
  assert(art.mirrorSvg('/', true).includes('<svg'));
  assert(art.sunEmitterSvg().includes('<svg'));
  assert(art.prismTargetSvg(true).includes('<svg'));
  assert(art.vaultDialSvg(true).includes('<svg'));
  assert(art.treasureChestSvg(true).includes('<svg'));
  assert(art.compassRoseSvg().includes('<svg'));
  assert(art.bridgeMaterialSvg('bamboo').includes('<svg'));
  assert(art.productSvg('Madu hutan').includes('<svg'));
});

test('game-audio.js setMusicDuck cleanly pauses/resumes BGM for Echo Rhythm without losing active theme', () => {
  const timers = new Set();
  let tid = 0;
  const ctx = {
    state: 'running', currentTime: 0, destination: {}, suspend() { this.state = 'suspended'; return Promise.resolve(); }, resume() { this.state = 'running'; return Promise.resolve(); },
    createOscillator() { return { frequency: { setValueAtTime() {} }, connect() {}, disconnect() {}, addEventListener() {}, start() {}, stop() {} }; },
    createGain() { return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {}, disconnect() {} }; },
  };
  const win = { AudioContext: class { constructor() { return ctx; } }, setInterval() { const id = ++tid; timers.add(id); return id; }, clearInterval(id) { timers.delete(id); } };
  vm.runInNewContext(audioSrc, { window: win, document: { hidden: false, addEventListener() {} }, localStorage: { getItem: () => null, setItem() {} }, Set, Boolean, Number, Math, JSON });
  const a = win.RRGameAudio;
  a.startMusic('echo-rhythm');
  assert.equal(timers.size, 1);
  a.setMusicDuck(true);
  assert.equal(timers.size, 0, 'music must pause while ducked');
  a.sfx('rhythmAccent');
  a.sfx('rhythmBeat');
  a.sfx('rhythmTap');
  a.setMusicDuck(false);
  assert.equal(timers.size, 1, 'music must resume when unducked');
  a.stopAll();
  assert.equal(timers.size, 0);
});

test('core mechanical fixes present in minigames.js (Flow full coverage, Minesweeper classic, Treasure dynamic count, Word Forge selected badge, Pattern Pulse text class)', () => {
  assert(minigamesSrc.includes('emptyLeft === 0'), 'Flow Connect enforces full coverage');
  assert(minigamesSrc.includes('rr-fc-empty-badge'), 'Flow Connect empty cell badge present');
  assert(minigamesSrc.includes('is-exploded') && minigamesSrc.includes('is-flag-ok') && minigamesSrc.includes('is-flag-wrong'), 'Minesweeper classic end marks present');
  assert(minigamesSrc.includes('render(true)'), 'Minesweeper reveals all bombs on hit');
  assert(minigamesSrc.includes('sdk-key-rem') && minigamesSrc.includes('is-complete'), 'Sudoku remaining counts present');
  assert(minigamesSrc.includes("display.classList.add('is-text')"), 'Pattern Pulse text overflow fix present');
  assert(minigamesSrc.includes('rr-word-pick-num'), 'Word Forge selected order badge present');
  assert(!minigamesSrc.includes("'Fragmen '+clues+'/2'"), 'Treasure Map hardcoded /2 removed');
  assert(minigamesSrc.includes('totalClues'), 'Treasure Map dynamic totalClues used');
});
