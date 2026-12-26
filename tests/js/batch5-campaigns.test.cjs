const test = require('node:test');
const assert = require('node:assert/strict');
const batch5 = require('../../public/js/minigames-batch5.js');

const SLUGS = [
  'block-puzzle',
  'number-merge',
  'unblock-puzzle',
  'word-search',
  'snake',
  'detektif-emosi',
  'pattern-pulse',
  'memory-trail',
  'star-route',
  'quick-catch',
  'balance-bridge',
  'breath-orbit',
  'market-maker',
];
const MODES = ['mudah', 'sedang', 'sulit', 'ahli'];

test('all 13 Batch 5 games have deterministic 60-level campaigns, 3 worlds, bosses 20/40/60, and 4 real difficulties', () => {
  for (const slug of SLUGS) {
    assert.equal(batch5.WORLDS[slug].length, 3, `${slug} must define 3 worlds`);
    const seen = new Set();
    for (let level = 1; level <= 60; level++) {
      const variants = MODES.map((mode) => batch5.buildBatch5Level(slug, level, mode));
      variants.forEach((cfg, idx) => {
        assert.equal(cfg.slug, slug);
        assert.equal(cfg.level, level);
        assert.equal(cfg.world, Math.ceil(level / 20));
        assert.equal(cfg.worldLevel, ((level - 1) % 20) + 1);
        assert.equal(cfg.boss, [20, 40, 60].includes(level));
        assert.equal(cfg.difficulty, MODES[idx]);
        assert.equal(cfg.worldName, batch5.WORLDS[slug][cfg.world - 1]);
        assert.deepEqual(cfg, batch5.buildBatch5Level(slug, level, MODES[idx]), `${slug} lv ${level}/${MODES[idx]} must be deterministic`);
      });
      assert(new Set(variants.map((v) => JSON.stringify(v))).size >= 4, `${slug} lv ${level} difficulties must differ`);
      seen.add(JSON.stringify(variants[1]));
    }
    assert.equal(seen.size, 60, `${slug} must generate 60 distinct level configs`);
    assert.equal(batch5.buildBatch5Level(slug, 61, 'mudah').level, 60, `${slug} must clamp >60`);
    assert.equal(batch5.buildBatch5Level(slug, 0, 'mudah').level, 1, `${slug} must clamp <1`);
  }
});

test('block-puzzle configs keep valid sizes, bounded obstacles, and completable rows/columns', () => {
  for (const mode of MODES) {
    for (let level = 1; level <= 60; level++) {
      const cfg = batch5.buildBlockPuzzleLevel(level, mode);
      assert.equal(cfg.size, cfg.world === 3 ? 9 : 8);
      assert(cfg.targetLines >= 2 && cfg.moveLimit >= cfg.targetLines * 3 + 4);
      assert(cfg.openingTray.length === 3);
      assert(cfg.openingTray[0].cells.length === 1, 'opening tray guarantees a 1x1 placement');
      cfg.blockedCells.forEach(([r, c]) => {
        assert(r >= 0 && r < cfg.size && c >= 0 && c < cfg.size);
      });
      if (cfg.world === 2) {
        assert(cfg.blockedCells.length >= 2 && cfg.bonusCells.length >= cfg.targetBonus);
      }
      if (cfg.world === 3) {
        assert(cfg.iceCells.length >= cfg.targetIce);
      }
    }
  }
});

test('number-merge configs stay bounded with reachable opening pairs and world obstacle changes', () => {
  for (const mode of MODES) {
    for (let level = 1; level <= 60; level++) {
      const cfg = batch5.buildNumberMergeLevel(level, mode);
      assert.equal(cfg.size, cfg.world === 3 ? 5 : 4);
      assert(cfg.target >= 32 && cfg.target <= 2048);
      assert(cfg.moveLimit >= 28);
      assert(cfg.opening.length >= 2);
      const obs = new Set(cfg.obstacles.map(([r, c]) => `${r},${c}`));
      cfg.opening.forEach(([r, c]) => assert(!obs.has(`${r},${c}`)));
      assert.equal(cfg.opening[0][2], cfg.opening[1][2]);
      if (cfg.world === 2) assert(cfg.obstacles.length >= 1);
      if (cfg.world === 3) assert(cfg.obstacles.length >= 2);
    }
  }
});

test('unblock-puzzle configs all have verified legal solution paths reaching the exit gate', () => {
  for (const mode of MODES) {
    for (let level = 1; level <= 60; level++) {
      const cfg = batch5.buildUnblockPuzzleLevel(level, mode);
      const board = cfg.blocks.map((b) => ({ ...b }));
      const targetBefore = board.find((b) => b.target);
      assert(targetBefore && targetBefore.c + targetBefore.len < cfg.size, `lv ${level}/${mode} must not start solved`);
      assert(cfg.solution.length >= 1, `lv ${level}/${mode} must include a legal solution`);
      for (const step of cfg.solution) {
        const b = board.find((x) => x.id === step.id);
        assert(b && !b.fixed, `invalid block ${step.id}`);
        const nr = b.dir === 'v' ? b.r + step.delta : b.r;
        const nc = b.dir === 'h' ? b.c + step.delta : b.c;
        assert(batch5.ubCanSlide(board, b, nr, nc, cfg.size), `illegal slide at ${level}/${mode}: ${step.id} ${step.delta}`);
        b.r = nr; b.c = nc;
      }
      const targetAfter = board.find((b) => b.target);
      assert.equal(targetAfter.c + targetAfter.len, cfg.size, `solution must exit at ${level}/${mode}`);
      assert(cfg.moveLimit >= cfg.solution.length);
      if (cfg.world >= 2) assert(cfg.fixedCount >= 1);
    }
  }
});

test('word-search places 100 percent of target words accurately in all 240 grids', () => {
  for (const mode of MODES) {
    for (let level = 1; level <= 60; level++) {
      const cfg = batch5.buildWordSearchLevel(level, mode);
      assert(cfg.placedWords.length >= 4);
      const words = cfg.placedWords.map((w) => w.word);
      assert.equal(new Set(words).size, words.length, 'no duplicate target words');
      for (const entry of cfg.placedWords) {
        assert.equal(entry.coords.length, entry.word.length);
        const built = entry.coords.map(([r, c]) => cfg.grid[r][c]).join('');
        assert.equal(built, entry.word, `${level}/${mode} missing ${entry.word}`);
      }
      if (cfg.world === 3) assert(cfg.timeLimit > 0);
    }
  }
});

test('snake configs guarantee safe spawn lanes, valid rocks, and world mechanics', () => {
  for (const mode of MODES) {
    for (let level = 1; level <= 60; level++) {
      const cfg = batch5.buildSnakeLevel(level, mode);
      const rockKeys = new Set(cfg.obstacles.map((o) => `${o.x},${o.y}`));
      cfg.startSnake.forEach((s) => assert(!rockKeys.has(`${s.x},${s.y}`)));
      assert(!rockKeys.has('8,8') && !rockKeys.has('9,8') && !rockKeys.has('12,8'));
      assert(cfg.speedMs >= 80);
      assert.equal(cfg.wrapHorizontal, cfg.world >= 2);
      assert.equal(cfg.movingHazard, cfg.world === 3);
    }
  }
});

test('detektif-emosi has 60 completely unique non-diagnostic cases and 2-stage bosses', () => {
  assert.equal(batch5.DETEKTIF_CASES.length, 60);
  const titles = new Set();
  const stories = new Set();
  const reflections = new Set();
  for (let level = 1; level <= 60; level++) {
    const cfg = batch5.buildDetektifEmosiLevel(level, 'sedang');
    titles.add(cfg.title);
    stories.add(cfg.story);
    reflections.add(cfg.reflection);
    assert.equal(cfg.clues.length, 3);
    assert.equal(cfg.options.length, 3);
    assert(cfg.correctIndex >= 0 && cfg.correctIndex < 3);
    if (cfg.boss) assert(cfg.bossStage2 && cfg.bossStage2.options.length === 3);
    else assert.equal(cfg.bossStage2, null);
    assert(!/diagnosis klinis|mengidap depresi|gangguan jiwa/i.test(cfg.story + ' ' + cfg.reflection));
  }
  assert.equal(titles.size, 60);
  assert.equal(stories.size, 60);
  assert.equal(reflections.size, 60);
});

test('pattern-pulse, memory-trail, and star-route have valid sequences, connected paths, and solvable routes', () => {
  for (const mode of MODES) {
    for (let level = 1; level <= 60; level++) {
      const pp = batch5.buildPatternPulseLevel(level, mode);
      assert.deepEqual(pp.expected, pp.reverse ? pp.pattern.slice().reverse() : pp.pattern);
      assert(pp.displaySequence.filter((d) => !d.isDistractor).length === pp.pattern.length);

      const mt = batch5.buildMemoryTrailLevel(level, mode);
      assert.equal(new Set(mt.path).size, mt.path.length);
      for (let i = 1; i < mt.path.length; i++) {
        const a = mt.path[i - 1], b = mt.path[i];
        assert.equal(Math.abs((a % mt.size) - (b % mt.size)) + Math.abs(Math.floor(a / mt.size) - Math.floor(b / mt.size)), 1);
      }
      assert(mt.rocks.every((r) => !mt.path.includes(r)));
      assert(mt.decoys.every((d) => !mt.path.includes(d) && !mt.rocks.includes(d)));

      const sr = batch5.buildStarRouteLevel(level, mode);
      assert.equal(sr.solution[0], 0);
      assert.equal(sr.solution.at(-1), sr.goal);
      assert.equal(new Set(sr.solution).size, sr.solution.length);
      assert(sr.stars.every((s) => sr.solution.includes(s)));
      assert(sr.rocks.every((r) => !sr.solution.includes(r)));
      assert(sr.limit >= sr.solution.length - 1);
      if (sr.world === 3) {
        assert(sr.startEnergy + sr.chargers.length * sr.chargerBoost >= sr.solution.length - 1);
      }
    }
  }
});

test('quick-catch, balance-bridge, breath-orbit, and market-maker satisfy fairness, solvability, and calm invariants', () => {
  for (const mode of MODES) {
    for (let level = 1; level <= 60; level++) {
      const qc = batch5.buildQuickCatchLevel(level, mode);
      assert(qc.windowMs >= 580, 'reaction window must remain humanly fair');
      assert(qc.cellCount >= 9 && qc.goal >= 5);

      const bb = batch5.buildBalanceBridgeLevel(level, mode);
      assert(Array.isArray(bb.solution) && bb.solution.length === bb.spanCount);
      assert(bb.budget >= bb.minCost, `bridge ${level}/${mode} budget ${bb.budget} < minCost ${bb.minCost}`);
      const fragileSet = new Set(bb.fragileIndices);
      const costOf = { none: 0, wood: 2, bamboo: 3, steel: 4 };
      const selfOf = { none: 0, wood: 3, bamboo: 3, steel: 5 };
      const adjOf = { none: 0, wood: 1, bamboo: 2, steel: 2 };
      const totalCost = bb.solution.reduce((s, t) => s + costOf[t], 0);
      assert(totalCost <= bb.budget);
      for (let i = 0; i < bb.spanCount; i++) {
        let cap = selfOf[bb.solution[i]];
        if (i > 0) cap += adjOf[bb.solution[i - 1]];
        if (i < bb.spanCount - 1) cap += adjOf[bb.solution[i + 1]];
        if (fragileSet.has(i)) cap -= 1;
        assert(cap >= bb.loads[i], `bridge span ${i} fails at ${level}/${mode}`);
      }

      const bo = batch5.buildBreathOrbitLevel(level, mode);
      assert(bo.inhale >= 4 && bo.exhale >= 4 && bo.hold <= 2);
      assert(bo.sessionLength === bo.cycles * bo.cycleSeconds);

      const mm = batch5.buildMarketMakerLevel(level, mode);
      assert(mm.products.length === (mm.world === 1 ? 4 : mm.world === 2 ? 5 : 6));
      assert(mm.startingCash >= 38 && mm.targetProfit >= 12);
      assert(mm.timeLimit >= 95);
    }
  }
});
