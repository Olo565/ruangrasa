const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('public/js/minigames.js', 'utf8');

function extractEntries(mechanic) {
  const branch = source.indexOf(`mechanic==='${mechanic}'`);
  assert.notEqual(branch, -1, `missing ${mechanic} mechanic branch`);
  const declaration = source.indexOf('const entries = ', branch);
  assert.notEqual(declaration, -1, `missing ${mechanic} level content`);
  const start = source.indexOf('[', declaration);
  let depth = 0;
  let quote = null;
  let escaped = false;

  for (let index = start; index < source.length; index++) {
    const char = source[index];
    if (quote) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === "'" || char === '"' || char === '`') { quote = char; continue; }
    if (char === '[') depth++;
    if (char === ']' && --depth === 0) {
      return vm.runInNewContext(`(${source.slice(start, index + 1)})`);
    }
  }

  assert.fail(`unterminated ${mechanic} content array`);
}

for (const mechanic of ['word', 'code']) {
  test(`${mechanic} has sixty unique prompts for the expanded sixty levels`, () => {
    const entries = extractEntries(mechanic);
    const words = entries.map(([word]) => word);
    const clues = entries.map(([, clue]) => clue);

    assert.equal(entries.length, 60);
    assert.equal(new Set(words).size, 60);
    assert.equal(new Set(clues).size, 60);
    assert(words.every((word) => /^[A-Z]+$/.test(word)));
  });
}

function extractFunction(name) {
  const start = source.indexOf(`function ${name}(`);
  assert.notEqual(start, -1, `missing ${name}`);
  const bodyStart = source.indexOf('{', start);
  let depth = 0, quote = null, escaped = false;
  for (let index = bodyStart; index < source.length; index++) {
    const char = source[index];
    if (quote) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === "'" || char === '"' || char === '`') { quote = char; continue; }
    if (char === '{') depth++;
    if (char === '}' && --depth === 0) return vm.runInNewContext(`(${source.slice(start, index + 1)})`);
  }
  assert.fail(`unterminated ${name}`);
}

test('memory worlds have sixty playable deterministic configs and distinct boss previews', () => {
  const build = extractFunction('buildMemoryCardsLevel');
  const bosses = [];
  for (let level = 1; level <= 60; level++) {
    const current = build(level, 'sedang');
    assert.equal(current.world, Math.ceil(level / 20));
    assert.equal(current.worldLevel, ((level - 1) % 20) + 1);
    assert(current.pairs >= 3 && current.pairs <= 12);
    assert.equal(current.rule, level <= 9 ? 'classic' : level <= 20 ? 'relay' : level <= 29 ? 'classic' : level <= 40 ? 'tide' : 'constellation');
    assert.deepEqual(current, build(level, 'sedang'));
    if (current.boss) bosses.push(current);
  }
  assert.deepEqual(bosses.map(level => level.level), [20, 40, 60]);
  assert.deepEqual(bosses.map(level => level.previewMs), [2300, 2300, 2300]);
  assert(build(60, 'ahli').pairs > build(60, 'mudah').pairs);
  assert(build(20, 'ahli').previewMs < build(20, 'mudah').previewMs);
  assert.notEqual(build(10, 'sedang').rule, build(30, 'sedang').rule);
  assert.notEqual(build(30, 'sedang').rule, build(50, 'sedang').rule);
});

test('word forge validates every level, strengthens world bosses, and scales decoys by difficulty', () => {
  const build = extractFunction('buildWordForgeLevel');
  const entries = extractEntries('word');
  const bosses = [];
  for (let level = 1; level <= 60; level++) {
    const challenge = build(entries, level, 'sedang');
    assert(challenge && /^[A-Z]+$/.test(challenge.word));
    assert.equal(challenge.world, Math.ceil(level / 20));
    assert.equal(challenge.worldLevel, ((level - 1) % 20) + 1);
    assert.deepEqual(challenge, build(entries, level, 'sedang'));
    if (challenge.boss) bosses.push(challenge.level);
  }
  assert.deepEqual(bosses, [20, 40, 60]);
  assert(build(entries, 45, 'ahli').decoyCount > build(entries, 45, 'mudah').decoyCount);
  assert(build(entries, 60, 'ahli').attemptLimit < build(entries, 60, 'mudah').attemptLimit);
  assert.equal(build(entries, 61, 'mudah').level, 60);
});

test('cipher worlds use three deterministic substitution systems', () => {
  const build = extractFunction('buildCipherMapping');
  for (const world of [1, 2, 3]) {
    const first = build(44, world);
    assert.equal(first.length, 26);
    assert.equal(new Set(first).size, 26);
    assert.deepEqual(first, build(44, world));
  }
  assert.notDeepEqual(build(44, 1), build(44, 2));
  assert.notDeepEqual(build(44, 2), build(44, 3));
});

test('light weaver creates deterministic solvable routes and meaningful boss/difficulty variants across sixty levels', () => {
  const build = extractFunction('buildLightWeaverLevel');
  const signatures = new Set();
  for (const difficulty of ['mudah', 'sedang', 'sulit', 'ahli']) {
    for (let level = 1; level <= 60; level++) {
      const challenge = build(level, difficulty);
      assert.deepEqual(challenge, build(level, difficulty));
      assert.equal(challenge.world, Math.ceil(level / 20));
      assert.equal(challenge.worldLevel, ((level - 1) % 20) + 1);
      assert.equal(challenge.boss, [20, 40, 60].includes(level));
      assert(challenge.turns >= challenge.minTurns && challenge.turns <= 3);
      assert.equal(new Set(challenge.path).size, challenge.path.length);
      assert.equal(challenge.path[1], challenge.source + 1, 'the fixed source beam must enter the first route cell eastward');
      assert(challenge.mirrors.every(mirror => mirror.index !== challenge.source), 'the source cannot be a rotatable mirror');
      assert(challenge.path.length >= 5 && challenge.path.length <= 12);
      assert(challenge.path.every(cell => cell >= 0 && cell < 25));
      assert(challenge.obstacles.every(cell => !challenge.path.includes(cell) && !challenge.mirrors.some(mirror => mirror.index === cell)));
      const mirrorMap = new Map(challenge.mirrors.filter(mirror => mirror.solution).map(mirror => [mirror.index, mirror.solution]));
      let cell = challenge.source, direction = 'E', reached = false;
      for (let step = 0; step < 100; step++) {
        if (cell === challenge.target) { reached = true; break; }
        const mirror = mirrorMap.get(cell);
        if (mirror === '/') direction = direction === 'E' ? 'N' : direction === 'N' ? 'E' : direction === 'W' ? 'S' : 'W';
        else if (mirror === '\\') direction = direction === 'E' ? 'S' : direction === 'S' ? 'E' : direction === 'W' ? 'N' : 'W';
        const x = cell % 5 + (direction === 'E' ? 1 : direction === 'W' ? -1 : 0);
        const y = Math.floor(cell / 5) + (direction === 'S' ? 1 : direction === 'N' ? -1 : 0);
        if (x < 0 || x >= 5 || y < 0 || y >= 5) break;
        cell = y * 5 + x;
      }
      assert.equal(reached, true, `level ${level} / ${difficulty} must have a valid reflected solution`);
      if (difficulty === 'sedang') signatures.add(challenge.path.join(',') + '|' + challenge.mirrors.map(mirror => mirror.index + mirror.angle).join(',') + '|' + challenge.obstacles.join(','));
    }
  }
  assert(signatures.size >= 55, `expected broad level variety; got ${signatures.size}`);
  assert(build(20, 'ahli').turns >= 2 && build(40, 'ahli').turns >= 3 && build(60, 'ahli').turns >= 3);
  assert(build(45, 'ahli').mirrors.length > build(45, 'mudah').mirrors.length);
});

test('echo rhythm has sixty distinct valid patterns and difficulty changes timing, replay and miss rules', () => {
  const build = extractFunction('buildEchoRhythmLevel');
  const signatures = new Set();
  const bosses = [];
  for (let level = 1; level <= 60; level++) {
    const item = build(level, 'sedang');
    assert.deepEqual(item, build(level, 'sedang'));
    assert.equal(item.world, Math.ceil(level / 20));
    assert.equal(item.boss, [20, 40, 60].includes(level));
    assert(item.eventUnits.length >= 5 && item.eventUnits.length <= 10);
    assert(item.eventUnits.every((unit, index, all) => unit >= 1 && unit <= 15 && (index === 0 || unit > all[index - 1])));
    signatures.add(item.world + ':' + item.eventUnits.join(','));
    if (item.boss) bosses.push(item);
  }
  assert(signatures.size >= 50, `expected distinct patterns, got ${signatures.size}`);
  assert.deepEqual(bosses.map(item => item.level), [20, 40, 60]);
  assert(build(45, 'mudah').timingWindow > build(45, 'sedang').timingWindow);
  assert(build(45, 'sedang').timingWindow > build(45, 'sulit').timingWindow);
  assert(build(45, 'tantangan').timingWindow > build(45, 'ahli').timingWindow);
  assert(build(45, 'mudah').allowedMisses > build(45, 'ahli').allowedMisses);
  assert(build(45, 'mudah').replays > build(45, 'ahli').replays);
  assert.notDeepEqual(build(20, 'sedang').eventUnits, build(40, 'sedang').eventUnits);
});

test('story choices has sixty unique scenarios, three worlds, distinct bosses and difficulty-scaled decision chains', () => {
  const build = extractFunction('buildStoryChoiceLevel');
  const prompts = new Set();
  for (let level = 1; level <= 60; level++) {
    const item = build(level, 'sedang');
    assert.deepEqual(item, build(level, 'sedang'));
    assert.equal(item.world, Math.ceil(level / 20));
    assert.equal(item.worldLevel, ((level - 1) % 20) + 1);
    assert.equal(item.boss, [20, 40, 60].includes(level));
    prompts.add(item.opening);
  }
  assert.equal(prompts.size, 60);
  assert.deepEqual([build(41, 'mudah').decisions, build(41, 'sedang').decisions, build(41, 'sulit').decisions, build(41, 'ahli').decisions], [2, 3, 4, 5]);
  assert.equal(build(60, 'ahli').decisions, 6);
  assert.equal(build(61, 'mudah').level, 60);
});

test('Sudoku levels are seeded, valid, uniquely solvable by construction, and use three rule worlds', () => {
  const build = extractFunction('buildSudokuLevel');
  for (const difficulty of ['mudah', 'sedang', 'sulit', 'ahli']) {
    for (let level = 1; level <= 60; level++) {
      const puzzle = build(level, difficulty);
      assert.deepEqual(puzzle, build(level, difficulty));
      assert.equal(puzzle.world, Math.ceil(level / 20));
      assert.equal(puzzle.boss, [20, 40, 60].includes(level));
      assert(puzzle.blanks >= 25 && puzzle.blanks <= 55);
      assert(puzzle.mistakeLimit > 0);
      assert(puzzle.puzzle.flat().some(value => value === 0));
      for (let i = 0; i < 9; i++) {
        assert.equal(new Set(puzzle.solution[i]).size, 9);
        assert.equal(new Set(puzzle.solution.map(row => row[i])).size, 9);
      }
      if (puzzle.rule !== 'classic') assert.equal(new Set(puzzle.solution.map((row, i) => row[i])).size, 9);
      if (puzzle.rule === 'both-diagonals') assert.equal(new Set(puzzle.solution.map((row, i) => row[8 - i])).size, 9);
    }
  }
  assert(build(20, 'ahli').blanks > build(20, 'mudah').blanks);
  assert.equal(build(21, 'sedang').rule, 'main-diagonal');
  assert.equal(build(41, 'sedang').rule, 'both-diagonals');
});

test('Minesweeper has sixty deterministic safe-first boards and bounded world/difficulty mine layouts', () => {
  const build = extractFunction('buildMinesweeperLevel');
  const signatures = new Set();
  for (const difficulty of ['mudah', 'sedang', 'sulit', 'ahli']) {
    for (let level = 1; level <= 60; level++) {
      const item = build(level, difficulty), clone = build(level, difficulty);
      assert.deepEqual(item, clone);
      assert.equal(item.world, Math.ceil(level / 20));
      assert.equal(item.boss, [20, 40, 60].includes(level));
      assert.equal(item.requireFlags, item.boss);
      assert(item.mineCount > 0 && item.mineCount < item.size * item.size - 9);
      assert.equal(item.mines.flat().filter(Boolean).length, item.mineCount);
      const [safeRow, safeCol] = item.safeCell;
      for (let r = Math.max(0, safeRow - 1); r <= Math.min(item.size - 1, safeRow + 1); r++) {
        for (let c = Math.max(0, safeCol - 1); c <= Math.min(item.size - 1, safeCol + 1); c++) assert.equal(item.mines[r][c], false);
      }
      item.counts.forEach((row, r) => row.forEach((count, c) => {
        if (item.mines[r][c]) return;
        let actual = 0;
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < item.size && nc >= 0 && nc < item.size && item.mines[nr][nc]) actual++;
        }
        assert.equal(count, actual);
      }));
      signatures.add(item.world + ':' + item.mineCount + ':' + item.mines.flat().map(Boolean).map(Number).join(''));
    }
  }
  assert(signatures.size >= 200);
  assert(build(60, 'ahli').lives < build(60, 'mudah').lives);
});

test('Flow Connect levels contain disjoint valid solution paths across three topologies', () => {
  const build = extractFunction('buildFlowConnectLevel'), signatures = new Set();
  for (const difficulty of ['mudah', 'sedang', 'sulit', 'ahli']) {
    for (let level = 1; level <= 60; level++) {
      const item = build(level, difficulty);
      assert.deepEqual(item, build(level, difficulty));
      assert.equal(item.world, Math.ceil(level / 20));
      assert.equal(item.boss, [20, 40, 60].includes(level));
      assert.equal(item.solutionPaths.length, item.pairs.length);
      const occupied = new Set();
      item.solutionPaths.forEach((path, pair) => {
        assert(path.length >= 2);
        path.forEach((cell, index) => {
          assert(cell >= 0 && cell < item.size * item.size);
          assert(!occupied.has(cell)); occupied.add(cell);
          if (index) assert.equal(Math.abs(cell % item.size - path[index - 1] % item.size) + Math.abs(Math.floor(cell / item.size) - Math.floor(path[index - 1] / item.size)), 1);
        });
        assert.equal(item.pairs[pair][1].join(','), [Math.floor(path[0] / item.size), path[0] % item.size].join(','));
        assert.equal(item.pairs[pair][2].join(','), [Math.floor(path.at(-1) / item.size), path.at(-1) % item.size].join(','));
      });
      assert.equal(occupied.size, item.size * item.size);
      signatures.add(item.world + ':' + item.solutionPaths.map(path => path.join(',')).join('|'));
    }
  }
  assert(signatures.size >= 180);
  assert(build(60, 'ahli').fullCoverage);
});

test('Maze Garden levels are connected deterministic trees with reachable keys and exit', () => {
  const build = extractFunction('buildMazeGardenLevel'), signatures = new Set();
  for (const difficulty of ['mudah', 'sedang', 'sulit', 'ahli']) {
    for (let level = 1; level <= 60; level++) {
      const item = build(level, difficulty), passages = new Set(item.passages);
      assert.deepEqual(item, build(level, difficulty));
      assert.equal(item.world, Math.ceil(level / 20));
      assert.equal(item.boss, [20, 40, 60].includes(level));
      assert.equal(item.passages.length, item.size * item.size - 1);
      assert.equal(item.solution[0], 0);
      assert.equal(item.solution.at(-1), item.goal);
      assert.equal(new Set(item.keyCells).size, item.keyCount);
      assert(item.keyCells.every(key => item.solution.includes(key)));
      item.solution.slice(1).forEach((cell, index) => {
        const prior = item.solution[index], edge = prior < cell ? prior + ':' + cell : cell + ':' + prior;
        assert(passages.has(edge));
      });
      signatures.add(item.world + ':' + item.size + ':' + item.passages.join(','));
    }
  }
  assert(signatures.size >= 180);
  assert.equal(build(60, 'ahli').keyCount, 4);
});

test('Color Sort generated levels have conserved inventory and a verified legal solution path', () => {
  const build = extractFunction('buildColorSortLevel'), signatures = new Set();
  for (const difficulty of ['mudah', 'sedang', 'sulit', 'ahli']) {
    for (let level = 1; level <= 60; level++) {
      const item = build(level, difficulty), board = item.tubes.map(tube => tube.slice());
      assert.deepEqual(item, build(level, difficulty));
      assert.equal(item.world, Math.ceil(level / 20));
      assert.equal(item.boss, [20, 40, 60].includes(level));
      assert.equal(item.tubes.length, item.colorCount + 2);
      assert.equal(item.targetColors.length, item.colorCount);
      assert(item.scrambleMoves > 0 && item.mixedTubes > 0);
      const counts = new Map();
      item.tubes.flat().forEach(color => counts.set(color, (counts.get(color) || 0) + 1));
      assert.equal(counts.size, item.colorCount);
      assert([...counts.values()].every(count => count === 4));
      for (const [step, [from, to]] of item.solution.entries()) {
        assert(board[from]?.length && board[to]?.length < 4);
        const color = board[from].at(-1);
        assert(!board[to].length || board[to].at(-1) === color, `illegal move ${step} at ${level}/${difficulty}: ${from}->${to}`);
        while (board[from].length && board[from].at(-1) === color && board[to].length < 4) board[to].push(board[from].pop());
      }
      if (item.world === 3) {
        assert(item.targetColors.every((color, index) => board[index].length === 4 && board[index].every(value => value === color)), `unordered spectrum at ${level}/${difficulty}`);
        assert(board.slice(item.colorCount).every(tube => tube.length === 0));
      } else {
        assert(board.every(tube => tube.length === 0 || (tube.length === 4 && tube.every(color => color === tube[0]))), `unsolved sequence at ${level}/${difficulty}`);
      }
      assert(item.moveBudget >= item.solution.length);
      signatures.add(item.world + ':' + item.tubes.map(tube => tube.join(',')).join('|'));
    }
  }
  assert(signatures.size >= 180);
  assert(build(60, 'ahli').colorCount > build(60, 'mudah').colorCount);
  assert(build(60, 'ahli').moveBudget === build(60, 'ahli').solution.length);
});


test('campaign five-game generators provide deterministic worlds, boss rules and difficulty changes for all sixty levels', () => {
  const build = extractFunction('buildRuangRasaCampaignLevel');
  const slugs = ['tile-tactician', 'signal-sleuth', 'logic-lock', 'treasure-map', 'wildlife-rescue'];
  const modes = ['mudah', 'sedang', 'sulit', 'ahli'];
  for (const slug of slugs) {
    const signatures = new Set();
    for (let level = 1; level <= 60; level++) {
      const configs = modes.map((mode) => build(slug, level, mode));
      for (const config of configs) {
        assert.equal(config.level, level);
        assert.equal(config.world, Math.ceil(level / 20));
        assert.equal(config.worldLevel, ((level - 1) % 20) + 1);
        assert.equal(config.boss, level % 20 === 0);
        assert.deepEqual(config, build(slug, level, config.difficulty));
        assert(new Set(configs.map(JSON.stringify)).size > 1, slug + ' difficulty must change level mechanics');
        assert(config.worldName && config.rule);
        if (slug === 'tile-tactician') {
          assert.equal(new Set(config.target).size, 9);
          assert(config.target.includes(0) && config.scramble >= 1 && config.moveBudget >= config.scramble);
          assert.equal(config.initial.length, 9);
          const board = config.initial.slice();
          for (const tileIndex of config.solution) { const blank = board.indexOf(0); assert.equal(Math.abs(Math.floor(blank / 3) - Math.floor(tileIndex / 3)) + Math.abs(blank % 3 - tileIndex % 3), 1); [board[blank],board[tileIndex]]=[board[tileIndex],board[blank]]; }
          assert.deepEqual(board, config.target, slug + ' level ' + level + ' scramble must have a legal solution path');
          signatures.add(config.target.join(',') + ':' + config.scramble + ':' + config.difficulty);
        } else if (slug === 'signal-sleuth') {
          assert(config.signalCount >= 6 && config.scanBudget >= 2);
          assert(config.target >= 0 && config.target < config.signalCount);
          const channels = Array.from({ length: config.signalCount }, (_, index) => {
            const base = (level * 13 + index * 17 + 31 + config.rank * 11) % 31;
            return { index, frequency: 2 + (base % 5), direction: ['N', 'E', 'S', 'W'][(base + index) % 4], strength: 30 + (base * 7) % 65, drift: (base * 3 + index) % 4, phase: (base + index * 2) % 6 };
          });
          Object.assign(channels[config.target], { frequency: config.frequency, direction: config.direction, strength: config.minStrength + 5, drift: 0, phase: config.phase });
          channels.forEach(channel => {
            if (channel.index !== config.target && channel.frequency === config.frequency && channel.direction === config.direction && channel.strength >= config.minStrength && channel.drift === 0 && (config.world === 1 || channel.phase === config.phase)) {
              if (config.world === 1) channel.drift = 1;
              else channel.phase = (config.phase + 1) % 6;
            }
          });
          const matchingChannels = channels.filter(channel => channel.frequency === config.frequency && channel.direction === config.direction && channel.strength >= config.minStrength && channel.drift === 0 && (config.world === 1 || channel.phase === config.phase));
          assert.deepEqual(matchingChannels.map(channel => channel.index), [config.target], slug + ' level ' + level + ' must have one inferable signal');
          signatures.add([config.signalCount, config.scanBudget, config.frequency, config.direction, config.minStrength, config.phase].join(':'));
        } else if (slug === 'logic-lock') {
          assert.equal(config.code.length, config.digits);
          assert(/^\d+$/.test(config.code));
          if (config.world > 1) assert.equal(new Set(config.code).size, config.digits);
          assert(config.attempts >= 3);
          signatures.add(config.code + ':' + config.attempts);
        } else if (slug === 'treasure-map') {
          assert(config.size >= 5 && config.treasure >= 0 && config.treasure < config.size ** 2);
          assert.equal(new Set(config.clueCells).size, config.clueCells.length);
          assert(!config.clueCells.includes(config.treasure));
          assert(config.limit >= config.clueCells.length + 1, 'search budget must permit each clue and the treasure');
          signatures.add(config.size + ':' + config.treasure + ':' + config.clueCells.join(',') + ':' + config.limit);
        } else {
          const needed = 3 + config.quiet + Number(config.observe) + Number(config.restore);
          assert(config.budget >= needed);
          assert(config.animal && config.place && config.stress >= 2);
          signatures.add([config.animal, config.place, config.stress, config.quiet, config.observe, config.restore].join(':'));
        }
      }
    }
    if (slug === 'signal-sleuth') {
      assert.deepEqual(modes.map(mode => build(slug, 45, mode).scanBudget), [5, 4, 3, 2]);
      assert(build(slug, 45, 'ahli').signalCount > build(slug, 45, 'mudah').signalCount);
      for (let level = 1; level <= 60; level++) {
        const item = build(slug, level, 'mudah');
        assert(item.scanBudget <= (item.world === 1 ? 4 : 5), 'scan budget cannot exceed the available evidence types');
      }
    }
    assert(signatures.size >= 60, slug + ' should vary across the full campaign');
  }
});
