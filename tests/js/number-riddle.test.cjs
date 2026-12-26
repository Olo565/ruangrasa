const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('public/js/minigames.js', 'utf8');

function loadChallengeBuilder() {
  const start = source.indexOf('function buildNumberRiddleChallenge');
  assert.notEqual(start, -1);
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
    if (char === '}' && --depth === 0) {
      return vm.runInNewContext(`(${source.slice(start, index + 1)})`);
    }
  }

  assert.fail('unterminated number riddle builder');
}

test('number riddle has three worlds, eight regular families, and a distinct boss challenge per world', () => {
  const build = loadChallengeBuilder();
  const regularFamilies = new Set();
  const worlds = new Set();
  const bosses = [];
  for (let level = 1; level <= 60; level++) {
    const challenge = build(level, 'mudah');
    worlds.add(challenge.world);
    if (challenge.boss) bosses.push(challenge);
    else regularFamilies.add(challenge.type);
    assert.equal(challenge.sequence.length, 5);
    assert.equal(challenge.options.length, 4);
    assert.equal(new Set(challenge.options).size, 4);
    assert(challenge.options.includes(challenge.answer));
    assert(Number.isFinite(challenge.answer));
  }
  assert.equal(regularFamilies.size, 8);
  assert.deepEqual([...worlds], [1, 2, 3]);
  assert.deepEqual(bosses.map((challenge) => challenge.worldLevel), [20, 20, 20]);
  assert.deepEqual(bosses.map((challenge) => challenge.type), [8, 9, 10]);
  assert.deepEqual(bosses.map((challenge) => challenge.worldName), ['Kebun Pola', 'Observatorium Angka', 'Arsip Runtut']);
});

test('four difficulties expose progressively fewer observations and stay deterministic', () => {
  const build = loadChallengeBuilder();
  const cases = [['mudah', 5], ['sedang', 4], ['sulit', 3], ['ahli', 2]];

  for (let level = 1; level <= 60; level++) {
    for (const [difficulty, count] of cases) {
      const first = build(level, difficulty);
      const second = build(level, difficulty);
      assert.equal(first.sequence.length, count);
      assert.deepEqual(first, second);
      assert(first.options.includes(first.answer));
    }
  }
});

test('level 1 through 60 are deterministic, grouped in twenty-level worlds, and level bounds are safe', () => {
  const build = loadChallengeBuilder();
  for (let level = 1; level <= 60; level++) {
    const challenge = build(level, 'sedang');
    assert.equal(challenge.world, Math.ceil(level / 20));
    assert.equal(challenge.worldLevel, ((level - 1) % 20) + 1);
    assert.deepEqual(challenge, build(level, 'sedang'));
  }
  assert.equal(build(61, 'mudah').world, 3);
});
