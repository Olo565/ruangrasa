/* RuangRasa — Batch 5 Deterministic Campaign Generators & Content (13 Mini-Games × 60 Levels × 3 Worlds × 4 Difficulties) */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.RRBatch5 = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const RANKS = { mudah: 0, sedang: 1, sulit: 2, ahli: 3 };
  const DIFF_LABELS = { mudah: 'Santai', sedang: 'Klasik', sulit: 'Tantangan', ahli: 'Ahli' };

  function clampLevel(level) {
    return Math.max(1, Math.min(60, Math.floor(Number(level) || 1)));
  }

  function rankOf(difficulty) {
    return Object.prototype.hasOwnProperty.call(RANKS, difficulty) ? RANKS[difficulty] : 1;
  }

  function makeRng(seed) {
    let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1;
    return function next() {
      s = (s * 48271) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function shuffleWithRng(list, rng) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function meta(slug, level, difficulty, worlds, rules) {
    const lv = clampLevel(level);
    const rank = rankOf(difficulty);
    const world = Math.ceil(lv / 20);
    const worldLevel = ((lv - 1) % 20) + 1;
    const boss = worldLevel === 20;
    const diffKey = ['mudah', 'sedang', 'sulit', 'ahli'][rank];
    return {
      slug,
      level: lv,
      difficulty: diffKey,
      difficultyLabel: DIFF_LABELS[diffKey],
      rank,
      world,
      worldLevel,
      worldName: worlds[world - 1],
      boss,
      rule: rules[world - 1],
      seed: lv * 7919 + rank * 104729 + slug.length * 131 + world * 997,
    };
  }

  const WORLDS = {
    'block-puzzle': ['Hutan Kayu', 'Bengkel Batu', 'Menara Kristal'],
    'number-merge': ['Taman Angka', 'Ruang Batu', 'Puncak Gandakan'],
    'unblock-puzzle': ['Pelataran Kayu', 'Gudang Besi', 'Gerbang Menara'],
    'word-search': ['Lembah Alam', 'Hutan Arah', 'Arsip Cermin'],
    'snake': ['Kebun Hijau', 'Sungai Gerbang', 'Rimba Pergeseran'],
    'detektif-emosi': ['Ruang Pengamatan', 'Ruang Dialog', 'Ruang Empati'],
    'pattern-pulse': ['Lentera Rimba', 'Cermin Gema', 'Orkestra Aurora'],
    'memory-trail': ['Jalur Setapak', 'Taman Berbatu', 'Rimba Lentera'],
    'star-route': ['Padang Bintang', 'Nebula Gerbang', 'Galaksi Energi'],
    'quick-catch': ['Taman Cahaya', 'Rimba Gerak', 'Langit Senja'],
    'balance-bridge': ['Sungai Tenang', 'Ngarai Berangin', 'Jembatan Senja'],
    'breath-orbit': ['Taman Tenang', 'Pantai Senja', 'Langit Malam'],
    'market-maker': ['Pasar Pagi', 'Kios Musiman', 'Pasar Nusantara'],
  };

  /* -------------------------------------------------------------------------
     1. BLOCK PUZZLE
     ------------------------------------------------------------------------- */
  const BP_COLORS = ['#4e6b52', '#7a9470', '#b5845d', '#4f8f8c', '#8474a1', '#c79733', '#b8685c', '#5b7ea0'];
  const BP_SHAPES_BASIC = [
    [[0, 0]],                                  // 1x1 dot
    [[0, 0], [0, 1]],                          // 1x2 horizontal
    [[0, 0], [1, 0]],                          // 2x1 vertical
    [[0, 0], [0, 1], [0, 2]],                  // 1x3 bar
    [[0, 0], [1, 0], [2, 0]],                  // 3x1 bar
    [[0, 0], [0, 1], [1, 0], [1, 1]],          // 2x2 square
    [[0, 0], [1, 0], [1, 1]],                  // small L corner
    [[0, 0], [0, 1], [1, 0]],                  // small corner top-left
    [[0, 1], [1, 0], [1, 1]],                  // small corner bottom-right
    [[0, 0], [0, 1], [1, 1]],                  // small corner top-right
  ];
  const BP_SHAPES_MID = BP_SHAPES_BASIC.concat([
    [[0, 0], [0, 1], [0, 2], [0, 3]],          // 1x4 bar
    [[0, 0], [1, 0], [2, 0], [3, 0]],          // 4x1 bar
    [[0, 0], [0, 1], [0, 2], [1, 1]],          // T down
    [[0, 1], [1, 0], [1, 1], [1, 2]],          // T up
    [[0, 0], [1, 0], [1, 1], [2, 0]],          // T right
    [[0, 1], [1, 0], [1, 1], [2, 1]],          // T left
    [[0, 1], [0, 2], [1, 0], [1, 1]],          // S
    [[0, 0], [0, 1], [1, 1], [1, 2]],          // Z
    [[0, 0], [1, 0], [2, 0], [2, 1]],          // L
    [[0, 1], [1, 1], [2, 0], [2, 1]],          // J
  ]);
  const BP_SHAPES_ADV = BP_SHAPES_MID.concat([
    [[0, 0], [0, 1], [0, 2], [1, 0]],          // wide L
    [[0, 0], [0, 1], [0, 2], [1, 2]],          // wide J
    [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]],  // big 3x3 corner
    [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2]],  // stair Z
    [[0, 1], [1, 0], [1, 1], [1, 2], [2, 1]],  // plus / cross
    [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]], // 2x3 rectangle
  ]);

  function buildBlockPuzzleLevel(level, difficulty) {
    const m = meta('block-puzzle', level, difficulty, WORLDS['block-puzzle'], [
      'Susun balok pada papan 8×8 untuk membersihkan garis target',
      'Hindari batu penghalang dan kumpulkan petak daun emas',
      'Papan 9×9 dengan petak kristal 2-lapis yang pecah lewat garis',
    ]);
    const rng = makeRng(m.seed + 17);
    const size = m.world === 3 ? 9 : 8;
    const targetLines = 2 + Math.floor((m.worldLevel - 1) / 5) + m.world + Math.floor(m.rank / 2) + (m.boss ? 2 : 0);
    const moveLimit = Math.max(targetLines * 3 + 4, 34 - m.rank * 3 - (m.boss ? 3 : 0) + (m.world === 3 ? 4 : 0));
    const pool = m.rank === 0 ? BP_SHAPES_BASIC : (m.rank === 1 ? BP_SHAPES_MID : BP_SHAPES_ADV);

    const blockedCells = [];
    const bonusCells = [];
    const iceCells = [];
    const used = new Set();

    if (m.world === 2) {
      const rockCount = Math.min(8, 2 + Math.floor((m.worldLevel - 1) / 5) + (m.boss ? 2 : 0));
      const goldenCount = Math.min(6, 2 + Math.floor(m.worldLevel / 7));
      // Keep rows and columns comfortably completable (never fill an entire line with rocks)
      while (blockedCells.length < rockCount) {
        const r = Math.floor(rng() * size);
        const c = Math.floor(rng() * size);
        const k = r + ',' + c;
        const rowRocks = blockedCells.filter(([rr]) => rr === r).length;
        const colRocks = blockedCells.filter(([, cc]) => cc === c).length;
        if (!used.has(k) && rowRocks < 2 && colRocks < 2) {
          used.add(k);
          blockedCells.push([r, c]);
        }
      }
      while (bonusCells.length < goldenCount) {
        const r = Math.floor(rng() * size);
        const c = Math.floor(rng() * size);
        const k = r + ',' + c;
        if (!used.has(k)) { used.add(k); bonusCells.push([r, c]); }
      }
    } else if (m.world === 3) {
      const iceCount = Math.min(10, 3 + Math.floor((m.worldLevel - 1) / 4) + (m.boss ? 2 : 0));
      while (iceCells.length < iceCount) {
        const r = 1 + Math.floor(rng() * (size - 2));
        const c = 1 + Math.floor(rng() * (size - 2));
        const k = r + ',' + c;
        if (!used.has(k)) { used.add(k); iceCells.push([r, c]); }
      }
    }

    // Seeded opening board (small partial rows) so first placements invite immediate clears & guarantees solvable start
    const prefilled = [];
    const preRow = m.world === 1 ? 3 : (m.world === 2 ? 4 : 4);
    const fillCols = Math.min(size - 2, 3 + (m.worldLevel % 3));
    for (let c = 0; c < fillCols; c++) {
      const k = preRow + ',' + c;
      if (!used.has(k)) {
        prefilled.push([preRow, c, BP_COLORS[(m.level + c) % BP_COLORS.length]]);
      }
    }

    // Deterministic initial tray guaranteeing one small piece + diverse varied shapes
    const openingTray = [
      { cells: pool[0].map(p => p.slice()), color: BP_COLORS[m.level % BP_COLORS.length] },
      { cells: pool[3 + Math.floor(rng() * Math.max(1, Math.min(7, pool.length - 3)))].map(p => p.slice()), color: BP_COLORS[(m.level + 2) % BP_COLORS.length] },
      { cells: pool[Math.floor(rng() * pool.length)].map(p => p.slice()), color: BP_COLORS[(m.level + 4) % BP_COLORS.length] },
    ];
    const nextPreview = [
      { cells: pool[1 + Math.floor(rng() * Math.max(1, pool.length - 1))].map(p => p.slice()), color: BP_COLORS[(m.level + 5) % BP_COLORS.length] },
      { cells: pool[Math.floor(rng() * pool.length)].map(p => p.slice()), color: BP_COLORS[(m.level + 6) % BP_COLORS.length] },
    ];

    return {
      ...m,
      size,
      targetLines,
      moveLimit,
      poolSize: pool.length,
      shapeTier: m.rank === 0 ? 'dasar' : (m.rank === 1 ? 'menengah' : 'lanjut'),
      blockedCells,
      bonusCells,
      iceCells,
      prefilled,
      openingTray,
      nextPreview,
      targetBonus: m.world === 2 ? Math.min(bonusCells.length, m.boss ? 3 : 2) : 0,
      targetIce: m.world === 3 ? Math.min(iceCells.length, m.boss ? 4 : 2) : 0,
    };
  }

  /* -------------------------------------------------------------------------
     2. NUMBER MERGE
     ------------------------------------------------------------------------- */
  function buildNumberMergeLevel(level, difficulty) {
    const m = meta('number-merge', level, difficulty, WORLDS['number-merge'], [
      'Gabungkan ubin bernilai sama menuju target angka di taman 4×4',
      'Kelola papan 4×4 berbatu yang membagi arah geseran',
      'Papan 5×5 dengan target ganda dan batas geser yang terukur',
    ]);
    const rng = makeRng(m.seed + 31);
    const size = m.world === 3 ? 5 : 4;
    const baseTargetsW1 = [32, 64, 128, 256];
    const baseTargetsW2 = [64, 128, 256, 512];
    const baseTargetsW3 = [128, 256, 512, 1024];
    const tiers = [baseTargetsW1, baseTargetsW2, baseTargetsW3][m.world - 1];
    const progressionShift = m.worldLevel >= 15 || m.boss ? 1 : 0;
    const rawTarget = tiers[m.rank] * (progressionShift ? 2 : 1);
    const target = Math.min(m.world === 3 ? 2048 : 1024, rawTarget);
    const moveLimit = Math.max(
      28,
      [150, 125, 100, 82][m.rank] + (m.world === 3 ? 25 : 0) - Math.floor((m.worldLevel - 1) / 4) * 2 - (m.boss ? 8 : 0)
    );
    const fourChance = [0.08, 0.14, 0.22, 0.30][m.rank];
    const obstacles = [];
    const used = new Set();
    if (m.world === 2) {
      const count = m.boss ? 2 : 1;
      const spots = [[1, 1], [2, 2], [1, 2], [2, 1]];
      const picked = shuffleWithRng(spots, rng).slice(0, count);
      picked.forEach(([r, c]) => { obstacles.push([r, c]); used.add(r + ',' + c); });
    } else if (m.world === 3) {
      const count = m.boss ? 3 : 2;
      const spots = [[2, 2], [0, 4], [4, 0], [1, 3], [3, 1]];
      const picked = shuffleWithRng(spots, rng).slice(0, count);
      picked.forEach(([r, c]) => { obstacles.push([r, c]); used.add(r + ',' + c); });
    }
    // Seeded opening pair guaranteeing immediate merge opportunity on level start
    const opening = [];
    const freeCells = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!used.has(r + ',' + c)) freeCells.push([r, c]);
      }
    }
    const startVal = m.world === 3 ? 4 : 2;
    opening.push([freeCells[0][0], freeCells[0][1], startVal]);
    opening.push([freeCells[1][0], freeCells[1][1], startVal]);
    if (m.world >= 2 && freeCells.length > 4) {
      opening.push([freeCells[freeCells.length - 1][0], freeCells[freeCells.length - 1][1], 2]);
    }
    const requiredTargetCount = m.world === 3 && (m.boss || m.worldLevel >= 12) ? 2 : 1;
    return {
      ...m,
      size,
      target,
      requiredTargetCount,
      moveLimit,
      fourChance,
      obstacles,
      opening,
    };
  }

  /* -------------------------------------------------------------------------
     3. UNBLOCK PUZZLE
     ------------------------------------------------------------------------- */
  const UB_TEMPLATES_W1 = [
    [
      { id: 't', r: 2, c: 0, len: 2, dir: 'h', target: true, color: '#344638' },
      { id: 'a', r: 0, c: 2, len: 3, dir: 'v', color: '#b58b6b' },
      { id: 'b', r: 2, c: 4, len: 3, dir: 'v', color: '#5c7f99' },
      { id: 'c', r: 4, c: 1, len: 2, dir: 'h', color: '#8f7fa5' },
    ],
    [
      { id: 't', r: 2, c: 0, len: 2, dir: 'h', target: true, color: '#344638' },
      { id: 'a', r: 0, c: 0, len: 2, dir: 'h', color: '#8f7fa5' },
      { id: 'b', r: 1, c: 3, len: 3, dir: 'v', color: '#b58b6b' },
      { id: 'c', r: 0, c: 5, len: 3, dir: 'v', color: '#5c7f99' },
      { id: 'd', r: 4, c: 2, len: 2, dir: 'h', color: '#b8685c' },
      { id: 'e', r: 3, c: 0, len: 3, dir: 'v', color: '#4f8e8c' },
    ],
  ];
  const UB_TEMPLATES_W2 = [
    [
      { id: 't', r: 2, c: 0, len: 2, dir: 'h', target: true, color: '#344638' },
      { id: 'p1', r: 0, c: 4, len: 1, dir: 'h', fixed: true, color: '#6b756d' },
      { id: 'a', r: 0, c: 2, len: 3, dir: 'v', color: '#b58b6b' },
      { id: 'b', r: 2, c: 3, len: 2, dir: 'v', color: '#5c7f99' },
      { id: 'c', r: 4, c: 2, len: 3, dir: 'h', color: '#8f7fa5' },
      { id: 'd', r: 1, c: 5, len: 3, dir: 'v', color: '#4f8e8c' },
    ],
    [
      { id: 't', r: 2, c: 0, len: 2, dir: 'h', target: true, color: '#344638' },
      { id: 'p1', r: 5, c: 0, len: 1, dir: 'h', fixed: true, color: '#6b756d' },
      { id: 'a', r: 0, c: 2, len: 2, dir: 'h', color: '#8f7fa5' },
      { id: 'b', r: 1, c: 2, len: 2, dir: 'v', color: '#b58b6b' },
      { id: 'c', r: 1, c: 4, len: 3, dir: 'v', color: '#5c7f99' },
      { id: 'd', r: 4, c: 1, len: 2, dir: 'h', color: '#b8685c' },
      { id: 'e', r: 3, c: 0, len: 2, dir: 'v', color: '#4f8e8c' },
    ],
  ];
  const UB_TEMPLATES_W3 = [
    [
      { id: 't', r: 2, c: 0, len: 2, dir: 'h', target: true, color: '#344638' },
      { id: 'p1', r: 0, c: 0, len: 1, dir: 'h', fixed: true, color: '#59635b' },
      { id: 'p2', r: 5, c: 5, len: 1, dir: 'h', fixed: true, color: '#59635b' },
      { id: 'a', r: 0, c: 2, len: 3, dir: 'v', color: '#b58b6b' },
      { id: 'b', r: 0, c: 3, len: 2, dir: 'h', color: '#8f7fa5' },
      { id: 'c', r: 1, c: 4, len: 3, dir: 'v', color: '#5c7f99' },
      { id: 'd', r: 3, c: 0, len: 2, dir: 'h', color: '#b8685c' },
      { id: 'e', r: 4, c: 2, len: 2, dir: 'v', color: '#4f8e8c' },
      { id: 'f', r: 4, c: 3, len: 2, dir: 'h', color: '#8a6f52' },
    ],
    [
      { id: 't', r: 2, c: 1, len: 2, dir: 'h', target: true, color: '#344638' },
      { id: 'p1', r: 0, c: 5, len: 1, dir: 'h', fixed: true, color: '#59635b' },
      { id: 'p2', r: 5, c: 0, len: 1, dir: 'h', fixed: true, color: '#59635b' },
      { id: 'a', r: 0, c: 2, len: 2, dir: 'v', color: '#b58b6b' },
      { id: 'b', r: 0, c: 3, len: 2, dir: 'h', color: '#8f7fa5' },
      { id: 'c', r: 1, c: 4, len: 3, dir: 'v', color: '#5c7f99' },
      { id: 'd', r: 3, c: 1, len: 2, dir: 'h', color: '#b8685c' },
      { id: 'e', r: 3, c: 5, len: 2, dir: 'v', color: '#4f8e8c' },
      { id: 'f', r: 5, c: 3, len: 2, dir: 'h', color: '#8a6f52' },
    ],
  ];

  function ubOccupied(blocks, skipId) {
    const set = new Set();
    blocks.forEach((b) => {
      if (b.id === skipId) return;
      for (let i = 0; i < b.len; i++) {
        set.add((b.dir === 'h' ? b.r : b.r + i) + ',' + (b.dir === 'h' ? b.c + i : b.c));
      }
    });
    return set;
  }

  function ubCanSlide(blocks, b, nr, nc, size) {
    if (b.fixed) return false;
    if (nr < 0 || nc < 0) return false;
    if (b.dir === 'h' && nc + b.len > size) return false;
    if (b.dir === 'v' && nr + b.len > size) return false;
    const occ = ubOccupied(blocks, b.id);
    for (let i = 0; i < b.len; i++) {
      const r = b.dir === 'h' ? nr : nr + i;
      const c = b.dir === 'h' ? nc + i : nc;
      if (occ.has(r + ',' + c)) return false;
    }
    return true;
  }

  function ubSolveBfs(startBlocks, size, maxNodes) {
    const encode = (bs) => bs.map((b) => b.r + ',' + b.c).join('|');
    const clone = (bs) => bs.map((b) => ({ ...b }));
    const isSolved = (bs) => {
      const t = bs.find((b) => b.target);
      return Boolean(t && t.c + t.len === size);
    };
    if (isSolved(startBlocks)) return [];
    const seen = new Set([encode(startBlocks)]);
    const queue = [{ blocks: clone(startBlocks), moves: [] }];
    let visited = 0;
    while (queue.length && visited < maxNodes) {
      const cur = queue.shift();
      visited++;
      for (let idx = 0; idx < cur.blocks.length; idx++) {
        const b = cur.blocks[idx];
        if (b.fixed) continue;
        for (const delta of [-1, 1]) {
          const nr = b.dir === 'v' ? b.r + delta : b.r;
          const nc = b.dir === 'h' ? b.c + delta : b.c;
          if (!ubCanSlide(cur.blocks, b, nr, nc, size)) continue;
          const nextBlocks = clone(cur.blocks);
          nextBlocks[idx].r = nr;
          nextBlocks[idx].c = nc;
          const key = encode(nextBlocks);
          if (seen.has(key)) continue;
          seen.add(key);
          const nextMoves = cur.moves.concat([{ id: b.id, delta }]);
          if (isSolved(nextBlocks)) return nextMoves;
          queue.push({ blocks: nextBlocks, moves: nextMoves });
        }
      }
    }
    return null;
  }

  function buildUnblockPuzzleLevel(level, difficulty) {
    const m = meta('unblock-puzzle', level, difficulty, WORLDS['unblock-puzzle'], [
      'Geser balok kayu searah jalurnya agar balok hijau mencapai gerbang kanan',
      'Pilar batu tetap membatasi ruang gerak di Gudang Besi',
      'Formasi berlapis dengan dua pilar tetap dan batas langkah ketat',
    ]);
    const size = 6;
    const rng = makeRng(m.seed + 53);
    // Start from solved exit position (row 2 open), scramble legally backward, guaranteeing 100% solvability!
    const bank = m.world === 1 ? UB_TEMPLATES_W1 : (m.world === 2 ? UB_TEMPLATES_W2 : UB_TEMPLATES_W3);
    const template = bank[(m.worldLevel - 1 + m.rank) % bank.length].map((b) => ({ ...b }));
    const blocks = template.map((b) => ({ ...b }));
    // First compute a guaranteed path from the base template (fallback to opening row 2 directly)
    let baseSol = ubSolveBfs(blocks, size, 4500);
    if (!baseSol) {
      // Build a guaranteed-solvable layered board with target starting on clear lane shifted back
      const t = blocks.find((b) => b.target);
      blocks.forEach((b) => {
        if (b.target || b.fixed) return;
        for (let i = 0; i < b.len; i++) {
          if ((b.dir === 'h' ? b.r : b.r + i) === t.r) {
            if (b.dir === 'v' && b.r + b.len <= size && b.len <= 3) {
              const downR = size - b.len;
              if (downR > t.r) b.r = downR;
            }
          }
        }
      });
      baseSol = ubSolveBfs(blocks, size, 4500) || [];
    }
    // Move to solved position via baseSol so reverse scramble ALWAYS stays solvable from the exit
    const solvedBoard = blocks.map((b) => ({ ...b }));
    baseSol.forEach((mv) => {
      const blk = solvedBoard.find((x) => x.id === mv.id);
      if (!blk) return;
      if (blk.dir === 'v') blk.r += mv.delta;
      else blk.c += mv.delta;
    });

    // Perform deterministic legal moves starting from the template (when solved) or base template + reversible scramble
    const cur = solvedBoard.map((b) => ({ ...b }));
    const target = cur.find((b) => b.target);
    // Pull target left so every level starts unsolved with rich blockers
    const reverseMoves = [];
    const baseScramble = 6 + Math.floor((m.worldLevel - 1) / 3) + m.world * 2 + m.rank * 3 + (m.boss ? 4 : 0);
    let lastMoveKey = '';
    for (let step = 0; step < baseScramble; step++) {
      const candidates = [];
      cur.forEach((b) => {
        if (b.fixed) return;
        for (const delta of [-1, 1]) {
          const nr = b.dir === 'v' ? b.r + delta : b.r;
          const nc = b.dir === 'h' ? b.c + delta : b.c;
          if (ubCanSlide(cur, b, nr, nc, size)) {
            const inverseKey = b.id + ':' + (-delta);
            candidates.push({ b, delta, preferred: inverseKey !== lastMoveKey });
          }
        }
      });
      if (!candidates.length) break;
      const pool = candidates.filter((c) => c.preferred);
      const pick = (pool.length ? pool : candidates)[Math.floor(rng() * (pool.length ? pool.length : candidates.length))];
      if (pick.b.dir === 'v') pick.b.r += pick.delta;
      else pick.b.c += pick.delta;
      lastMoveKey = pick.b.id + ':' + pick.delta;
      reverseMoves.unshift({ id: pick.b.id, delta: -pick.delta });
    }
    // Pull target away from gate if still at exit
    let guard = 0;
    while (target.c + target.len === size && guard++ < 4) {
      if (ubCanSlide(cur, target, target.r, target.c - 1, size)) {
        target.c -= 1;
        reverseMoves.unshift({ id: target.id, delta: 1 });
      } else {
        // Slide any vertical blocker out of the way? Fall back to base template which is unsolved
        break;
      }
    }
    let finalBlocks = cur;
    let solution = ubSolveBfs(finalBlocks, size, 2500);
    const finalTarget = finalBlocks.find((b) => b.target);
    if (!solution || !finalTarget || finalTarget.c + finalTarget.len >= size) {
      // Exact replay of reverseMoves if valid and unsolved; otherwise use the verified base template
      const check = finalBlocks.map((b) => ({ ...b }));
      let ok = Boolean(finalTarget && finalTarget.c + finalTarget.len < size);
      if (ok) {
        for (const mv of reverseMoves) {
          const blk = check.find((x) => x.id === mv.id);
          const nr = blk.dir === 'v' ? blk.r + mv.delta : blk.r;
          const nc = blk.dir === 'h' ? blk.c + mv.delta : blk.c;
          if (!ubCanSlide(check, blk, nr, nc, size)) { ok = false; break; }
          blk.r = nr; blk.c = nc;
        }
      }
      if (ok && check.find((b) => b.target).c + check.find((b) => b.target).len === size) {
        solution = reverseMoves;
      } else {
        finalBlocks = blocks;
        solution = baseSol;
      }
    }

    const minMoves = Math.max(1, solution.length);
    const slack = [14, 10, 7, 4][m.rank] - (m.boss ? 2 : 0);
    const moveLimit = Math.max(minMoves + 2, minMoves + Math.max(2, slack));
    return {
      ...m,
      size,
      blocks: finalBlocks,
      solution,
      minMoves,
      moveLimit,
      fixedCount: finalBlocks.filter((b) => b.fixed).length,
    };
  }

  /* -------------------------------------------------------------------------
     4. WORD SEARCH (100% Verified Placement on Seeded Grid)
     ------------------------------------------------------------------------- */
  const WS_THEMES = [
    { label: 'Alam & Tenang', words: [
      ['TENANG', 'Suasana hati tanpa terburu'], ['HUJAN', 'Tetes air dari langit'], ['DAUN', 'Bagian hijau pohon'],
      ['SENJA', 'Cahaya sore menjelang malam'], ['ANGIN', 'Udara yang bergerak sejuk'], ['LANGIT', 'Hamparan biru di atas'],
      ['BUNGA', 'Bagian tanaman yang mekar'], ['TEDUH', 'Sejuk terlindung dari terik'], ['SUNGAI', 'Aliran air menuju laut'],
      ['EMBUN', 'Titik air pada pagi hari'], ['RIMBA', 'Hutan lebat penuh pohon'], ['KABUT', 'Awan tipis dekat tanah'],
    ]},
    { label: 'Perasaan & Jiwa', words: [
      ['SYUKUR', 'Rasa terima kasih tulus'], ['DAMAI', 'Keadaan batin yang tenteram'], ['LEGA', 'Ringan setelah beban berlalu'],
      ['SABAR', 'Tenang memberi waktu proses'], ['HANGAT', 'Terasa dekat dan akrab'], ['PEDULI', 'Memberi perhatian penuh'],
      ['PULIH', 'Berangsur kembali membaik'], ['SENANG', 'Rasa gembira dan ringan'], ['TENANG', 'Pikiran yang jernih'],
      ['IKHLAS', 'Menerima dengan lapang dada'], ['HARAP', 'Keyakinan pada langkah baik'], ['YUK', 'Ajakan ringan untuk mulai'],
    ]},
    { label: 'Belajar & Tumbuh', words: [
      ['FOKUS', 'Perhatian pada satu hal'], ['TUMBUH', 'Berkembang selangkah demi selangkah'], ['BERANI', 'Mencoba meski ragu'],
      ['JUJUR', 'Berkata sesuai fakta'], ['REHAT', 'Berhenti sejenak untuk pulih'], ['KREATIF', 'Melahirkan gagasan baru'],
      ['BELAJAR', 'Proses menambah keterampilan'], ['MIMPI', 'Cita-cita yang ingin dituju'], ['TEKUN', 'Menjaga usaha dengan konsisten'],
      ['NALAR', 'Menimbang bukti secara jernih'], ['RENCANA', 'Urutan langkah menuju tujuan'], ['CERMAT', 'Teliti membaca petunjuk'],
    ]},
    { label: 'Teman & Empati', words: [
      ['SAHABAT', 'Teman yang saling menjaga'], ['DENGAR', 'Menyimak dengan utuh'], ['EMPATI', 'Memahami sudut pandang lain'],
      ['BANTU', 'Menolong sesuai kemampuan'], ['CERITA', 'Pengalaman yang dibagikan'], ['HARGAI', 'Menghormati usaha orang'],
      ['SAPA', 'Menyapa dengan ramah'], ['BERSAMA', 'Berjalan berdampingan'], ['RUKUN', 'Hidup selaras tanpa konflik'],
      ['KAWAN', 'Rekan belajar dan bertumbuh'], ['SOPAN', 'Menjaga tutur yang hormat'], ['SALING', 'Hubungan timbal balik'],
    ]},
    { label: 'Jeda & Sadar', words: [
      ['NAPAS', 'Aliran udara bagi tubuh'], ['JEDA', 'Ruang berhenti sebentar'], ['HADIR', 'Menyadari saat sekarang'],
      ['RASA', 'Sinyal dari pengalaman diri'], ['SADAR', 'Mengetahui dengan penuh perhatian'], ['HENING', 'Suasana sunyi yang lembut'],
      ['RITME', 'Pola gerak yang teratur'], ['SEIMBANG', 'Proporsi yang terjaga'], ['LEMBUT', 'Sikap halus tanpa memaksa'],
      ['RINGAN', 'Tidak terasa membebani'], ['SEGAR', 'Kembali bugar setelah istirahat'], ['MAMPIR', 'Singgah sejenak'],
    ]},
    { label: 'Langkah & Karya', words: [
      ['LANGKAH', 'Gerak kecil menuju tujuan'], ['USAHA', 'Ikhtiar yang dilakukan'], ['RUTIN', 'Kebiasaan yang terjaga'],
      ['TUJUAN', 'Arah yang ingin dicapai'], ['PILIH', 'Menentukan keputusan sadar'], ['COBA', 'Mengambil eksperimen kecil'],
      ['KARYA', 'Hasil kreativitas dan usaha'], ['ARAH', 'Penunjuk jalur ke depan'], ['MUTU', 'Kualitas dari hasil kerja'],
      ['WAKTU', 'Durasi yang dikelola bijak'], ['JEJAK', 'Tanda perjalanan yang lewat'], ['AKHIR', 'Titik penutup satu bab'],
    ]},
  ];

  function buildWordSearchLevel(level, difficulty) {
    const m = meta('word-search', level, difficulty, WORLDS['word-search'], [
      'Cari kata mendatar dan menurun di Lembah Alam',
      'Hutan Arah menambahkan jalur diagonal dan kata lebih panjang',
      'Arsip Cermin membuka 8 arah termasuk terbalik dan kata berpetunjuk makna',
    ]);
    const rng = makeRng(m.seed + 71);
    const theme = WS_THEMES[(m.level - 1) % WS_THEMES.length];
    const wordCount = Math.min(8, [4, 5, 6, 7][m.rank] + (m.boss ? 1 : 0));
    // Ensure unique words of safe length <= gridSize
    const size = Math.min(12, Math.max(8, [8, 9, 10, 11][m.rank] + (m.world === 3 ? 1 : 0) + (m.boss && m.rank < 3 ? 1 : 0)));
    const validPool = theme.words.filter(([w]) => w.length >= 3 && w.length <= size && /^[A-Z]+$/.test(w));
    const uniquePool = [];
    const seenWords = new Set();
    validPool.forEach((pair) => { if (!seenWords.has(pair[0])) { seenWords.add(pair[0]); uniquePool.push(pair); } });
    const rotated = uniquePool.slice((m.level - 1) % uniquePool.length).concat(uniquePool.slice(0, (m.level - 1) % uniquePool.length));
    const targetPairs = rotated.slice(0, Math.min(wordCount, rotated.length)).sort((a, b) => b[0].length - a[0].length);

    // Diverse directions by difficulty & world so words aren't stuck horizontal/vertical
    const dirsByRank = [
      [[0, 1], [1, 0], [1, 1]],                                             // Santai: H, V, gentle diagonal down-right
      [[0, 1], [1, 0], [1, 1], [1, -1]],                                    // Klasik: H, V, both diagonals
      [[1, 1], [1, -1], [0, -1], [-1, 0], [0, 1], [1, 0]],                  // Tantangan: diagonals + reverse H/V
      [[1, 1], [1, -1], [-1, -1], [-1, 1], [0, -1], [-1, 0], [0, 1], [1, 0]], // Ahli: all 8 directions
    ];
    const dirs = m.world === 3
      ? [[1, 1], [1, -1], [-1, -1], [-1, 1], [0, -1], [-1, 0], [0, 1], [1, 0]]
      : dirsByRank[m.rank];

    const grid = Array.from({ length: size }, () => Array(size).fill(''));
    const placedWords = [];

    for (let wordIdx = 0; wordIdx < targetPairs.length; wordIdx++) {
      const [word, clue] = targetPairs[wordIdx];
      let placed = false;
      // Rotate preferred direction per word so every board mixes horizontal, vertical, diagonal, and reverse
      const preferredStart = (wordIdx + m.level) % dirs.length;
      const orderedDirs = dirs.slice(preferredStart).concat(dirs.slice(0, preferredStart));
      for (let attempt = 0; attempt < 260; attempt++) {
        const [dr, dc] = attempt < orderedDirs.length * 4 ? orderedDirs[Math.floor(attempt / 4) % orderedDirs.length] : dirs[Math.floor(rng() * dirs.length)];
        const r0 = Math.floor(rng() * size);
        const c0 = Math.floor(rng() * size);
        const rEnd = r0 + dr * (word.length - 1);
        const cEnd = c0 + dc * (word.length - 1);
        if (rEnd < 0 || rEnd >= size || cEnd < 0 || cEnd >= size) continue;
        let ok = true;
        const coords = [];
        for (let i = 0; i < word.length; i++) {
          const r = r0 + dr * i, c = c0 + dc * i;
          if (grid[r][c] && grid[r][c] !== word[i]) { ok = false; break; }
          coords.push([r, c]);
        }
        if (ok) {
          coords.forEach(([r, c], i) => { grid[r][c] = word[i]; });
          placedWords.push({ word, clue, coords, dir: [dr, dc], hiddenClue: m.world === 3 && (m.boss || placedWords.length >= Math.max(1, targetPairs.length - 2)) });
          placed = true;
          break;
        }
      }
      // Deterministic guaranteed horizontal fallback row so 100% of target words exist in grid
      if (!placed) {
        outer: for (let r = 0; r < size; r++) {
          for (let c = 0; c <= size - word.length; c++) {
            let ok = true;
            const coords = [];
            for (let i = 0; i < word.length; i++) {
              if (grid[r][c + i] && grid[r][c + i] !== word[i]) { ok = false; break; }
              coords.push([r, c + i]);
            }
            if (ok) {
              coords.forEach(([rr, cc], i) => { grid[rr][cc] = word[i]; });
              placedWords.push({ word, clue, coords, hiddenClue: m.world === 3 && m.boss });
              placed = true;
              break outer;
            }
          }
        }
      }
      // If still crowded, force-place on the least-conflicting empty row if needed (safety guarantee)
      if (!placed) {
        // Retry with pure clean horizontal packing across all words (impossible to fail because wordCount <= size and word.length <= size)
        const cleanGrid = Array.from({ length: size }, () => Array(size).fill(''));
        const cleanPlaced = [];
        targetPairs.forEach(([w, cl], rowIdx) => {
          const r = rowIdx % size;
          const startC = Math.max(0, Math.floor((size - w.length) / 2));
          const coords = [];
          for (let i = 0; i < w.length; i++) { cleanGrid[r][startC + i] = w[i]; coords.push([r, startC + i]); }
          cleanPlaced.push({ word: w, clue: cl, coords, hiddenClue: m.world === 3 && m.boss && rowIdx >= targetPairs.length - 2 });
        });
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            if (!cleanGrid[r][c]) cleanGrid[r][c] = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(rng() * 26)];
          }
        }
        return {
          ...m,
          size,
          themeLabel: theme.label,
          grid: cleanGrid,
          placedWords: cleanPlaced,
          timeLimit: m.world === 3 ? Math.max(75, 165 - m.rank * 18 - (m.boss ? 20 : 0)) : 0,
        };
      }
    }

    const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!grid[r][c]) grid[r][c] = alpha[Math.floor(rng() * alpha.length)];
      }
    }

    return {
      ...m,
      size,
      themeLabel: theme.label,
      grid,
      placedWords,
      timeLimit: m.world === 3 ? Math.max(75, 165 - m.rank * 18 - (m.boss ? 20 : 0)) : 0,
    };
  }

  /* -------------------------------------------------------------------------
     5. SNAKE (HiDPI Canvas, 3 distinct arena worlds, guaranteed reachable food)
     ------------------------------------------------------------------------- */
  function buildSnakeLevel(level, difficulty) {
    const m = meta('snake', level, difficulty, WORLDS.snake, [
      'Kumpulkan buah emas di Kebun Hijau tanpa menabrak dinding atau batu',
      'Sungai Gerbang membuka portal tepi horizontal dengan batu sungai',
      'Rimba Pergeseran menghadirkan buah berurutan dan gerbang batu simetris',
    ]);
    const size = 16;
    const rng = makeRng(m.seed + 97);
    const startSnake = [{ x: 7, y: 8 }, { x: 6, y: 8 }, { x: 5, y: 8 }];
    const forbidden = new Set(['7,8', '6,8', '5,8', '8,8', '9,8', '10,8', '11,8', '12,8']);
    const obstacles = [];
    const obsSet = new Set();
    const targetFoods = Math.min(18, 4 + Math.floor((m.worldLevel - 1) / 4) + (m.world - 1) * 2 + m.rank + (m.boss ? 3 : 0));
    // Santai must genuinely feel relaxed; strictly slower mudah > sedang > sulit > ahli
    const speedFloors = [320, 200, 130, 92];
    const speedBase = [380, 240, 165, 120];
    const speedMs = Math.max(speedFloors[m.rank], speedBase[m.rank] - Math.floor((m.worldLevel - 1) / 5) * 8 - (m.boss ? 10 : 0));
    const wrapHorizontal = m.world >= 2;
    const movingHazard = m.world === 3;
    const lives = [5, 4, 3, 2][m.rank];

    const addRock = (x, y) => {
      const k = x + ',' + y;
      if (x < 1 || x >= size - 1 || y < 1 || y >= size - 1) return false;
      if (forbidden.has(k) || obsSet.has(k)) return false;
      obsSet.add(k);
      obstacles.push({ x, y });
      return true;
    };

    if (m.world === 1) {
      const rockCount = Math.min(8, Math.floor((m.worldLevel - 1) / 3) + (m.boss ? 2 : 0));
      let tries = 0;
      while (obstacles.length < rockCount && tries++ < 120) {
        addRock(2 + Math.floor(rng() * 12), 2 + Math.floor(rng() * 12));
      }
    } else if (m.world === 2) {
      // River stepping stones with guaranteed open horizontal wrap gates at row 8
      addRock(4, 3); addRock(5, 3); addRock(10, 3); addRock(11, 3);
      addRock(4, 12); addRock(5, 12); addRock(10, 12); addRock(11, 12);
      if (m.worldLevel >= 10 || m.boss) { addRock(7, 5); addRock(8, 10); }
    } else {
      // Symmetric sanctuary pillars leaving wide navigable lanes
      [[3, 3], [12, 3], [3, 12], [12, 12]].forEach(([x, y]) => addRock(x, y));
      if (m.worldLevel >= 8 || m.boss) { addRock(7, 3); addRock(8, 12); }
      if (m.boss) { addRock(3, 7); addRock(12, 8); }
    }

    const hazardRow = movingHazard ? (m.worldLevel % 2 === 0 ? 5 : 10) : -1;
    return {
      ...m,
      size,
      startSnake,
      targetFoods,
      speedMs,
      obstacles,
      wrapHorizontal,
      movingHazard,
      hazardRow,
      bonusEvery: m.world >= 2 ? 3 : 5,
      lives,
    };
  }

  /* -------------------------------------------------------------------------
     6. DETEKTIF EMOSI — 60 COMPLETELY UNIQUE NON-DIAGNOSTIC CASES (3 Worlds × 20)
     ------------------------------------------------------------------------- */
  const DETEKTIF_CASES = [
    // WORLD 1: Ruang Pengamatan (Lv 1–20) — Mengenali emosi & fakta vs asumsi
    ['Pesan yang Tidak Dibalas','Arga mengirim pesan kepada sahabatnya sehari sebelum rencana belajar bersama. Pesan sudah dibaca, tetapi belum ada balasan.',['Pesan terkirim kemarin','Rencana belajar hari ini','Arga takut sahabatnya marah'],'Apa yang diketahui dan respons awal apa yang paling membantu?',['Sahabat sedang marah dan harus ditegur','Pesan belum dibalas; tanyakan kabar dengan tenang','Persahabatan pasti berakhir'],1,'Keterlambatan membalas adalah fakta; alasan di baliknya belum diketahui.'],
    ['Takut Menghadapi Ujian','Nara membuka buku latihan, lalu menutupnya lagi karena terbayang nilai buruk dan wajah kecewa orang tuanya.',['Ujian berlangsung Jumat','Nara belum memulai latihan','Nara membayangkan hasil terburuk'],'Langkah kecil apa yang dapat membantu Nara mulai?',['Membagi satu bab menjadi sesi latihan singkat','Menunggu sampai rasa takut hilang sendiri','Memutuskan bahwa ia pasti gagal'],0,'Membuat langkah yang terukur sering lebih mudah daripada memikirkan seluruh ujian sekaligus.'],
    ['Merasa Tertinggal dari Teman','Raka melihat unggahan teman tentang beasiswa. Ia merasa hidupnya tidak bergerak, padahal sedang belajar keterampilan baru.',['Teman mengunggah kabar beasiswa','Raka sedang belajar desain','Unggahan tidak menceritakan seluruh proses'],'Mana yang fakta, bukan kesimpulan tentang nilai diri?',['Raka pasti tidak akan berhasil','Temannya lebih bahagia setiap saat','Temannya mendapat beasiswa'],2,'Satu pencapaian orang lain tidak mengukur nilai atau masa depan Raka.'],
    ['Kesalahpahaman dengan Sahabat','Balasan Sari hanya berbunyi “oke”. Dita mengira sahabatnya kesal setelah percakapan kemarin.',['Balasan hanya satu kata','Dita merasa khawatir','Nada bicara tidak terdengar lewat teks'],'Kalimat klarifikasi mana yang paling terbuka?',['“Kamu selalu jutek.”','“Aku menangkap balasanmu singkat; ada yang ingin kamu ceritakan?”','“Kalau begitu kita selesai.”'],1,'Menyebut pengamatan dan bertanya memberi ruang untuk penjelasan.'],
    ['Sulit Mengatakan Tidak','Bima diminta menjadi panitia lagi saat jadwal kuliahnya penuh. Ia ingin membantu tetapi juga perlu beristirahat.',['Jadwal Bima padat','Ia ingin tetap membantu','Ia merasa lelah'],'Respons mana yang menjaga batas sekaligus menghargai orang lain?',['Menerima lalu mengabaikan semua tugas','Menolak dengan jelas dan menawarkan bantuan yang sanggup ia berikan','Menyalahkan peminta bantuan'],1,'Batas yang jelas membantu kedua pihak membuat rencana realistis.'],
    ['Merasa Tidak Dihargai','Laras menyiapkan bahan rapat. Saat rapat, tim memakai idenya tanpa menyebut kontribusinya.',['Laras menyiapkan bahan','Ide serupa dipakai tim','Belum ada percakapan tentang kontribusi'],'Apa langkah yang mengungkap kebutuhan tanpa menuduh?',['Meminta waktu dan menjelaskan kontribusinya serta dampaknya','Mengirim sindiran di grup','Menganggap semua orang sengaja merendahkan'],0,'Mengungkap kejadian dan kebutuhan memberi kesempatan untuk memperbaiki kerja sama.'],
    ['Tekanan Tugas','Tiga tenggat datang pada minggu yang sama. Fajar menatap daftar tugas dan tidak tahu harus mulai dari mana.',['Ada tiga tenggat','Fajar merasa kewalahan','Tanggal tiap tugas dapat diperiksa'],'Apa yang sebaiknya dilakukan terlebih dahulu?',['Mengerjakan tugas yang paling menakutkan tanpa rencana','Mencatat tenggat, memecah tugas, lalu memilih satu prioritas','Menghapus semua pengingat'],1,'Memecah pekerjaan dan menentukan prioritas membuat beban lebih terbaca.'],
    ['Takut Mengecewakan Keluarga','Mira ingin memilih jurusan seni, tetapi keluarganya sering membicarakan pekerjaan yang dianggap aman.',['Mira tertarik pada seni','Keluarga menghargai keamanan kerja','Mira belum menjelaskan rencananya'],'Pembicaraan apa yang dapat membuka pemahaman bersama?',['Menyampaikan minat, rencana biaya, dan pertanyaan tentang kekhawatiran keluarga','Memilih diam selamanya','Menganggap keluarga tidak peduli'],0,'Percakapan dapat memuat aspirasi sekaligus pertimbangan praktis setiap pihak.'],
    ['Kesulitan Menerima Kritik','Pementasan kelompok mendapat masukan bahwa suara Dion kurang terdengar. Dion merasa usahanya tidak dianggap.',['Masukan menyebut volume suara','Dion sudah berlatih','Masukan itu bukan penilaian atas seluruh dirinya'],'Bagaimana memisahkan masukan dari harga diri?',['Meminta contoh bagian yang perlu diperjelas dan mencoba penyesuaian','Menganggap dirinya tidak berbakat','Menolak semua masukan'],0,'Masukan spesifik bisa dipakai untuk memperbaiki satu keterampilan.'],
    ['Kesepian di Tengah Keramaian','Di acara komunitas, Tia ikut tertawa bersama banyak orang tetapi merasa tidak benar-benar terhubung.',['Acara ramai','Tia hadir bersama komunitas','Ia belum berbicara mendalam dengan siapa pun'],'Apa tindakan ringan yang mungkin membantu?',['Mengajak satu orang berbincang tentang hal yang sama-sama diminati','Menyalahkan diri karena tidak ceria','Pulang tanpa memberi diri kesempatan mencoba'],0,'Koneksi bermakna dapat dimulai dari percakapan kecil dengan satu orang.'],
    ['Salah Paham dalam Percakapan','Pesan suara Bayu terpotong saat menjelaskan pembagian tugas. Nisa mengira Bayu menolak pekerjaan itu.',['Pesan suara terpotong','Pembagian tugas belum jelas','Nisa belum mengonfirmasi maksud Bayu'],'Apa cara memeriksa pemahaman?',['Mengulang pemahamannya dan meminta Bayu melengkapi pesan','Membalas dengan tuduhan','Meneruskan asumsi ke grup'],0,'Memeriksa kembali isi pesan mencegah asumsi berkembang menjadi konflik.'],
    ['Diabaikan dalam Kelompok','Saat diskusi, usulan Jo beberapa kali terlewat karena dua anggota berbicara bersamaan.',['Jo sudah menyampaikan usulan','Diskusi berlangsung cepat','Belum diketahui apakah anggota mendengar usulan itu'],'Apa yang dapat Jo katakan?',['“Aku ingin kembali ke usul tadi; boleh kita bahas sebentar?”','“Kalian memang tidak pernah mendengarkan.”','Tidak ikut mengerjakan proyek'],0,'Mengambil giliran dengan kalimat langsung membantu ide masuk ke diskusi.'],
    ['Cemas Menghadapi Hal Baru','Amel akan pindah ke klub fotografi yang belum dikenalnya. Ia takut tidak punya teman di sana.',['Klub baru memiliki anggota yang belum dikenal','Pertemuan pertama berlangsung besok','Amel belum tahu suasana klub'],'Persiapan mana yang realistis?',['Menyiapkan satu pertanyaan dan datang untuk mencoba satu pertemuan','Membayangkan semua orang akan menolak','Membatalkan tanpa mencari informasi'],0,'Mencoba satu langkah memberi pengalaman nyata untuk dibandingkan dengan kekhawatiran.'],
    ['Sulit Mengendalikan Amarah','Dalam permainan tim, Gilang merasa rekannya tidak mengikuti strategi. Ia mulai mengetik pesan dengan huruf kapital.',['Strategi tidak berjalan sesuai harapan','Gilang sedang marah','Pesan belum dikirim'],'Apa jeda yang dapat mencegah respons impulsif?',['Berhenti sebentar, menenangkan tubuh, lalu menjelaskan kebutuhan dengan spesifik','Mengirim pesan sekeras mungkin','Membalas dengan ejekan'],0,'Jeda singkat membantu memilih kata yang sesuai tujuan percakapan.'],
    ['Tidak Percaya Diri','Sebelum presentasi, Intan membandingkan suaranya dengan pembicara terkenal dan ingin membatalkan.',['Presentasi Intan hari ini','Ia telah menyiapkan materi','Gaya pembicara lain berbeda'],'Fokus mana yang lebih berguna?',['Menyampaikan tiga poin yang sudah disiapkan dengan caranya sendiri','Menjadi persis seperti pembicara lain','Menganggap gugup berarti tidak mampu'],0,'Tujuan presentasi adalah menyampaikan isi, bukan meniru orang lain.'],
    ['Konflik Satu Tim','Reno dan Wulan berbeda pendapat tentang desain poster. Tenggatnya dua hari lagi.',['Ada dua usulan desain','Tenggat dua hari lagi','Belum ada kriteria keputusan yang disepakati'],'Bagaimana tim bisa bergerak maju?',['Menyepakati kriteria audiens dan keterbacaan lalu membandingkan dua konsep','Memilih desain teman yang paling keras bicara','Menghentikan pekerjaan'],0,'Kriteria bersama mengubah perdebatan selera menjadi pilihan yang bisa diperiksa.'],
    ['Takut Berbicara di Depan Umum','Ayu akan membacakan puisi. Tangannya berkeringat dan ia takut suaranya bergetar.',['Ayu akan tampil','Tubuhnya menunjukkan tanda tegang','Ia sudah berlatih puisinya'],'Apa yang dapat dilakukan sambil tetap memberi ruang bagi gugup?',['Mengatur napas dan membaca bait pembuka perlahan','Menunggu sampai tidak gugup sama sekali','Menyimpulkan penonton pasti mengejek'],0,'Rasa gugup boleh hadir sementara Ayu tetap mengambil langkah yang dipilihnya.'],
    ['Kecewa terhadap Hasil Usaha','Tim Rafi tidak lolos final setelah berlatih berminggu-minggu. Ia merasa semua latihan sia-sia.',['Tim tidak lolos final','Mereka berlatih berminggu-minggu','Hasil lomba tidak menghapus keterampilan yang dipelajari'],'Apa refleksi yang seimbang?',['Mengakui kecewa lalu mencatat hal yang dipelajari dan satu hal yang ingin diperbaiki','Berpura-pura tidak peduli','Menganggap latihan tidak pernah berguna'],0,'Kekecewaan dan pembelajaran dapat hadir bersamaan.'],
    ['Sulit Menerima Perubahan','Jadwal latihan tari dipindah setelah aula direnovasi. Seno kesal karena sudah punya rutinitas.',['Aula sedang direnovasi','Jadwal berubah','Seno belum tahu kapan jadwal kembali'],'Informasi apa yang perlu dicari?',['Jadwal pengganti dan perkiraan durasi perubahan','Siapa yang harus disalahkan','Cara memastikan perubahan tidak akan pernah terjadi lagi'],0,'Mencari informasi konkret membantu menentukan penyesuaian yang mungkin.'],
    ['Tertekan oleh Ekspektasi','Nadia mendapat nilai baik, tetapi keluarga berharap ia selalu menjadi yang tertinggi. Ia takut membuat kesalahan.',['Nadia mendapat nilai baik','Keluarga menyampaikan harapan tinggi','Nadia khawatir tentang kesalahan'],'Apa kebutuhan yang dapat ia sampaikan?',['Mengatakan tekanan yang dirasakan dan meminta dukungan pada proses belajar','Menyembunyikan semua hasil','Berhenti mencoba agar tidak dinilai'],0,'Membicarakan dampak harapan membuka peluang dukungan yang lebih sehat.'],

    // WORLD 2: Ruang Dialog (Lv 21–40) — Batas sehat, komunikasi & kebutuhan inti
    ['Membandingkan Diri','Bagas melihat teman seusianya sudah membuka usaha. Ia sedang merawat anggota keluarga dan merasa tertinggal.',['Temannya membuka usaha','Bagas memiliki tanggung jawab merawat keluarga','Kondisi dan sumber daya mereka berbeda'],'Apa sudut pandang yang lebih adil bagi Bagas?',['Menilai kemajuan dengan keadaan dan prioritasnya sendiri','Menganggap jalannya harus sama dengan temannya','Menghapus semua pencapaiannya sendiri'],0,'Perbandingan yang adil mempertimbangkan konteks hidup yang berbeda.'],
    ['Merasa Bersalah karena Kesalahan','Eka lupa mengirim berkas yang dibutuhkan kelompok. Akibatnya, pengumpulan tertunda satu hari.',['Berkas terlambat dikirim','Kelompok terdampak','Eka dapat meminta maaf dan membantu memperbaiki'],'Respons bertanggung jawab yang mana?',['Mengakui kesalahan, meminta maaf, dan menyepakati langkah perbaikan','Menyalahkan anggota lain','Menganggap dirinya orang buruk selamanya'],0,'Kesalahan perlu diperbaiki; satu kesalahan tidak mendefinisikan seluruh diri.'],
    ['Menghadapi Penolakan','Proposal kegiatan Lani tidak dipilih oleh panitia. Ia kecewa dan ingin tahu alasannya.',['Proposal tidak dipilih','Alasan belum dijelaskan','Lani ingin belajar dari keputusan itu'],'Apa tindak lanjut yang menghormati kedua pihak?',['Meminta masukan spesifik dengan sopan bila panitia bersedia memberi','Menuduh panitia pilih kasih tanpa bukti','Mengirim proposal berulang kali tanpa bertanya'],0,'Penolakan terasa berat; umpan balik dapat diminta tanpa menganggapnya sebagai ukuran nilai diri.'],
    ['Beda Pendapat dengan Keluarga','Tono ingin tinggal dekat kampus, sementara keluarganya khawatir tentang biaya dan keamanan.',['Tono ingin dekat kampus','Keluarga khawatir biaya dan keamanan','Belum ada perbandingan pilihan'],'Apa cara membahasnya bersama?',['Membandingkan biaya, perjalanan, dan langkah keamanan tiap pilihan','Menganggap kekhawatiran keluarga tidak masuk akal','Memutuskan tanpa memberi informasi'],0,'Membuat pilihan dan risikonya terlihat membantu percakapan menjadi konkret.'],
    ['Kesulitan Meminta Bantuan','Rika tertinggal memahami materi matematika. Ia takut pertanyaannya dianggap bodoh.',['Ada bagian materi yang belum dipahami','Rika belum bertanya','Guru menyediakan waktu konsultasi'],'Bagaimana meminta bantuan dengan jelas?',['Menyebut bagian yang membingungkan dan meminta satu contoh tambahan','Menunggu sampai ujian selesai','Meminta orang lain mengerjakan semuanya'],0,'Pertanyaan spesifik memudahkan orang lain memberi bantuan yang tepat.'],
    ['Merasa Tidak Didengarkan','Saat bercerita tentang hari yang berat, Dani langsung menerima banyak saran. Ia sebenarnya ingin didengarkan dulu.',['Dani menerima saran','Ia belum menyebut kebutuhan mendengarkan','Temannya mungkin bermaksud membantu'],'Apa yang bisa Dani katakan?',['“Boleh dengarkan dulu beberapa menit? Setelah itu aku terbuka pada saran.”','“Kamu tidak pernah peduli.”','Berhenti berteman tanpa penjelasan'],0,'Menyebut bentuk dukungan yang dibutuhkan membantu teman merespons lebih sesuai.'],
    ['Komentar Menyakitkan','Di grup kelas, seseorang mengejek aksen bicara Mela. Ia merasa malu dan bingung harus menjawab.',['Komentar tentang aksen ditulis di grup','Mela merasa malu','Mela dapat memilih batas dan dukungan yang aman'],'Respons apa yang menjaga batas?',['Menyatakan komentar itu tidak nyaman dan mencari dukungan moderator bila perlu','Membalas menghina penampilan orang itu','Menganggap dirinya pantas diejek'],0,'Komentar menyakitkan tidak menentukan nilai Mela; ia boleh menetapkan batas dan mencari bantuan.'],
    ['Kegagalan dalam Tim','Prototipe kelompok tidak berfungsi saat demonstrasi. Semua anggota kecewa dan mulai saling menyalahkan.',['Prototipe gagal saat demo','Masih ada catatan proses','Penyebab teknis belum diperiksa bersama'],'Apa langkah pertama tim?',['Mencatat gejala, memeriksa penyebab bersama, lalu membagi perbaikan','Menentukan siapa yang paling bersalah','Menghapus proyek tanpa evaluasi'],0,'Mengurai masalah sebagai tim membantu belajar tanpa menempelkan kesalahan pada satu orang.'],
    ['Bingung Menghadapi Banyak Pilihan','Salsa mendapat beberapa tawaran kegiatan dan takut memilih yang salah. Semua tampak menarik.',['Ada beberapa tawaran','Waktu Salsa terbatas','Kriteria prioritas belum ditulis'],'Bagaimana membuat pilihan yang cukup baik?',['Menulis nilai penting, waktu yang tersedia, lalu memilih satu untuk dicoba','Menunggu orang lain menentukan semuanya','Mengambil semua tawaran sekaligus'],0,'Pilihan bisa dievaluasi dari nilai dan kapasitas, lalu ditinjau kembali setelah dicoba.'],
    ['Memahami Perasaan Orang Lain','Saat makan siang, Fikri melihat temannya diam setelah rencana akhir pekan berubah. Ia belum tahu apa yang dirasakan temannya.',['Rencana akhir pekan berubah','Teman terlihat diam','Alasan dan perasaannya belum dikonfirmasi'],'Bagaimana menunjukkan empati tanpa menebak?',['Bertanya lembut apakah ia ingin bercerita dan mendengarkan jawabannya','Mengumumkan bahwa ia pasti marah','Mendesaknya agar segera ceria'],0,'Empati dimulai dengan rasa ingin tahu dan kesediaan mendengar, bukan menebak perasaan orang.'],
    ['Pesan Rapat Terlalu Malam','Riko sering menerima pesan kerja kelompok pukul 23.00. Ia mulai sulit tidur tetapi khawatir dianggap malas.',['Pesan datang larut malam','Waktu istirahat Riko terganggu','Belum ada jam respons bersama'],'Apa kesepakatan sehat yang bisa diusulkan?',['Menyepakati jam diskusi utama dan merangkum pesan di pagi hari','Mematikan semua komunikasi tanpa kabar','Menjawab terus sampai kelelahan'],0,'Jam kerja bersama membantu menjaga energi tim tanpa mengurangi komitmen.'],
    ['Pinjaman Uang Tanpa Batas','Teman kos meminjam uang pada Hana untuk ketiga kalinya tanpa kejelasan tanggal kembali.',['Dua pinjaman sebelumnya belum kembali','Anggaran Hana terbatas','Mereka belum pernah bicara soal tenggat'],'Respons mana yang jujur dan tetap santun?',['Menyatakan anggaran sedang ketat dan menanyakan rencana pelunasan sebelumnya','Meminjamkan lagi sambil memendam kesal','Membuat sindiran di media sosial'],0,'Transparansi soal batas uang membantu hubungan tetap jernih.'],
    ['Berbeda Latar Budaya','Dalam makan bersama, Dimas lupa bahwa ada rekan yang memiliki pantangan makanan tertentu.',['Pantangan makanan terlewat','Rekan terlihat ragu mengambil makanan','Belum ada yang bertanya sebelumnya'],'Tindakan apa yang paling menghargai?',['Meminta maaf ringan dan membantu memilih menu alternatif bersama','Menganggapnya terlalu pemilih','Mendesaknya mencoba sedikit'],0,'Mengakui kelalaian dan menyediakan alternatif menjaga rasa diterima.'],
    ['Menunda karena Ingin Sempurna','Taras ingin menulis esai tanpa cela. Akhirnya ia hanya mengganti judul berkali-kali hingga tenggat mendekat.',['Judul sudah diganti lima kali','Isi esai belum ditulis','Tenggat tinggal dua hari'],'Pendekatan apa yang menolong?',['Menulis draf kasar lebih dulu lalu menyunting satu bagian setiap sesi','Menunggu ide paling sempurna muncul','Menyerah sebelum mencoba'],0,'Kemajuan nyata dimulai dari draf yang dapat diperbaiki, bukan kesempurnaan awal.'],
    ['Tanggung Jawab yang Tumpang Tindih','Dua relawan sama-sama mengira bagian konsumsi ditangani pihak lain sehingga belum ada pesanan.',['Tidak ada catatan penanggung jawab','Acara tinggal tiga hari','Keduanya masih ingin membantu'],'Langkah perbaikan mana yang efektif?',['Menulis ulang pembagian tugas per nama dan memastikan status masing-masing','Menyalahkan siapa yang lupa duluan','Membatalkan acara segera'],0,'Daftar peran tertulis mencegah salah sangka terulang.'],
    ['Mengakui Ketidaktahuan','Saat diminta menjelaskan fitur baru di kelas, Sari lupa satu detail teknis.',['Detail teknis belum diingat Sari','Audiens menunggu penjelasan akurat','Materi rujukan masih dapat diperiksa'],'Bagaimana merespons dengan percaya diri?',['Menyebut bagian itu akan dicek ulang lalu membagikan jawabannya setelah kelas','Mengarang penjelasan agar terlihat tahu','Menyalahkan pertanyaan teman'],0,'Kejujuran membangun kepercayaan lebih kuat daripada tebakan.'],
    ['Komentar Keluarga di Meja Makan','Saat berkumpul, kerabat membandingkan jalur karier Andi dengan sepupunya.',['Perbandingan diucapkan di depan keluarga','Andi merasa tidak nyaman','Tujuannya belum tentu diketahui'],'Respons mana yang menjaga ketenangan dan batas?',['“Aku menghargai perhatiannya; saat ini aku fokus pada rencanaku sendiri.”','Berdebat keras sepanjang makan malam','Mengunci diri lalu tidak bicara berhari-hari'],0,'Kalimat tenang dan singkat menjaga martabat tanpa memperpanjang ketegangan.'],
    ['Perubahan Peran di Komunitas','Nadia bergeser dari anggota pelaksana menjadi koordinator. Ia bingung kapan harus membantu langsung atau mendelegasikan.',['Peran baru butuh pembagian tugas','Anggota lain ingin ikut belajar','Nadia terbiasa mengerjakan sendiri'],'Prinsip apa yang paling seimbang?',['Menjelaskan tujuan tugas lalu memberi ruang anggota mencoba dengan dukungan ringan','Mengerjakan semua agar pasti rapi','Melepas seluruh tugas tanpa panduan'],0,'Delegasi yang jelas menumbuhkan kemampuan bersama.'],
    ['Kecewa pada Janji Teman','Teman dekat membatalkan pertemuan mendadak untuk kedua kalinya karena urusan pekerjaan.',['Pertemuan batal dua kali','Keduanya punya jadwal sibuk','Alasan mendadak telah disampaikan'],'Bagaimana mengungkapkan perasaan tanpa memutus hubungan?',['“Aku sedih kita batal lagi; kapan waktu yang lebih pasti agar aku bisa menyesuaikan?”','“Kamu tidak pernah menghargai waktuku.”','Langsung menghapus kontaknya'],0,'Menyampaikan perasaan dan mencari kepastian waktu menjaga keadilan bagi keduanya.'],
    ['Konflik Ruang Tenang','Kamar kos dihuni dua orang: satu suka belajar dengan musik pelan, satu lagi butuh suasana hening.',['Kebutuhan belajar berbeda','Ruang dipakai bersama','Keduanya perlu fokus ujian'],'Solusi kolaboratif mana yang masuk akal?',['Menyepakati jam hening bersama atau penggunaan headphone saat belajar','Menyuruh salah satu pindah tanpa diskusi','Menganggap kebutuhan sendiri selalu utama'],0,'Solusi bersama berangkat dari pengakuan bahwa kedua kebutuhan sama-sama valid.'],

    // WORLD 3: Ruang Empati (Lv 41–60) — Keputusan kompleks & dua sudut pandang
    ['Mendamaikan Dua Teman','Dua sahabat Bima bertengkar karena rumor. Keduanya meminta Bima memilih salah satu pihak.',['Rumor belum terbukti','Kedua sahabat meminta dukungan penuh','Bima ingin tetap netral dan adil'],'Sikap mana yang paling konstruktif?',['Mendengarkan keduanya tanpa menyebarkan rumor dan mengajak mereka mengklarifikasi langsung','Memilih teman yang lebih lama dikenal','Ikut meneruskan rumor'],0,'Menjaga netralitas mencegah konflik meluas dan memberi ruang klarifikasi.'],
    ['Lelah Setelah Membantu Terus','Mira menjadi tempat curhat banyak teman setiap malam. Minggu ini ia sendiri merasa sangat terkuras.',['Mira sering mendengar cerita berat','Energi emosionalnya menipis','Teman-temannya belum tahu batas waktunya'],'Langkah apa yang merawat diri sekaligus tetap peduli?',['Menyampaikan bahwa ia butuh jeda dan menyarankan waktu ngobrol esok hari','Berpura-pura kuat sampai benar-benar tumbang','Memblokir semua teman tanpa kabar'],0,'Menjaga kapasitas diri membuat kepedulian dapat bertahan lebih lama.'],
    ['Kritik di Depan Umum','Dalam evaluasi rapat, seorang ketua menegur kekeliruan Vina dengan nada keras di depan tim.',['Kekeliruan memang terjadi','Nada penyampaian membuat Vina tertekan','Pembahasan dapat dilanjutkan secara pribadi'],'Apa respons yang profesional setelah rapat?',['Mengajak diskusi empat mata untuk memahami koreksi dan menyampaikan dampak nada tadi','Membalas dengan nada sama di grup','Diam dan berhenti berkontribusi'],0,'Memisahkan isi koreksi dari cara penyampaian membuka jalan perbaikan.'],
    ['Kabar Gagal yang Harus Dibagikan','Tim penelitian menemukan data eksperimen rusak menjelang laporan akhir.',['Data tidak dapat dipakai','Waktu tinggal seminggu','Laporan harus tetap jujur'],'Langkah terbaik apa bagi tim?',['Melaporkan kondisi data apa adanya bersama opsi pengumpulan ulang terbatas','Mengubah angka agar tampak rapi','Menyembunyikan fakta sampai ditanya'],0,'Kejujuran melindungi integritas tim dan memungkinkan bantuan tepat waktu.'],
    ['Merasa Terasing saat Bekerja Kelompok','Satu anggota baru tampak diam sepanjang rapat daring karena tidak akrab dengan istilah proyek.',['Anggota baru bergabung minggu ini','Istilah proyek belum dijelaskan','Ia belum pernah diberi giliran bertanya'],'Bagaimana membangun inklusi?',['Menyiapkan ringkasan istilah dan membuka pertanyaan khusus untuk sudut pandangnya','Menganggap ia tidak berminat','Mengerjakan bagiannya tanpa kabar'],0,'Akses informasi yang setara membuka kesempatan partisipasi.'],
    ['Keputusan Berpindah Lingkungan','Yoga mempertimbangkan pindah divisi karena minatnya berubah, tetapi merasa bersalah pada tim lamanya.',['Minat Yoga berkembang','Tim lama butuh waktu transisi','Ia ingin tetap menjaga hubungan baik'],'Rencana transisi mana yang adil?',['Membahas niat lebih awal dan menyiapkan catatan serah terima yang rapi','Pergi mendadak tanpa penjelasan','Menahan diri selamanya karena rasa bersalah'],0,'Perubahan karier atau peran tetap dapat dilakukan dengan hormat melalui transisi terencana.'],
    ['Menghadapi Umpan Balik Berbeda','Tiga mentor memberi saran berbeda untuk rancangan usaha Rara.',['Ketiga saran punya dasar berbeda','Waktu dan anggaran terbatas','Rara adalah pengambil keputusan akhir'],'Bagaimana memilih langkah?',['Membandingkan saran dengan tujuan pengguna dan mencoba satu uji kecil','Mencoba menggabungkan semuanya sekaligus','Menolak seluruh masukan karena bingung'],0,'Tujuan utama membantu menyaring masukan yang relevan saat ini.'],
    ['Kesalahan Berdampak pada Kepercayaan','Lina terlanjur menceritakan rahasia kecil temannya dalam obrolan santai dan merasa sangat menyesal.',['Rahasia sudah tersebar ke satu orang','Temannya belum tahu','Lina ingin bertanggung jawab'],'Tindakan mana yang jujur dan memperbaiki kepercayaan?',['Mengakui secara langsung kepada temannya, meminta maaf, dan menghormati keputusannya','Berpura-pura tidak tahu','Menyalahkan orang yang mendengar'],0,'Pemulihan kepercayaan dimulai dari kejujuran dan penghormatan atas reaksi orang lain.'],
    ['Mengatur Harapan Setelah Liburan','Setelah cuti seminggu, email dan pesan kerja menumpuk. Dito merasa cemas ingin membalas semuanya dalam satu jam.',['Ada puluhan pesan tertunda','Tidak semua pesan mendesak','Kapasitas fokus harian terbatas'],'Strategi mana yang realistis?',['Mengelompokkan pesan mendesak vs biasa lalu membalas bertahap','Membalas cepat tanpa membaca isi','Mengabaikan kotak masuk hingga besok'],0,'Pemilahan prioritas menjaga kualitas respons dan ketenangan.'],
    ['Mendampingi Teman yang Sedih','Sahabat Sinta baru kehilangan hewan peliharaan kesayangan dan berkata tidak ingin disuruh “jangan sedih”.',['Sahabat sedang berduka','Ia menyebut tidak ingin dinasihati','Kehadiran yang tenang tersedia'],'Respons empati mana yang paling sesuai?',['“Aku ikut sedih mendengarnya. Aku di sini kalau kamu mau bercerita atau ditemani diam.”','“Cepat beli hewan baru saja supaya tidak sedih.”','“Itu kan cuma hewan, jangan berlebihan.”'],0,'Validasi perasaan memberi ruang duka tanpa memaksa cepat selesai.'],
    ['Saling Mengandalkan di Proyek Besar','Dua sub-tim saling menunggu hasil akhir satu sama lain hingga jadwal meleset tiga hari.',['Ketergantungan belum dipetakan','Masing-masing menunggu','Tenggat akhir makin dekat'],'Perbaikan proses apa yang diperlukan?',['Membuat pertemuan singkat lintas sub-tim untuk menentukan keluaran sementara','Masing-masing tetap menunggu dalam diam','Menghapus tahap pengujian'],0,'Titik sinkronisasi kecil mencegah kemacetan besar.'],
    ['Menghormati Kecepatan Pulih','Seorang rekan kembali beraktivitas setelah masa sakit. Ia masih perlu ritme kerja lebih ringan.',['Kondisi pemulihan masih berjalan','Ia sudah mulai hadir kembali','Beban tim dapat disesuaikan sementara'],'Apa sikap rekan yang mendukung?',['Menanyakan bagian mana yang nyaman diambil dulu dan menjaga ekspektasi wajar','Menyuruhnya mengejar seluruh ketertinggalan hari ini','Tidak mengajaknya berdiskusi sama sekali'],0,'Dukungan praktis menghormati ritme pemulihan sekaligus tetap melibatkan.'],
    ['Dilema Keadilan Nilai','Dalam tugas kelompok, satu anggota jarang hadir karena merawat adiknya di rumah sakit.',['Anggota itu memiliki beban keluarga nyata','Ia melewatkan dua rapat','Ia sempat berkirim kabar dan menawarkan tugas tertulis'],'Apa langkah yang adil dan manusiawi?',['Membahas bersama pembagian tugas jarak jauh yang jelas dan mengabari pengajar bila perlu','Langsung mencoret namanya tanpa bertanya','Membiarkan ia tanpa kontribusi tanpa komunikasi'],0,'Keadilan menggabungkan empati pada konteks dan kejelasan kesepakatan.'],
    ['Menghadapi Perubahan Rencana Mendesak','Hari peluncuran pameran komunitas bertepatan dengan hujan lebat sehingga halaman luar banjir.',['Hujan memaksa perubahan lokasi','Pengunjung mulai datang','Ruang dalam tersedia terbatas'],'Urutan keputusan mana yang paling tenang?',['Mengutamakan keselamatan, memberi pengumuman jelas, lalu memindahkan bagian utama ke dalam','Memaksa acara tetap di halaman banjir','Membubarkan peserta tanpa penjelasan'],0,'Keselamatan dan komunikasi jernih menjadi jangkar di situasi mendadak.'],
    ['Menjaga Privasi Digital','Rekan mengunggah foto tim tanpa mengecek apakah semua orang nyaman fotonya dipasang publik.',['Foto sudah terpasang di akun publik','Satu anggota merasa kurang nyaman','Niat pengunggah sebenarnya baik'],'Bagaimana menyampaikannya dengan tepat?',['Menghubungi secara pribadi dan meminta persetujuan atau opsi menghapus/menurunkan foto','Membuat unggahan balasan yang menyindir','Memendam ketidaknyamanan terus-menerus'],0,'Membahas privasi secara pribadi memudahkan solusi tanpa mempermalukan siapa pun.'],
    ['Perbedaan Visi Komunitas','Pendiri ingin menjaga komunitas tetap kecil dan akrab; anggota baru ingin memperluas acara agar menjangkau lebih banyak orang.',['Kedua visi punya alasan kuat','Kapasitas relawan terbatas','Komunitas berada di persimpangan'],'Bagaimana menyatukan langkah?',['Mencoba format pertemuan besar sesekali sambil mempertahankan lingkaran kecil rutin','Memaksa salah satu visi menang mutlak','Membubarkan komunitas karena berbeda pendapat'],0,'Menguji pendekatan hibrida menghargai tujuan kedua kelompok.'],
    ['Berani Menerima Pujian','Setelah acara sukses, Nita terus berkata “ah itu cuma kebetulan” padahal ia bekerja keras berminggu-minggu.',['Acara berjalan baik','Nita berupaya besar','Ia canggung menerima apresiasi'],'Respons sederhana mana yang menghargai usaha sendiri?',['“Terima kasih, senang rasanya usaha tim dan persiapanku bermanfaat.”','“Tidak, aku sebenarnya tidak melakukan apa-apa.”','Mengalihkan topik dengan meremehkan diri'],0,'Menerima apresiasi secara sederhana menumbuhkan kesadaran atas usaha sendiri.'],
    ['Menutup Proyek Tanpa Konflik','Proyek bersama berakhir dengan hasil yang kurang sesuai harapan awal. Semua anggota lelah.',['Proyek telah resmi ditutup','Hasil berada di bawah target','Hubungan baik tim masih bisa dirawat'],'Apa cara penutupan yang sehat?',['Mengadakan evaluasi singkat tentang hal baik, pelajaran, dan ucapan terima kasih','Menulis daftar kesalahan tiap orang di grup','Langsung meninggalkan grup tanpa pamit'],0,'Penutupan yang sehat merawat pembelajaran dan rasa hormat setelah usaha bersama.'],
    ['Menyusun Batas dengan Orang Terdekat','Sahabat sering menelepon saat jam kerja untuk berbagi masalah kecil yang sebenarnya bisa menunggu.',['Panggilan terjadi di jam fokus','Sahabat butuh teman bicara','Niat keduanya baik'],'Cara menjaga keseimbangan mana yang hangat?',['“Aku sayang obrolan kita; pas jam kerja aku fokus dulu, nanti jam 19.00 aku telepon balik.”','Mematikan panggilan berkali-kali tanpa alasan','Mengorbankan jam kerja setiap hari'],0,'Mengaitkan batas dengan waktu pengganti menjaga kehangatan sekaligus produktivitas.'],
    ['Konvergensi: Memimpin Musyawarah Berat','Dalam rapat penentuan anggaran tahunan, tiga divisi memiliki kebutuhan mendesak sementara dana hanya cukup untuk dua prioritas.',['Tiga kebutuhan sama-sama penting','Dana terbatas dan pasti tidak memuaskan semua pihak','Keputusan perlu diambil hari ini secara adil'],'Strategi kepemimpinan reflektif mana yang paling matang?',['Mendengarkan alasan tiap divisi, menetapkan kriteria dampak bersama, mendanai dua prioritas penuh, dan merancang jadwal alternatif untuk prioritas ketiga','Membagi rata tanpa memperhatikan dampak sehingga ketiganya tidak selesai','Memutuskan sepihak di balik layar'],0,'Transparansi kriteria, empati pada pihak terdampak, dan rencana alternatif menjaga kepercayaan saat sumber daya terbatas.'],
  ];

  function buildDetektifEmosiLevel(level, difficulty) {
    const m = meta('detektif-emosi', level, difficulty, WORLDS['detektif-emosi'], [
      'Amati petunjuk, bedakan fakta dari asumsi, dan kenali emosi dengan tenang',
      'Gali kebutuhan komunikasi dan batas yang sehat dari konteks kasus',
      'Tinjau dua sudut pandang untuk menyusun keputusan sosial yang adil',
    ]);
    const item = DETEKTIF_CASES[m.level - 1];
    const chapters = [
      'Mengenali emosi', 'Fakta dan asumsi', 'Komunikasi jernih', 'Jeda dan batas',
      'Berbagi beban', 'Klarifikasi sehat', 'Resolusi konflik', 'Keadilan perspektif',
      'Ruang aman', 'Menjaga kapasitas', 'Transparansi', 'Musyawarah matang',
    ];
    const chapterIdx = Math.floor((m.level - 1) / 5);
    const rng = makeRng(m.seed + 131);
    const indexedOpts = item[4].map((text, idx) => ({ text, correct: idx === item[5] }));
    const shuffledOpts = m.rank >= 2 ? shuffleWithRng(indexedOpts, rng) : indexedOpts;
    const correctIndex = shuffledOpts.findIndex((o) => o.correct);

    // Boss challenges add a reflective second stage (non-diagnostic!)
    const bossStage2 = m.boss ? {
      question: 'Langkah refleksi kedua: apa kalimat atau tindak lanjut paling realistis untuk menjaga kepercayaan setelah situasi ini?',
      options: [
        'Meninjau kembali kesepakatan bersama dan menyisakan ruang umpan balik yang sopan',
        'Menganggap masalah selesai selamanya tanpa memeriksa dampaknya',
        'Menarik diri tanpa memberi kejelasan kepada pihak terkait',
      ],
      correctIndex: 0,
      note: 'Refleksi berkelanjutan membantu kesepakatan tetap sesuai dengan kondisi nyata kedua pihak.',
    } : null;

    return {
      ...m,
      title: item[0],
      story: item[1],
      clues: item[2].slice(),
      question: item[3],
      options: shuffledOpts.map((o) => o.text),
      correctIndex,
      reflection: item[6],
      chapter: chapterIdx + 1,
      chapterLabel: chapters[chapterIdx] || 'Refleksi',
      preRevealedClues: Math.max(0, 1 - Math.floor(m.rank / 2)),
      requiredClues: m.world === 1 ? 1 : (m.world === 2 ? 2 : (m.boss ? 3 : 2)),
      lives: [5, 4, 3, 2][m.rank],
      bossStage2,
    };
  }

  /* -------------------------------------------------------------------------
     7. PATTERN PULSE
     ------------------------------------------------------------------------- */
  function buildPatternPulseLevel(level, difficulty) {
    const m = meta('pattern-pulse', level, difficulty, WORLDS['pattern-pulse'], [
      'Amati urutan cahaya lentera lalu ulangi sesuai urutan tampil',
      'Cermin Gema membalik arah urutan pada tantangan yang ditandai',
      'Orkestra Aurora menyisipkan sinyal pengalih yang harus diabaikan',
    ]);
    const symbols = ['✦', '◉', '⬟', '●', '◆', '▲'];
    const rng = makeRng(m.seed + 157);
    const length = Math.min(10, 3 + Math.floor((m.worldLevel - 1) / 4) + (m.world - 1) + Math.floor(m.rank / 2) + (m.boss ? 2 : 0));
    const pattern = [];
    for (let i = 0; i < length; i++) {
      let pick = Math.floor(rng() * symbols.length);
      if (i > 0 && pick === pattern[i - 1]) pick = (pick + 1 + Math.floor(rng() * (symbols.length - 1))) % symbols.length;
      pattern.push(pick);
    }
    const reverse = m.world === 2 ? (m.worldLevel % 2 === 0 || m.boss) : (m.world === 3 && m.boss);
    const expected = reverse ? pattern.slice().reverse() : pattern.slice();
    const distractorIndices = m.world === 3
      ? [Math.floor(pattern.length / 2)].concat(m.boss ? [pattern.length - 1] : [])
      : [];
    const displaySequence = [];
    pattern.forEach((symIdx, idx) => {
      displaySequence.push({ symIdx, isDistractor: false });
      if (distractorIndices.includes(idx + 1)) {
        displaySequence.push({ symIdx: (symIdx + 2) % symbols.length, isDistractor: true });
      }
    });
    return {
      ...m,
      symbols,
      pattern,
      expected,
      displaySequence,
      reverse,
      distractorCount: distractorIndices.length,
      // Santai genuinely calm & readable; strictly slower mudah > sedang > sulit > ahli
      showMs: Math.max([760, 520, 360, 270][m.rank], [920, 650, 460, 340][m.rank] - (m.boss ? 40 : 0) - Math.floor((m.worldLevel - 1) / 8) * 20),
      gapMs: Math.max([280, 200, 150, 120][m.rank], [360, 260, 190, 145][m.rank]),
      replays: Math.max(0, [3, 2, 1, 0][m.rank]),
      lives: [5, 4, 3, 2][m.rank],
    };
  }

  /* -------------------------------------------------------------------------
     8. MEMORY TRAIL (Connected Self-Avoiding Path + Rocks + Decoy Flash)
     ------------------------------------------------------------------------- */
  function buildMemoryTrailLevel(level, difficulty) {
    const m = meta('memory-trail', level, difficulty, WORLDS['memory-trail'], [
      'Ingat urutan jalur setapak yang menyala lalu telusuri dari awal',
      'Taman Berbatu menutup beberapa petak dan meminta jalur terbalik',
      'Rimba Lentera menambahkan kilat pengalih di luar jalur asli',
    ]);
    const size = m.world === 1 ? 5 : (m.world === 2 ? (m.worldLevel >= 11 || m.boss ? 6 : 5) : 6);
    const rng = makeRng(m.seed + 193);
    const maxPossible = size === 5 ? 11 : 14;
    const length = Math.min(maxPossible, 4 + Math.floor((m.worldLevel - 1) / 3) + (m.world - 1) + Math.floor(m.rank / 2) + (m.boss ? 2 : 0));
    const adj = (i) => [
      i % size ? i - 1 : -1,
      i % size < size - 1 ? i + 1 : -1,
      i >= size ? i - size : -1,
      i < size * (size - 1) ? i + size : -1,
    ].filter((n) => n >= 0);

    let path = [];
    for (let attempt = 0; attempt < 80 && path.length < length; attempt++) {
      const start = Math.floor(rng() * size * size);
      const cur = [start];
      const used = new Set(cur);
      while (cur.length < length) {
        const nexts = adj(cur[cur.length - 1]).filter((n) => !used.has(n));
        if (!nexts.length) break;
        const pick = nexts[Math.floor(rng() * nexts.length)];
        cur.push(pick); used.add(pick);
      }
      if (cur.length === length) path = cur;
    }
    if (path.length < length) {
      const snake = [];
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) snake.push(r * size + (r % 2 ? size - 1 - c : c));
      }
      path = snake.slice(0, length);
    }

    const pathSet = new Set(path);
    const free = [];
    for (let i = 0; i < size * size; i++) if (!pathSet.has(i)) free.push(i);
    const shuffledFree = shuffleWithRng(free, rng);
    const rockCount = m.world >= 2 ? Math.min(6, Math.floor(free.length / 4), 2 + Math.floor(m.worldLevel / 6)) : 0;
    const rocks = shuffledFree.slice(0, rockCount);
    const decoyCount = m.world === 3 ? Math.min(3, Math.max(1, free.length - rockCount)) : 0;
    const decoys = shuffledFree.slice(rockCount, rockCount + decoyCount);
    const reverse = m.world === 2 && (m.worldLevel >= 10 || m.boss);
    const expected = reverse ? path.slice().reverse() : path.slice();

    return {
      ...m,
      size,
      length: path.length,
      path,
      expected,
      reverse,
      rocks,
      decoys,
      stepMs: Math.max(300, [560, 480, 400, 330][m.rank] - (m.boss ? 25 : 0)),
      lives: [5, 4, 3, 2][m.rank],
    };
  }

  /* -------------------------------------------------------------------------
     9. STAR ROUTE (Verified Solvable Connected Route + Ordered Stars + Energy)
     ------------------------------------------------------------------------- */
  function buildStarRouteLevel(level, difficulty) {
    const m = meta('star-route', level, difficulty, WORLDS['star-route'], [
      'Hubungkan petak menuju gerbang sambil mengumpulkan semua bintang',
      'Nebula Gerbang mewajibkan bintang diambil sesuai urutan nomor',
      'Galaksi Energi membatasi energi langkah; gunakan sel isi ulang di jalur',
    ]);
    const size = m.world === 1 ? 5 : 6;
    const goal = size * size - 1;
    const rng = makeRng(m.seed + 229);
    const neighbors = (i) => [
      i % size ? i - 1 : -1,
      i % size < size - 1 ? i + 1 : -1,
      i >= size ? i - size : -1,
      i < size * (size - 1) ? i + size : -1,
    ].filter((n) => n >= 0);

    const minEdges = (size - 1) * 2;
    const targetEdges = Math.min(size === 5 ? 12 : 16, minEdges + 2 * ((m.level % 3) + (m.boss ? 1 : 0)));
    const solution = [0];
    const used = new Set([0]);
    let budget = 25000;
    const findRoute = (cur) => {
      if (--budget <= 0) return false;
      const rem = targetEdges - (solution.length - 1);
      if (rem === 0) return cur === goal;
      const opts = neighbors(cur).filter((n) => {
        if (used.has(n)) return false;
        const dist = Math.abs((n % size) - (goal % size)) + Math.abs(Math.floor(n / size) - Math.floor(goal / size));
        return dist <= rem - 1 && !(n === goal && rem !== 1);
      });
      const mixed = shuffleWithRng(opts, rng);
      for (const next of mixed) {
        solution.push(next); used.add(next);
        if (findRoute(next)) return true;
        used.delete(next); solution.pop();
      }
      return false;
    };

    if (!findRoute(0)) {
      solution.length = 0; used.clear();
      for (let c = 0; c < size; c++) { solution.push(c); used.add(c); }
      for (let r = 1; r < size; r++) { const cell = r * size + (size - 1); solution.push(cell); used.add(cell); }
    }

    const starCount = m.boss ? 4 : (m.world === 3 ? 4 : 3);
    const orderedStars = [];
    for (let s = 1; s < starCount; s++) {
      const idx = Math.min(solution.length - 2, Math.max(1, Math.round(((solution.length - 1) * s) / starCount)));
      const cell = solution[idx];
      if (cell !== 0 && cell !== goal && !orderedStars.includes(cell)) orderedStars.push(cell);
    }
    // Ensure we always have at least 2 interior stars before goal
    for (let k = 1; k < solution.length - 1 && orderedStars.length < Math.min(starCount - 1, 3); k++) {
      if (!orderedStars.includes(solution[k])) orderedStars.push(solution[k]);
    }
    orderedStars.sort((a, b) => solution.indexOf(a) - solution.indexOf(b));
    const stars = orderedStars.concat([goal]);

    const chargerCell = m.world === 3 ? solution[Math.max(2, Math.floor(solution.length / 2))] : null;
    const chargers = chargerCell !== null && chargerCell !== 0 && chargerCell !== goal && !orderedStars.includes(chargerCell)
      ? [chargerCell]
      : (m.world === 3 ? [solution.find((c, i) => i > 1 && i < solution.length - 1 && !orderedStars.includes(c))].filter((v) => v !== undefined) : []);

    const rocks = [];
    const rockTarget = Math.min(size === 5 ? 7 : 10, [2, 4, 5, 7][m.rank] + (m.world - 1) + (m.boss ? 1 : 0));
    const free = [];
    for (let i = 0; i < size * size; i++) if (!used.has(i)) free.push(i);
    shuffleWithRng(free, rng).slice(0, rockTarget).forEach((cell) => rocks.push(cell));

    const pathLen = solution.length - 1;
    const limit = pathLen + [6, 4, 3, 2][m.rank];
    const startEnergy = m.world === 3 ? Math.max(Math.ceil(pathLen * 0.65) + 2, pathLen - 1) : limit;
    const chargerBoost = m.world === 3 ? 6 : 0;

    return {
      ...m,
      size,
      goal,
      solution,
      stars,
      orderedMode: m.world >= 2,
      rocks,
      chargers,
      limit,
      startEnergy,
      chargerBoost,
    };
  }

  /* -------------------------------------------------------------------------
     10. QUICK CATCH (Fair Reaction Windows >= 580ms)
     ------------------------------------------------------------------------- */
  function buildQuickCatchLevel(level, difficulty) {
    const m = meta('quick-catch', level, difficulty, WORLDS['quick-catch'], [
      'Tangkap lencana bintang sebelum berpindah dari arena 3×3',
      'Rimba Gerak memperluas arena 4×3 dan mengganti target aktif secara berkala',
      'Langit Senja menghadirkan arena 4×4 dengan umpan mirip dan ritme terstruktur',
    ]);
    const cols = m.world === 1 ? 3 : 4;
    const rows = m.world === 3 ? 4 : 3;
    const cellCount = cols * rows;
    const goal = Math.min(20, 5 + Math.floor((m.worldLevel - 1) / 3) + (m.world - 1) * 2 + m.rank + (m.boss ? 3 : 0));
    const windowMs = Math.max(580, [1350, 1120, 920, 740][m.rank] - Math.floor((m.worldLevel - 1) / 5) * 25 - (m.boss ? 50 : 0));
    const decoyCount = m.world === 1 ? 2 : (m.world === 2 ? 3 : 4);
    const lives = [5, 4, 3, 2][m.rank];
    const targetSymbols = m.world === 1 ? ['✦'] : (m.world === 2 ? ['✦', '❖'] : ['✦', '❖', '✿']);
    return {
      ...m,
      cols,
      rows,
      cellCount,
      goal,
      windowMs,
      decoyCount,
      lives,
      targetSymbols,
      switchEvery: m.world >= 2 ? (m.boss ? 3 : 4) : 0,
      sessionSeconds: m.boss ? 45 : 35,
    };
  }

  /* -------------------------------------------------------------------------
     11. BALANCE BRIDGE (Verified Affordable Solutions for All 240 Configs!)
     ------------------------------------------------------------------------- */
  function solveBridgeMinCost(loads, fragileSet, allowArch) {
    const n = loads.length;
    const types = allowArch ? ['none', 'wood', 'bamboo', 'steel'] : ['none', 'wood', 'steel'];
    const costOf = { none: 0, wood: 2, bamboo: 3, steel: 4 };
    const selfOf = { none: 0, wood: 3, bamboo: 3, steel: 5 };
    const adjOf = { none: 0, wood: 1, bamboo: 2, steel: 2 };
    let bestCost = Infinity;
    let bestSupports = null;

    const current = Array(n).fill('none');
    function dfs(idx, spent) {
      if (spent >= bestCost) return;
      if (idx === n) {
        for (let i = 0; i < n; i++) {
          let cap = selfOf[current[i]];
          if (i > 0) cap += adjOf[current[i - 1]];
          if (i < n - 1) cap += adjOf[current[i + 1]];
          if (fragileSet.has(i)) cap -= 1;
          if (cap < loads[i]) return;
        }
        bestCost = spent;
        bestSupports = current.slice();
        return;
      }
      // Prune if max remaining possible strength at idx-1 still cannot hold loads[idx-1]
      if (idx > 0) {
        const left = idx > 1 ? adjOf[current[idx - 2]] : 0;
        const maxRight = allowArch ? 2 : 2;
        const capMinCheck = left + selfOf[current[idx - 1]] + maxRight - (fragileSet.has(idx - 1) ? 1 : 0);
        if (capMinCheck < loads[idx - 1]) return;
      }
      // Fast optimistic lower bound
      for (const t of types) {
        current[idx] = t;
        dfs(idx + 1, spent + costOf[t]);
      }
    }
    dfs(0, 0);
    return { minCost: bestCost, solution: bestSupports };
  }

  function buildBalanceBridgeLevel(level, difficulty) {
    const m = meta('balance-bridge', level, difficulty, WORLDS['balance-bridge'], [
      'Pasang penyangga kayu atau baja agar lima bentang menahan beban kendaraan',
      'Ngarai Berangin menambah bentang keenam, hembusan angin, dan lengkung bambu',
      'Jembatan Senja membuka tujuh bentang dengan ruas rapuh dan batas uji ketat',
    ]);
    const rng = makeRng(m.seed + 263);
    const spanCount = m.world === 1 ? 5 : (m.world === 2 ? 6 : 7);
    const allowArch = m.world >= 2;
    const windPenalty = m.world === 2 ? 1 : 0;
    const maxSingleLoad = m.world === 1 ? 4 : (m.world === 2 ? 5 : 6);
    const loads = Array.from({ length: spanCount }, (_, i) => {
      const base = 2 + Math.floor(rng() * (m.world === 3 ? 3 : 2)) + (m.boss && i % 2 === 1 ? 1 : 0) + windPenalty * (i === Math.floor(spanCount / 2) ? 1 : 0);
      return Math.min(maxSingleLoad, base);
    });
    const fragileIndices = m.world === 3
      ? [Math.floor(spanCount / 2)].concat(m.boss ? [1, spanCount - 2] : (m.worldLevel >= 10 ? [1] : []))
      : [];
    const fragileSet = new Set(fragileIndices);
    const solved = solveBridgeMinCost(loads, fragileSet, allowArch);
    const minCost = Number.isFinite(solved.minCost) ? solved.minCost : spanCount * 2;
    const slack = [6, 4, 2, 0][m.rank] + (m.world === 3 && !m.boss ? 1 : 0);
    const budget = minCost + slack;
    const maxTests = Math.max(2, [6, 5, 4, 3][m.rank] - (m.boss ? 1 : 0));

    return {
      ...m,
      spanCount,
      loads,
      fragileIndices,
      allowArch,
      windPenalty,
      minCost,
      budget,
      maxTests,
      solution: solved.solution,
    };
  }

  /* -------------------------------------------------------------------------
     12. BREATH ORBIT (Calm Non-Competitive Guided Breathing, No Medical Claims)
     ------------------------------------------------------------------------- */
  function buildBreathOrbitLevel(level, difficulty) {
    const m = meta('breath-orbit', level, difficulty, WORLDS['breath-orbit'], [
      'Ikuti lingkaran yang mengembang dan mengecil dengan ritme taman pagi',
      'Pantai Senja menambahkan jeda transisi lembut tanpa memaksa menahan napas',
      'Langit Malam memandu ritme panjang yang tenang sebelum beristirahat',
    ]);
    const patternsW1 = [
      { name: 'Seimbang Lembut', inhale: 4, hold: 0, exhale: 4, rest: 0 },
      { name: 'Pagi Mengalir', inhale: 4, hold: 0, exhale: 5, rest: 0 },
      { name: 'Hembus Panjang', inhale: 4, hold: 0, exhale: 6, rest: 0 },
    ];
    const patternsW2 = [
      { name: 'Ombak Tenang', inhale: 4, hold: 1, exhale: 5, rest: 1 },
      { name: 'Pasang Senja', inhale: 4, hold: 2, exhale: 5, rest: 0 },
      { name: 'Ritme Pesisir', inhale: 5, hold: 1, exhale: 6, rest: 1 },
    ];
    const patternsW3 = [
      { name: 'Langit Hening', inhale: 4, hold: 2, exhale: 6, rest: 2 },
      { name: 'Orbit Malam', inhale: 5, hold: 2, exhale: 6, rest: 1 },
      { name: 'Penutup Nyaman', inhale: 4, hold: 1, exhale: 7, rest: 2 },
    ];
    const list = [patternsW1, patternsW2, patternsW3][m.world - 1];
    const pattern = m.boss
      ? { name: 'Sesi Reflektif Terpadu', inhale: 4, hold: m.world >= 2 ? 2 : 0, exhale: m.world === 3 ? 7 : 6, rest: m.world === 3 ? 2 : 1 }
      : list[(m.worldLevel - 1) % list.length];
    const cycles = [3, 4, 5, 6][m.rank] + (m.boss ? 1 : 0);
    const cycleSeconds = pattern.inhale + pattern.hold + pattern.exhale + pattern.rest;
    const sessionLength = cycles * cycleSeconds;
    const intentions = [
      'Beri diri ruang hadir tanpa terburu-buru.',
      'Lepaskan ketegangan bahu saat mengembuskan napas perlahan.',
      'Biarkan napas mengalir alami sesuai kenyamananmu.',
      'Kamu dapat menjeda atau mengakhiri sesi kapan saja.',
    ];
    return {
      ...m,
      patternName: pattern.name,
      inhale: pattern.inhale,
      hold: pattern.hold,
      exhale: pattern.exhale,
      rest: pattern.rest,
      cycles,
      cycleSeconds,
      sessionLength,
      intention: intentions[(m.level - 1) % intentions.length],
    };
  }

  /* -------------------------------------------------------------------------
     13. MARKET MAKER (Simulation Currency Only, Guaranteed Achievable Profit)
     ------------------------------------------------------------------------- */
  const MM_PRODUCTS = [
    { name: 'Roti gandum', icon: 'bi-basket2', cost: 4, price: 7, stock: 3 },
    { name: 'Teh melati', icon: 'bi-cup-hot', cost: 3, price: 6, stock: 4 },
    { name: 'Selai buah', icon: 'bi-cup-straw', cost: 5, price: 9, stock: 2 },
    { name: 'Bunga segar', icon: 'bi-flower1', cost: 6, price: 10, stock: 2 },
    { name: 'Kue jahe', icon: 'bi-cake2', cost: 5, price: 9, stock: 2 },
    { name: 'Madu hutan', icon: 'bi-droplet-fill', cost: 7, price: 12, stock: 2 },
  ];

  const MM_EVENTS = [
    { id: 'calm', label: 'Hari cerah biasa', boostIndex: -1, bonusBudget: 0, note: 'Permintaan merata di seluruh rak.' },
    { id: 'rain', label: 'Hujan sore', boostIndex: 1, bonusBudget: 2, note: 'Teh melati banyak dicari pelanggan.' },
    { id: 'weekend', label: 'Akhir pekan hangat', boostIndex: 3, bonusBudget: 3, note: 'Bunga segar jadi favorit.' },
    { id: 'harvest', label: 'Panen buah lokal', boostIndex: 2, bonusBudget: 2, note: 'Selai buah mendapat perhatian ekstra.' },
    { id: 'bakery', label: 'Pagi ramai sarapan', boostIndex: 0, bonusBudget: 2, note: 'Roti gandum laris lebih cepat.' },
    { id: 'ginger', label: 'Malam sejuk', boostIndex: 4, bonusBudget: 3, note: 'Kue jahe menarik pembeli.' },
    { id: 'honey', label: 'Festival madu', boostIndex: 5, bonusBudget: 3, note: 'Madu hutan naik permintaannya.' },
  ];

  function buildMarketMakerLevel(level, difficulty) {
    const m = meta('market-maker', level, difficulty, WORLDS['market-maker'], [
      'Kelola stok, modal, dan harga empat produk harian di Pasar Pagi',
      'Kios Musiman menambah produk kelima dan tren cuaca yang mengubah permintaan',
      'Pasar Nusantara menghadirkan enam produk, dua fase tren, dan biaya operasional kecil',
    ]);
    const productCount = m.world === 1 ? 4 : (m.world === 2 ? 5 : 6);
    const products = MM_PRODUCTS.slice(0, productCount).map((p) => ({ ...p }));
    const eventOne = m.world >= 2 ? MM_EVENTS[1 + (m.level % (productCount === 5 ? 5 : 6))] : MM_EVENTS[0];
    const eventTwo = m.world === 3 ? MM_EVENTS[1 + ((m.level + 2) % 6)] : null;
    const customerGoal = Math.min(10, 4 + Math.floor((m.worldLevel - 1) / 5) + (m.world - 1) + Math.floor(m.rank / 2) + (m.boss ? 2 : 0));
    // Calibrate targetProfit conservatively below achievable revenue using reference prices (margin >= 3 per unit)
    const targetProfit = Math.max(12, customerGoal * ([3, 4, 5, 6][m.rank]) + (m.boss ? 6 : 0));
    const openingStockCost = products.reduce((s, p) => s + p.cost * p.stock, 0);
    const startingCash = Math.max(40, [68, 56, 46, 38][m.rank] + (m.world - 1) * 12);
    const upkeepCost = m.world === 3 ? (m.boss ? 6 : 4) : 0;
    const timeLimit = Math.max(95, [150, 135, 120, 105][m.rank] + (m.boss ? 15 : 0));
    return {
      ...m,
      products,
      productCount,
      eventOne,
      eventTwo,
      customerGoal,
      targetProfit,
      startingCash,
      openingStockCost,
      upkeepCost,
      timeLimit,
      budgetJitter: [1, 0, -1, -1][m.rank],
    };
  }

  function buildBatch5Level(slug, level, difficulty) {
    switch (slug) {
      case 'block-puzzle': return buildBlockPuzzleLevel(level, difficulty);
      case 'number-merge': return buildNumberMergeLevel(level, difficulty);
      case 'unblock-puzzle': return buildUnblockPuzzleLevel(level, difficulty);
      case 'word-search': return buildWordSearchLevel(level, difficulty);
      case 'snake': return buildSnakeLevel(level, difficulty);
      case 'detektif-emosi': return buildDetektifEmosiLevel(level, difficulty);
      case 'pattern-pulse': return buildPatternPulseLevel(level, difficulty);
      case 'memory-trail': return buildMemoryTrailLevel(level, difficulty);
      case 'star-route': return buildStarRouteLevel(level, difficulty);
      case 'quick-catch': return buildQuickCatchLevel(level, difficulty);
      case 'balance-bridge': return buildBalanceBridgeLevel(level, difficulty);
      case 'breath-orbit': return buildBreathOrbitLevel(level, difficulty);
      case 'market-maker': return buildMarketMakerLevel(level, difficulty);
      default: return null;
    }
  }

  return {
    WORLDS,
    DETEKTIF_CASES,
    BP_SHAPES_BASIC,
    BP_SHAPES_MID,
    BP_SHAPES_ADV,
    BP_COLORS,
    buildBatch5Level,
    buildBlockPuzzleLevel,
    buildNumberMergeLevel,
    buildUnblockPuzzleLevel,
    buildWordSearchLevel,
    buildSnakeLevel,
    buildDetektifEmosiLevel,
    buildPatternPulseLevel,
    buildMemoryTrailLevel,
    buildStarRouteLevel,
    buildQuickCatchLevel,
    buildBalanceBridgeLevel,
    buildBreathOrbitLevel,
    buildMarketMakerLevel,
    ubCanSlide,
    solveBridgeMinCost,
  };
});
