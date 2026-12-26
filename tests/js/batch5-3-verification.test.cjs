const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const sim = require('../../public/js/minigames-sim.js');
const batch5 = require('../../public/js/minigames-batch5.js');
const minigamesSrc = fs.readFileSync('public/js/minigames.js', 'utf8');
const cssSrc = fs.readFileSync('public/css/exploration.css', 'utf8');
const audioSrc = fs.readFileSync('public/js/game-audio.js', 'utf8');
const artSrc = fs.readFileSync('public/js/minigames-art.js', 'utf8');

test('Minesweeper enforces invariant grid tracks and cell box dimensions', () => {
  assert.match(minigamesSrc, /gridEl\.style\.gridTemplateColumns = 'repeat\(' \+ N \+ ', minmax\(0, 1fr\)\)'/);
  assert.match(minigamesSrc, /gridEl\.style\.gridTemplateRows = 'repeat\(' \+ N \+ ', minmax\(0, 1fr\)\)'/);
  assert.match(cssSrc, /\.ms-grid\s*\{[\s\S]*?grid-auto-rows:\s*minmax\(0,\s*1fr\)/);
  assert.match(cssSrc, /\.ms-cell\s*\{[\s\S]*?width:\s*100%[\s\S]*?height:\s*100%[\s\S]*?min-width:\s*0[\s\S]*?min-height:\s*0[\s\S]*?overflow:\s*hidden[\s\S]*?box-sizing:\s*border-box/);
});

test('Flow Connect aligns win condition, badge, and copy strictly with lv.fullCoverage', () => {
  assert.match(minigamesSrc, /const isWin = lv\.fullCoverage\s*\?\s*\(done === lv\.pairs\.length && emptyLeft === 0\)\s*:\s*\(done === lv\.pairs\.length\)/);
  assert.match(minigamesSrc, /sel sisa: ' \+ emptyLeft \+ ' opsional\)/);
  assert.match(minigamesSrc, /Wajib penuh, sel kosong: ' \+ emptyLeft/);
});

test('Pattern Pulse removes misleading placeholder dot and includes live slot progress tracker', () => {
  const ppStart = minigamesSrc.indexOf("mechanic==='sequence'");
  const ppEnd = minigamesSrc.indexOf("mechanic==='trail'", ppStart);
  const ppBlock = minigamesSrc.slice(ppStart, ppEnd);
  assert(!ppBlock.includes("display.textContent = '·'"), 'Pattern Pulse must not flash dot placeholder');
  assert(ppBlock.includes('rr-pp-slots'), 'Pattern Pulse must render sequence slot tracker');
  assert(ppBlock.includes('is-gap'), 'Pattern Pulse must use clean empty gap state');
  assert(ppBlock.includes('playbackToken'), 'Pattern Pulse must guard overlapping playback tokens');
});

test('Echo Rhythm provides 10 distinct procedural voices and explicit 4-stage flow', () => {
  const erStart = minigamesSrc.indexOf("mechanic==='rhythm'");
  const erEnd = minigamesSrc.indexOf("mechanic==='word'", erStart);
  const erBlock = minigamesSrc.slice(erStart, erEnd);
  assert(erBlock.includes('Dengarkan Pola'), 'Stage 1 listen button');
  assert(erBlock.includes('Mulai Ketuk Pola'), 'Stage 2 explicit start-tap button');
  assert(erBlock.includes('Sekarang giliranmu'), 'Stage 2 clear turn cue');
  assert(erBlock.includes('rr-rhythm-summary'), 'Stage 4 summary card');

  const voicesPlayed = [];
  const makeNode = () => ({
    frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
    gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
    Q: { setValueAtTime() {} },
    type: '', buffer: null,
    connect() {}, disconnect() {}, addEventListener() {}, start() {}, stop() {},
  });
  const ctx = {
    state: 'running', currentTime: 0, sampleRate: 44100, destination: {},
    createOscillator() { voicesPlayed.push('osc'); return makeNode(); },
    createGain: makeNode,
    createBuffer: (c, l) => ({ getChannelData: () => new Float32Array(l) }),
    createBufferSource() { voicesPlayed.push('noise'); return makeNode(); },
    createBiquadFilter: makeNode,
    resume: () => Promise.resolve(), suspend: () => Promise.resolve(),
  };
  const win = { AudioContext: class { constructor() { return ctx; } }, setInterval: () => 1, clearInterval() {} };
  vm.runInNewContext(audioSrc, { window: win, document: { hidden: false, addEventListener() {} }, localStorage: { getItem: () => null, setItem() {} }, Set, Boolean, Number, Math, JSON });
  const a = win.RRGameAudio;
  assert.equal(a.RHYTHM_VOICES.length, 10);
  const ids = a.RHYTHM_VOICES.map((v) => v.id);
  assert.equal(new Set(ids).size, 10);
  ids.forEach((id) => {
    const before = voicesPlayed.length;
    a.playRhythmVoice(id, true, 1);
    assert(voicesPlayed.length > before, `voice ${id} must trigger audio synthesis`);
  });
});

test('Unblock Puzzle defines 3 distinct material themes (wood, metal, crystal)', () => {
  const keys = [1, 2, 3].map((w) => sim.getUnblockTheme(w).key);
  assert.deepEqual(keys, ['wood', 'metal', 'crystal']);
  assert.match(cssSrc, /\.ub-board-wrap\.ub-theme-wood/);
  assert.match(cssSrc, /\.ub-board-wrap\.ub-theme-metal/);
  assert.match(cssSrc, /\.ub-board-wrap\.ub-theme-crystal/);
  assert.match(cssSrc, /\.ub-board-wrap\.is-exit-open \.ub-exit-gate/);
});

test('Snake defines 10 distinct species and renders cleanly across all worlds', () => {
  assert.equal(sim.SNAKE_SPECIES.length, 10);
  assert.equal(new Set(sim.SNAKE_SPECIES.map((s) => s.id)).size, 10);
  assert.equal(new Set(sim.SNAKE_SPECIES.map((s) => s.pattern)).size, 10);
  const seen = new Set();
  for (let lv = 1; lv <= 10; lv++) seen.add(sim.getSnakeSpecies(lv, 'mudah', 1).id);
  assert.equal(seen.size, 10, 'all 10 species should appear across progression');

  const noop = () => {};
  const ctx = {
    createLinearGradient: () => ({ addColorStop: noop }),
    fillRect: noop, beginPath: noop, arc: noop, ellipse: noop, rect: noop, roundRect: noop,
    fill: noop, stroke: noop, save: noop, restore: noop, translate: noop, rotate: noop,
    moveTo: noop, lineTo: noop, closePath: noop,
    set fillStyle(_) {}, set strokeStyle(_) {}, set lineWidth(_) {}, set globalAlpha(_) {},
  };
  for (const world of [1, 2, 3]) {
    const cfg = batch5.buildSnakeLevel((world - 1) * 20 + 1, 'sedang');
    for (const species of sim.SNAKE_SPECIES) {
      sim.drawSnakeArena(ctx, {
        baseSize: 320, N: cfg.size, cell: 320 / cfg.size, cfg, species,
        snake: cfg.startSnake, obstacles: cfg.obstacles, food: { x: 10, y: 10 },
        isBonus: world === 2, dir: { x: 1, y: 0 }, tickCount: 10,
        hazardActive: world === 3, hazardWarning: false, hitFlash: world === 3,
      });
    }
  }
});

test('Balance Bridge evaluation matches 240/240 batch5 solver and renders vehicle flush on deckY', () => {
  for (const mode of ['mudah', 'sedang', 'sulit', 'ahli']) {
    for (let lv = 1; lv <= 60; lv++) {
      const cfg = batch5.buildBalanceBridgeLevel(lv, mode);
      const supports = cfg.solution.map((t) => (t === 'none' ? null : t));
      const res = sim.evaluateBridge(cfg, supports);
      assert.equal(res.ok, true, `lv ${lv}/${mode} solution must pass evaluateBridge`);
      assert.equal(res.weakIndex, -1);
      assert(res.spent <= cfg.budget);
    }
  }
  const sample = batch5.buildBalanceBridgeLevel(20, 'sedang');
  const meta = sim.getBridgeMeta(sample);
  const svg = sim.renderBridgeSvg(sample, sample.solution.map((t) => (t === 'none' ? null : t)), meta, { truckX: 280, activeSpan: 2, brokenSpan: -1, truckRot: 0, wheelRot: 30, truckFlex: 3 });
  assert(svg.includes('<svg') && svg.includes('rr-bb-vehicle') && svg.includes('translate(280.0 151.0)'));
});

test('Wildlife Rescue exposes 7 habitats, 8 distinct SVG species, and reactive habitat overlays', () => {
  assert.equal(sim.WILDLIFE_HABITATS.length, 7);
  const kinds = new Set(['Landak', 'Orangutan', 'Burung kecil', 'Rusa muda', 'Trenggiling', 'Beruang madu', 'Kura-kura', 'Berang-berang'].map((a) => sim.getSpeciesKind(a)));
  assert.equal(kinds.size, 8);
  for (const k of kinds) {
    const svg = sim.renderSpeciesSvg(k, 'calm');
    assert(svg.includes('<svg') && svg.includes(`rr-wr-mood-calm`), `species ${k} missing SVG/mood class`);
  }
  const habOff = sim.renderHabitatSvg('riverbank', 2, { secured: false, called: false, quieted: false, observed: false, restored: false, carrierReady: false });
  const habOn = sim.renderHabitatSvg('riverbank', 2, { secured: true, called: true, quieted: true, observed: true, restored: true, carrierReady: true });
  assert(habOff.includes('rr-wr-noise'));
  assert(habOn.includes('rr-wr-rope') && habOn.includes('rr-wr-carrier') && habOn.includes('rr-wr-calm'));
  assert.match(minigamesSrc, /bukan panduan penanganan satwa liar profesional/);
});

test('Market Maker minimarket simulator runs full supplier -> receive -> stock -> customer -> cashier -> receipt loop accurately', () => {
  assert.equal(sim.MM_CATALOG.length, 10);
  // Ensure all 10 products have bespoke SVGs in minigames-art.js
  const sandbox = { window: { matchMedia: () => ({ matches: false }) }, document: { createElement: () => ({}) }, Math, Array, Set, Number, String, Boolean };
  vm.runInNewContext(artSrc, sandbox);
  const art = sandbox.window.RRGameArt;
  sim.MM_CATALOG.forEach((p) => {
    const svg = art.productSvg(p.name);
    assert(svg.includes('<svg') && !svg.includes('madu'), `missing bespoke SVG for ${p.name}`);
  });

  const cfg = batch5.buildMarketMakerLevel(45, 'sedang');
  const ms = sim.createMarketState(cfg);
  assert.equal(ms.products.length, 10);
  const startCash = ms.cash;
  const prod = ms.products[0]; // Air Mineral (zone minuman)
  const ord = sim.orderFromSupplier(ms, prod.id, 3);
  assert.equal(ord.ok, true);
  assert.equal(ms.cash, startCash - prod.buyCost * 3);
  assert.equal(ms.shipments.length, 1);
  assert.equal(sim.receiveShipment(ms, ord.shipment.id).ok, false, 'cannot receive before ETA');

  sim.tickShipments(ms, 4);
  const rec = sim.receiveShipment(ms, ord.shipment.id);
  assert.equal(rec.ok, true);
  assert.equal(ms.shipments.length, 0);

  // Wrong shelf category rejected
  assert.equal(sim.stockShelf(ms, prod.id, 'makanan', 2).ok, false);
  const beforeShelf = prod.shelfStock;
  const st = sim.stockShelf(ms, prod.id, prod.zone, 2);
  assert.equal(st.ok, true);
  assert.equal(prod.shelfStock, beforeShelf + 2);

  // Customer enters, picks, queues, checks out with exact receipt & change
  const cust = sim.spawnCustomer(ms);
  sim.advanceCustomers(ms, 2); // entering -> picking
  sim.advanceCustomers(ms, 2); // picking -> queueing
  const queued = ms.customers.find((c) => c.id === cust.id);
  assert.equal(queued.phase, 'queueing');
  const total = sim.getCartTotal(queued);
  assert.equal(sim.completeCheckout(ms, cust.id, 'Tunai', total - 1).ok, false, 'reject underpayment');
  const tx = sim.completeCheckout(ms, cust.id, 'Tunai', total + 4);
  assert.equal(tx.ok, true);
  assert.equal(tx.receipt.change, 4);
  assert.equal(tx.receipt.total, total);
  assert.equal(ms.revenue, total);
  assert.equal(ms.served, 1);
  assert.equal(ms.lastReceipt.no, 'RR-001');
});

test('Stage 4 ambient motion pauses when game paused and respects prefers-reduced-motion', () => {
  assert.match(cssSrc, /\.rr-game-viewport\.is-paused \*/);
  assert.match(cssSrc, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.rr-wr-animal/);
});
