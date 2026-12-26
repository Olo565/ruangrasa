/* RuangRasa — Batch 5.3 Simulation Engines, 10 Snake Species, Bridge Physics, 7 Habitats, 8 Species & Minimarket Sim */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.RRGameSim = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  /* =========================================================================
     1. UNBLOCK PUZZLE — 3 Distinct World Material Themes
     ========================================================================= */
  const UNBLOCK_THEMES = {
    1: { key: 'wood',    name: 'Pelataran Kayu',  matLabel: 'Balok Kayu & Hutan',    gateLabel: 'Gerbang Taman' },
    2: { key: 'metal',   name: 'Gudang Besi',     matLabel: 'Baja Berpaku & Batu',   gateLabel: 'Pintu Bengkel' },
    3: { key: 'crystal', name: 'Gerbang Menara',  matLabel: 'Kristal & Energi',      gateLabel: 'Portal Cahaya' },
  };
  function getUnblockTheme(world) {
    return UNBLOCK_THEMES[Math.max(1, Math.min(3, Number(world) || 1))] || UNBLOCK_THEMES[1];
  }

  /* =========================================================================
     2. SNAKE — 10 Distinct Species Designs & Rich World Arena Renderer
     ========================================================================= */
  const SNAKE_SPECIES = [
    { id: 'hutan',   name: 'Ular Hutan',   head: '#4f7d52', bodyA: '#659666', bodyB: '#4b734e', belly: '#b9d4ad', eye: '#1a2b1d', pupil: '#f5e8b8', crest: '#9ac483', pattern: 'diamond', tail: 'point' },
    { id: 'daun',    name: 'Ular Daun',    head: '#639b56', bodyA: '#7fb86a', bodyB: '#538246', belly: '#d7ecc8', eye: '#1c3318', pupil: '#fff8d4', crest: '#b7e393', pattern: 'leaf',    tail: 'leaf' },
    { id: 'gurun',   name: 'Ular Gurun',   head: '#c48f52', bodyA: '#d9aa6b', bodyB: '#a6743d', belly: '#f2dfb8', eye: '#422c14', pupil: '#f5c242', crest: '#7d5022', pattern: 'chevron', tail: 'rattle' },
    { id: 'kristal', name: 'Ular Kristal', head: '#4e9ba6', bodyA: '#74c3cd', bodyB: '#3b7b85', belly: '#d7f4f7', eye: '#0f363d', pupil: '#ffffff', crest: '#bdf7ff', pattern: 'facet',   tail: 'prism' },
    { id: 'listrik', name: 'Ular Listrik', head: '#3d6399', bodyA: '#4e7ec2', bodyB: '#2d4b75', belly: '#ffe375', eye: '#182438', pupil: '#ffe96b', crest: '#ffd94a', pattern: 'bolt',    tail: 'bolt' },
    { id: 'malam',   name: 'Ular Malam',   head: '#3b3d63', bodyA: '#54578a', bodyB: '#303152', belly: '#a9add6', eye: '#18182e', pupil: '#f7df8d', crest: '#f5e4a4', pattern: 'star',    tail: 'crescent' },
    { id: 'api',     name: 'Ular Api',     head: '#c44d39', bodyA: '#e06b48', bodyB: '#9e3525', belly: '#ffcf7d', eye: '#3b150e', pupil: '#ffdd66', crest: '#ff9d3b', pattern: 'ember',   tail: 'flame' },
    { id: 'air',     name: 'Ular Air',     head: '#347fa0', bodyA: '#52a3c4', bodyB: '#276482', belly: '#cceef7', eye: '#112c38', pupil: '#d6faff', crest: '#9be0f5', pattern: 'wave',    tail: 'fin' },
    { id: 'mekanik', name: 'Ular Mekanik', head: '#6b7882', bodyA: '#8b99a3', bodyB: '#535f69', belly: '#d4a652', eye: '#262e33', pupil: '#72e6b0', crest: '#d99e3f', pattern: 'rivet',   tail: 'gear' },
    { id: 'aurora',  name: 'Ular Aurora',  head: '#6e80b8', bodyA: '#72bfae', bodyB: '#9f82c4', belly: '#f0f7e6', eye: '#232842', pupil: '#fff4b8', crest: '#99f0df', pattern: 'ribbon',  tail: 'ribbon' },
  ];

  function getSnakeSpecies(level, difficulty, world) {
    const lv = Math.max(1, Math.min(60, Number(level) || 1));
    const rank = { mudah: 0, sedang: 1, sulit: 2, ahli: 3 }[difficulty] ?? 0;
    const w = Number(world) || Math.ceil(lv / 20);
    const idx = ((lv - 1) + (w - 1) * 3 + rank) % SNAKE_SPECIES.length;
    return SNAKE_SPECIES[idx];
  }

  function drawSnakeArena(ctx, opts) {
    const {
      baseSize, N, cell, cfg, species, snake, obstacles, food, isBonus, dir, tickCount,
      hazardActive, hazardWarning, hitFlash,
    } = opts;

    // 1. World layered arena background
    const grad = ctx.createLinearGradient(0, 0, baseSize, baseSize);
    if (cfg.world === 1) { grad.addColorStop(0, '#233b28'); grad.addColorStop(1, '#182b1c'); }
    else if (cfg.world === 2) { grad.addColorStop(0, '#1c353a'); grad.addColorStop(1, '#14262b'); }
    else { grad.addColorStop(0, '#232538'); grad.addColorStop(1, '#171929'); }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, baseSize, baseSize);

    // Subtle tile checkers & environmental details
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if ((r + c) % 2 === 0) {
          ctx.fillStyle = cfg.world === 1 ? 'rgba(180,220,160,0.055)' : (cfg.world === 2 ? 'rgba(140,225,215,0.05)' : 'rgba(200,190,255,0.05)');
          ctx.fillRect(c * cell, r * cell, cell, cell);
        }
        const h = (r * 31 + c * 17 + cfg.level * 7) % 37;
        const cx = c * cell + cell * 0.5, cy = r * cell + cell * 0.5;
        if (h === 0) {
          if (cfg.world === 1) {
            // Tiny wildflower
            ctx.fillStyle = 'rgba(235,222,155,0.28)';
            ctx.beginPath(); ctx.arc(cx, cy, cell * 0.14, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = 'rgba(130,184,112,0.26)';
            ctx.beginPath(); ctx.arc(cx + 3, cy + 2, cell * 0.08, 0, Math.PI * 2); ctx.fill();
          } else if (cfg.world === 2) {
            // River ripple arc
            ctx.strokeStyle = 'rgba(148,224,220,0.2)';
            ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.arc(cx, cy, cell * 0.25, 0.2, Math.PI - 0.2); ctx.stroke();
          } else {
            // Starlight rune speck
            ctx.fillStyle = 'rgba(240,218,140,0.26)';
            ctx.beginPath(); ctx.arc(cx, cy, 1.8, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
    }

    // 2. Corner vegetation / crystal accents (non-blocking visual border cue)
    ctx.save();
    ctx.globalAlpha = 0.28;
    const cornerColor = cfg.world === 1 ? '#5e9158' : (cfg.world === 2 ? '#4ca09d' : '#7b74b0');
    ctx.fillStyle = cornerColor;
    [[0, 0], [baseSize, 0], [0, baseSize], [baseSize, baseSize]].forEach(([x, y]) => {
      ctx.beginPath(); ctx.arc(x, y, cell * 0.72, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();

    // 3. Horizontal wrap portal rings (World 2 & 3)
    if (cfg.wrapHorizontal) {
      const pulse = 0.35 + 0.2 * Math.sin(tickCount * 0.6);
      ctx.fillStyle = `rgba(116, 224, 212, ${pulse.toFixed(2)})`;
      ctx.fillRect(0, 0, 4, baseSize);
      ctx.fillRect(baseSize - 4, 0, 4, baseSize);
      for (let py = cell * 1.5; py < baseSize; py += cell * 3) {
        ctx.fillStyle = `rgba(220, 255, 250, ${(pulse * 0.85).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(2, py, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(baseSize - 2, py, 2.5, 0, Math.PI * 2); ctx.fill();
      }
    }

    // 4. World 3 moving energy gate hazard with clear warning telegraph
    if (cfg.movingHazard && (hazardActive || hazardWarning)) {
      const gx = 5 * cell + 2, gy = cfg.hazardRow * cell + 3, gw = 6 * cell - 4, gh = cell - 6;
      ctx.fillStyle = hazardActive ? 'rgba(224, 98, 72, 0.88)' : 'rgba(235, 190, 92, 0.32)';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(gx, gy, gw, gh, 6); else ctx.rect(gx, gy, gw, gh);
      ctx.fill();
      if (hazardActive) {
        ctx.strokeStyle = '#ffdf9e';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    }

    // 5. World-specific obstacles
    obstacles.forEach((rock) => {
      const rx = rock.x * cell, ry = rock.y * cell;
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(rx + 3, ry + 4, cell - 4, cell - 4, 5); else ctx.rect(rx + 3, ry + 4, cell - 4, cell - 4);
      ctx.fill();
      ctx.fillStyle = cfg.world === 1 ? '#8a745f' : (cfg.world === 2 ? '#597478' : '#5f5b7d');
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(rx + 2, ry + 2, cell - 4, cell - 4, 5); else ctx.rect(rx + 2, ry + 2, cell - 4, cell - 4);
      ctx.fill();
      ctx.fillStyle = cfg.world === 1 ? '#729c68' : (cfg.world === 2 ? '#8ed4cc' : '#b8a8f0');
      ctx.beginPath(); ctx.arc(rx + cell * 0.36, ry + cell * 0.34, cell * 0.17, 0, Math.PI * 2); ctx.fill();
    });

    // 6. Food / Bonus Golden Fruit with gentle bob & halo
    const fx = food.x * cell + cell / 2;
    const fy = food.y * cell + cell / 2 + Math.sin(tickCount * 0.7) * 1.4;
    if (isBonus) {
      ctx.fillStyle = 'rgba(245, 206, 86, 0.25)';
      ctx.beginPath(); ctx.arc(fx, fy, cell * 0.56, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.ellipse(fx, food.y * cell + cell * 0.82, cell * 0.28, cell * 0.11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = isBonus ? '#f2c94c' : '#e07a42';
    ctx.beginPath(); ctx.arc(fx, fy, cell * (isBonus ? 0.38 : 0.33), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff5c8';
    ctx.beginPath(); ctx.arc(fx - cell * 0.1, fy - cell * 0.12, cell * 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7db073';
    ctx.beginPath(); ctx.ellipse(fx + cell * 0.09, fy - cell * 0.33, cell * 0.14, cell * 0.08, -0.5, 0, Math.PI * 2); ctx.fill();

    // 7. Distinct species snake body (draw tail → head so head sits cleanly on top)
    for (let i = snake.length - 1; i >= 0; i--) {
      const seg = snake[i];
      const cx = seg.x * cell + cell / 2;
      const cy = seg.y * cell + cell / 2;
      const isHead = i === 0;
      const isTail = i === snake.length - 1 && snake.length > 1;
      const segR = isHead ? cell * 0.45 : (isTail ? cell * 0.3 : cell * 0.4);

      // Contact shadow
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath(); ctx.ellipse(cx, cy + 2.5, segR, segR * 0.82, 0, 0, Math.PI * 2); ctx.fill();

      // Tail distinctive silhouette
      if (isTail) {
        const prev = snake[i - 1];
        const tx = Math.atan2(seg.y - prev.y, seg.x - prev.x);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(tx);
        ctx.fillStyle = species.crest;
        if (species.tail === 'leaf') {
          ctx.beginPath(); ctx.ellipse(4, 0, cell * 0.34, cell * 0.18, 0, 0, Math.PI * 2); ctx.fill();
        } else if (species.tail === 'flame') {
          ctx.beginPath(); ctx.moveTo(-4, -5); ctx.lineTo(10, 0); ctx.lineTo(-4, 5); ctx.closePath(); ctx.fill();
        } else if (species.tail === 'rattle') {
          ctx.fillStyle = species.bodyB; ctx.fillRect(-3, -4, 5, 8);
          ctx.fillStyle = species.crest; ctx.beginPath(); ctx.arc(5, 0, 3.5, 0, Math.PI * 2); ctx.fill();
        } else if (species.tail === 'fin' || species.tail === 'ribbon') {
          ctx.beginPath(); ctx.moveTo(-3, -2); ctx.lineTo(10, -7); ctx.lineTo(6, 0); ctx.lineTo(10, 7); ctx.lineTo(-3, 2); ctx.closePath(); ctx.fill();
        } else if (species.tail === 'gear') {
          ctx.beginPath(); ctx.arc(2, 0, 5.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#262e33'; ctx.beginPath(); ctx.arc(2, 0, 2.1, 0, Math.PI * 2); ctx.fill();
        } else if (species.tail === 'bolt') {
          ctx.beginPath(); ctx.moveTo(-4, -4); ctx.lineTo(4, -1); ctx.lineTo(0, 2); ctx.lineTo(10, 5); ctx.lineTo(-2, 4); ctx.closePath(); ctx.fill();
        } else {
          ctx.beginPath(); ctx.moveTo(-3, -5); ctx.lineTo(9, 0); ctx.lineTo(-3, 5); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }

      // Main segment body shape
      ctx.fillStyle = isHead ? species.head : (i % 2 === 0 ? species.bodyA : species.bodyB);
      if (species.id === 'kristal' || species.id === 'mekanik') {
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(cx - segR, cy - segR, segR * 2, segR * 2, species.id === 'kristal' ? 3 : 4);
        else ctx.rect(cx - segR, cy - segR, segR * 2, segR * 2);
        ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(cx, cy, segR, 0, Math.PI * 2); ctx.fill();
      }

      // Body pattern marks (distinct per species)
      if (!isHead && !isTail) {
        ctx.fillStyle = species.belly;
        ctx.globalAlpha = 0.72;
        if (species.pattern === 'diamond' || species.pattern === 'facet') {
          ctx.beginPath(); ctx.moveTo(cx, cy - 3.5); ctx.lineTo(cx + 3.5, cy); ctx.lineTo(cx, cy + 3.5); ctx.lineTo(cx - 3.5, cy); ctx.closePath(); ctx.fill();
        } else if (species.pattern === 'bolt' || species.pattern === 'chevron') {
          ctx.fillRect(cx - 4, cy - 1.5, 8, 3);
        } else if (species.pattern === 'star' || species.pattern === 'ember') {
          ctx.beginPath(); ctx.arc(cx, cy, 2.3, 0, Math.PI * 2); ctx.fill();
        } else if (species.pattern === 'rivet') {
          ctx.beginPath(); ctx.arc(cx - 3, cy - 3, 1.3, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(cx + 3, cy + 3, 1.3, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.beginPath(); ctx.ellipse(cx, cy, 4.2, 2.1, i * 0.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      // Head silhouette, crest, flickering tongue & expressive tracking eyes
      if (isHead) {
        const ang = Math.atan2(dir.y, dir.x);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        // Tongue flick every ~5 ticks
        if (tickCount % 6 === 0 || tickCount % 6 === 1) {
          ctx.strokeStyle = '#e05858';
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(segR * 0.7, 0); ctx.lineTo(segR + 5, 0); ctx.lineTo(segR + 8, -2.5); ctx.moveTo(segR + 5, 0); ctx.lineTo(segR + 8, 2.5); ctx.stroke();
        }
        // Species head crest/horns
        ctx.fillStyle = species.crest;
        if (species.id === 'gurun' || species.id === 'api') {
          ctx.beginPath(); ctx.moveTo(-4, -segR * 0.7); ctx.lineTo(-10, -segR * 1.15); ctx.lineTo(-2, -segR * 0.25); ctx.fill();
          ctx.beginPath(); ctx.moveTo(-4, segR * 0.7); ctx.lineTo(-10, segR * 1.15); ctx.lineTo(-2, segR * 0.25); ctx.fill();
        } else if (species.id === 'malam') {
          ctx.beginPath(); ctx.arc(-2, 0, 3.2, 0, Math.PI * 2); ctx.fill();
        } else if (species.id === 'daun' || species.id === 'kristal') {
          ctx.beginPath(); ctx.moveTo(-2, -segR); ctx.lineTo(-9, 0); ctx.lineTo(-2, segR); ctx.lineTo(-4, 0); ctx.closePath(); ctx.fill();
        }
        // Eyes
        if (species.id === 'mekanik') {
          ctx.fillStyle = species.pupil;
          ctx.fillRect(1, -5.5, 5, 11);
          ctx.fillStyle = species.eye;
          ctx.fillRect(2, -4, 3, 2.5); ctx.fillRect(2, 1.5, 3, 2.5);
        } else {
          ctx.fillStyle = '#fffef8';
          ctx.beginPath(); ctx.arc(2.5, -4.1, 3.1, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(2.5, 4.1, 3.1, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = species.eye;
          ctx.beginPath(); ctx.arc(3.5, -4.1, 1.7, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(3.5, 4.1, 1.7, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = species.pupil;
          ctx.beginPath(); ctx.arc(4, -4.5, 0.8, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(4, 3.7, 0.8, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
    }

    if (hitFlash) {
      ctx.fillStyle = 'rgba(220, 72, 62, 0.34)';
      ctx.fillRect(0, 0, baseSize, baseSize);
    }
  }

  /* =========================================================================
     3. BALANCE BRIDGE — Real Engineering Simulation, Economy & SVG Scene
     ========================================================================= */
  const BRIDGE_MATERIALS = {
    wood:   { id: 'wood',   label: 'Kayu',  cost: 2, selfCap: 3, adjCap: 1, color: '#a8703f', stroke: '#5f3b1e', note: 'Hemat biaya, ideal untuk bentang ringan.' },
    bamboo: { id: 'bamboo', label: 'Bambu', cost: 3, selfCap: 3, adjCap: 2, color: '#619152', stroke: '#325228', note: 'Lentur, menyalurkan +2 ke bentang kiri/kanan.' },
    steel:  { id: 'steel',  label: 'Baja',  cost: 4, selfCap: 5, adjCap: 2, color: '#586d7d', stroke: '#2c3d4a', note: 'Terkuat, menahan beban puncak & angin.' },
  };
  const BRIDGE_VEHICLES = [
    { id: 'sedan',  label: 'Mobil Penjelajah', color: '#4c7b5c', accent: '#dce8d9', wheelOffsets: [12, 42], w: 54 },
    { id: 'timber', label: 'Truk Kayu',        color: '#b07a45', accent: '#f0e1c4', wheelOffsets: [12, 48], w: 62 },
    { id: 'bus',    label: 'Bus Wisata',       color: '#4f7a99', accent: '#d8edf5', wheelOffsets: [14, 52], w: 68 },
    { id: 'heavy',  label: 'Truk Logistik',    color: '#9c5244', accent: '#f5dfd5', wheelOffsets: [12, 34, 56], w: 68 },
  ];

  function getBridgeMeta(cfg) {
    const lv = Number(cfg.level) || 1;
    const w = Number(cfg.world) || 1;
    const vIdx = cfg.boss ? 3 : ((w - 1) + (lv % 2)) % 4;
    const vehicle = BRIDGE_VEHICLES[vIdx];
    const bankXLeft = 78;
    const bankXRight = 562;
    const deckY = 148;
    const spanW = (bankXRight - bankXLeft) / cfg.spanCount;
    return {
      deckY,
      bankXLeft,
      bankXRight,
      spanW,
      totalW: 640,
      totalH: 268,
      vehicle,
      riverColor: w === 1 ? '#5f9ea0' : (w === 2 ? '#4d7c8a' : '#4a6275'),
      skyTop: w === 1 ? '#e8f3e4' : (w === 2 ? '#dde9ec' : '#f2dfcc'),
      skyBot: w === 1 ? '#cde0cb' : (w === 2 ? '#bdd0d6' : '#dbb898'),
      windLabel: cfg.windPenalty ? 'Hembusan angin +1 beban tengah' : (cfg.fragileIndices?.length ? 'Ruas rapuh −1 kapasitas' : 'Aliran sungai tenang'),
    };
  }

  function evaluateBridge(cfg, supports) {
    const fragile = new Set(cfg.fragileIndices || []);
    const caps = cfg.loads.map((_, i) => {
      const mat = supports[i] ? BRIDGE_MATERIALS[supports[i]] : null;
      let s = mat ? mat.selfCap : 0;
      if (i > 0 && supports[i - 1]) s += BRIDGE_MATERIALS[supports[i - 1]].adjCap;
      if (i < cfg.spanCount - 1 && supports[i + 1]) s += BRIDGE_MATERIALS[supports[i + 1]].adjCap;
      if (fragile.has(i)) s -= 1;
      return s;
    });
    const spent = supports.reduce((sum, m) => sum + (m && BRIDGE_MATERIALS[m] ? BRIDGE_MATERIALS[m].cost : 0), 0);
    const safetyFactors = caps.map((c, i) => (cfg.loads[i] > 0 ? Number((c / cfg.loads[i]).toFixed(2)) : 1));
    const weakIndex = caps.findIndex((c, i) => c < cfg.loads[i]);
    return { caps, safetyFactors, spent, weakIndex, ok: weakIndex === -1 && spent <= cfg.budget };
  }

  function renderBridgeVehicleSvg(vehicle, xCenter, deckY, angleDeg, wheelRot) {
    const w = vehicle.w;
    const x0 = -w / 2;
    const wheelR = 6.5;
    const bodyY = -wheelR - 18;
    const wheels = vehicle.wheelOffsets.map((wx) =>
      '<g transform="translate(' + (x0 + wx) + ' ' + (-wheelR) + ') rotate(' + (wheelRot || 0) + ')">' +
      '<circle r="' + wheelR + '" fill="#262e29" stroke="#181d1a" stroke-width="1.2"/>' +
      '<circle r="2.6" fill="#d9dfd8"/><line x1="-4" y1="0" x2="4" y2="0" stroke="#9aa39a" stroke-width="1.2"/></g>'
    ).join('');
    let body = '';
    if (vehicle.id === 'sedan') {
      body = '<path d="M' + (x0 + 4) + ' ' + (-wheelR) + ' L' + (x0 + 4) + ' ' + (bodyY + 8) + ' L' + (x0 + 14) + ' ' + (bodyY) + ' L' + (x0 + 36) + ' ' + (bodyY) + ' L' + (x0 + 48) + ' ' + (bodyY + 8) + ' L' + (x0 + w - 2) + ' ' + (bodyY + 9) + ' L' + (x0 + w - 2) + ' ' + (-wheelR) + ' Z" fill="' + vehicle.color + '" stroke="#223629" stroke-width="1.6"/>' +
        '<rect x="' + (x0 + 16) + '" y="' + (bodyY + 3) + '" width="18" height="6" rx="2" fill="' + vehicle.accent + '"/>';
    } else if (vehicle.id === 'bus') {
      body = '<rect x="' + (x0 + 2) + '" y="' + (bodyY - 4) + '" width="' + (w - 4) + '" height="22" rx="4" fill="' + vehicle.color + '" stroke="#223644" stroke-width="1.6"/>' +
        '<rect x="' + (x0 + 8) + '" y="' + (bodyY) + '" width="12" height="7" rx="1.5" fill="' + vehicle.accent + '"/>' +
        '<rect x="' + (x0 + 24) + '" y="' + (bodyY) + '" width="12" height="7" rx="1.5" fill="' + vehicle.accent + '"/>' +
        '<rect x="' + (x0 + 40) + '" y="' + (bodyY) + '" width="18" height="8" rx="1.5" fill="' + vehicle.accent + '"/>';
    } else {
      body = '<rect x="' + (x0 + 2) + '" y="' + (bodyY - 4) + '" width="' + (w - 22) + '" height="20" rx="2" fill="' + vehicle.color + '" stroke="#3b2618" stroke-width="1.6"/>' +
        '<path d="M' + (x0 + w - 19) + ' ' + (bodyY + 3) + ' L' + (x0 + w - 8) + ' ' + (bodyY + 3) + ' L' + (x0 + w - 2) + ' ' + (bodyY + 10) + ' L' + (x0 + w - 2) + ' ' + (-wheelR) + ' L' + (x0 + w - 19) + ' ' + (-wheelR) + ' Z" fill="#465e4b" stroke="#243328" stroke-width="1.6"/>' +
        '<rect x="' + (x0 + w - 16) + '" y="' + (bodyY + 5) + '" width="8" height="5" rx="1" fill="' + vehicle.accent + '"/>';
    }
    // Wheels sit flush at y = 0 (deckY)!
    return '<g class="rr-bb-vehicle" transform="translate(' + xCenter.toFixed(1) + ' ' + deckY.toFixed(1) + ') rotate(' + (angleDeg || 0).toFixed(1) + ')">' +
      body + '<circle cx="' + (x0 + w - 3) + '" cy="' + (bodyY + 13) + '" r="2.2" fill="#ffe991"/>' + wheels + '</g>';
  }

  function renderBridgeSvg(cfg, supports, meta, simState) {
    const evalRes = evaluateBridge(cfg, supports);
    const { deckY, bankXLeft, bankXRight, spanW, totalW, totalH } = meta;
    const fragile = new Set(cfg.fragileIndices || []);
    const activeIdx = simState?.activeSpan ?? -1;
    const brokenIdx = simState?.brokenSpan ?? -1;
    const truckX = simState?.truckX ?? 42;
    const truckRot = simState?.truckRot ?? 0;
    const wheelRot = simState?.wheelRot ?? 0;
    const truckFlex = simState?.truckFlex ?? 0;

    // Span beams & trusses
    const spansSvg = [];
    for (let i = 0; i < cfg.spanCount; i++) {
      const x1 = bankXLeft + i * spanW;
      const x2 = x1 + spanW;
      const mat = supports[i];
      const cap = evalRes.caps[i];
      const load = cfg.loads[i];
      const ok = cap >= load;
      const isFrag = fragile.has(i);
      const flex = brokenIdx === i ? 24 : (activeIdx === i ? Math.min(8, Math.max(2, (load / Math.max(1, cap)) * 5)) : 0);
      const rot = brokenIdx === i ? 12 : 0;
      const tx = brokenIdx === i ? `translate(${x1} ${deckY}) rotate(${rot}) translate(${-x1} ${-deckY})` : '';

      let truss = '';
      if (mat === 'wood') {
        truss = `<rect x="${x1}" y="${deckY}" width="${spanW}" height="10" rx="2" fill="#a8703f" stroke="#5c3a1d" stroke-width="1.5"/>` +
          `<line x1="${x1 + 4}" y1="${deckY + 10}" x2="${x1 + spanW * 0.5}" y2="${deckY + 34}" stroke="#87552d" stroke-width="4.5"/>` +
          `<line x1="${x2 - 4}" y1="${deckY + 10}" x2="${x1 + spanW * 0.5}" y2="${deckY + 34}" stroke="#87552d" stroke-width="4.5"/>` +
          `<line x1="${x1 + 12}" y1="${deckY + 26}" x2="${x2 - 12}" y2="${deckY + 26}" stroke="#5c3a1d" stroke-width="3"/>`;
      } else if (mat === 'bamboo') {
        truss = `<rect x="${x1}" y="${deckY}" width="${spanW}" height="9" rx="3" fill="#689c57" stroke="#315227" stroke-width="1.5"/>` +
          `<path d="M${x1 + 2} ${deckY + 36} Q${x1 + spanW * 0.5} ${deckY - 2} ${x2 - 2} ${deckY + 36}" fill="none" stroke="#4f8040" stroke-width="5"/>` +
          `<line x1="${x1 + spanW * 0.5}" y1="${deckY + 9}" x2="${x1 + spanW * 0.5}" y2="${deckY + 18}" stroke="#315227" stroke-width="2.5"/>`;
      } else if (mat === 'steel') {
        truss = `<rect x="${x1}" y="${deckY}" width="${spanW}" height="11" rx="1.5" fill="#5b7282" stroke="#283845" stroke-width="1.6"/>` +
          `<path d="M${x1 + 3} ${deckY + 36} L${x1 + spanW * 0.25} ${deckY + 10} L${x1 + spanW * 0.5} ${deckY + 36} L${x1 + spanW * 0.75} ${deckY + 10} L${x2 - 3} ${deckY + 36}" fill="none" stroke="#3e5363" stroke-width="4" stroke-linejoin="round"/>` +
          `<line x1="${x1 + 2}" y1="${deckY + 36}" x2="${x2 - 2}" y2="${deckY + 36}" stroke="#283845" stroke-width="3"/>`;
      } else {
        // Unbuilt blueprint dashed deck gap
        truss = `<rect x="${x1 + 3}" y="${deckY}" width="${spanW - 6}" height="10" rx="3" fill="rgba(255,253,246,0.38)" stroke="#fffdf6" stroke-dasharray="6 4" stroke-width="1.8"/>` +
          `<text x="${x1 + spanW * 0.5}" y="${deckY + 31}" text-anchor="middle" fill="#fffdf6" font-size="16" font-weight="800">+</text>`;
      }

      const badgeColor = ok ? '#2f6e3f' : (mat ? '#a84232' : '#576359');
      spansSvg.push(
        `<g class="rr-bb-span${brokenIdx === i ? ' is-broken' : ''}" data-span="${i}" transform="translate(0 ${flex})">` +
        `<g transform="${tx}">${truss}` +
        (isFrag ? `<line x1="${x1 + 6}" y1="${deckY + 5}" x2="${x2 - 6}" y2="${deckY + 5}" stroke="#c94c42" stroke-width="2" stroke-dasharray="4 3"/>` : '') +
        // Clickable hit target overlay per span
        `<rect x="${x1 + 1}" y="${deckY - 52}" width="${spanW - 2}" height="96" fill="transparent" class="rr-bb-hit"/>` +
        // Clean label pill above span showing load & capacity
        `<rect x="${x1 + spanW * 0.5 - 30}" y="${deckY - 46}" width="60" height="30" rx="6" fill="#fffdf6" stroke="${badgeColor}" stroke-width="1.6"/>` +
        `<text x="${x1 + spanW * 0.5}" y="${deckY - 33}" text-anchor="middle" fill="#29382b" font-size="9.5" font-weight="800">Beban ${load}${isFrag ? '!' : ''}</text>` +
        `<text x="${x1 + spanW * 0.5}" y="${deckY - 21}" text-anchor="middle" fill="${badgeColor}" font-size="9.5" font-weight="800">Kuat ${cap}</text>` +
        `</g></g>`
      );
    }

    // Concrete piers emerging from the water under each interior junction
    const piers = [];
    for (let i = 1; i < cfg.spanCount; i++) {
      const px = bankXLeft + i * spanW;
      piers.push(`<rect x="${px - 5}" y="${deckY + 34}" width="10" height="${totalH - deckY}" rx="2" fill="#8f8c82" stroke="#5d5a52" stroke-width="1.2"/>`);
      piers.push(`<rect x="${px - 8}" y="${deckY + 30}" width="16" height="7" rx="2" fill="#aba69b" stroke="#5d5a52" stroke-width="1"/>`);
    }

    // Splash effect when bridge fails
    const splashSvg = brokenIdx >= 0
      ? `<g fill="#eaf8fa" opacity="0.9"><circle cx="${(bankXLeft + (brokenIdx + 0.5) * spanW).toFixed(0)}" cy="212" r="10"/><circle cx="${(bankXLeft + (brokenIdx + 0.5) * spanW - 16).toFixed(0)}" cy="220" r="6"/><circle cx="${(bankXLeft + (brokenIdx + 0.5) * spanW + 16).toFixed(0)}" cy="218" r="7"/></g>`
      : '';

    return (
      `<svg class="rr-bb-svg" viewBox="0 0 ${totalW} ${totalH}" role="img" aria-label="Simulasi jembatan ${cfg.spanCount} bentang di atas sungai">` +
      `<defs><linearGradient id="bbSky-${cfg.world}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${meta.skyTop}"/><stop offset="100%" stop-color="${meta.skyBot}"/></linearGradient></defs>` +
      `<rect width="${totalW}" height="${totalH}" fill="url(#bbSky-${cfg.world})"/>` +
      `<circle cx="105" cy="48" r="24" fill="#fff6d4" opacity="0.82"/>` +
      `<path d="M0 132 Q120 76 260 118 T520 96 T640 120 V268 H0 Z" fill="rgba(96,128,99,0.24)"/>` +
      // River water body & ripples
      `<rect x="0" y="206" width="${totalW}" height="62" fill="${meta.riverColor}"/>` +
      `<path d="M0 218 Q40 212 80 218 T160 218 T240 218 T320 218 T400 218 T480 218 T560 218 T640 218" fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="2" class="rr-anim-wave"/>` +
      `<path d="M0 238 Q50 233 100 238 T200 238 T300 238 T400 238 T500 238 T600 238 T640 238" fill="none" stroke="rgba(255,255,255,0.24)" stroke-width="1.6"/>` +
      // Left & Right riverbanks/cliffs + solid road approaches aligned to deckY
      `<path d="M0 ${deckY} H${bankXLeft} V268 H0 Z" fill="#6f8c64" stroke="#3c5236" stroke-width="1.5"/>` +
      `<path d="M${bankXRight} ${deckY} H${totalW} V268 H${bankXRight} Z" fill="#6f8c64" stroke="#3c5236" stroke-width="1.5"/>` +
      `<rect x="0" y="${deckY}" width="${bankXLeft}" height="12" fill="#5e5c57"/>` +
      `<rect x="${bankXRight}" y="${deckY}" width="${totalW - bankXRight}" height="12" fill="#5e5c57"/>` +
      `<rect x="${bankXLeft - 10}" y="${deckY + 12}" width="12" height="124" rx="2" fill="#8f8c82"/>` +
      `<rect x="${bankXRight - 2}" y="${deckY + 12}" width="12" height="124" rx="2" fill="#8f8c82"/>` +
      // Start & Goal flags on banks
      `<line x1="22" y1="${deckY}" x2="22" y2="${deckY - 34}" stroke="#314634" stroke-width="2.5"/><polygon points="22,${deckY - 34} 40,${deckY - 27} 22,${deckY - 20}" fill="#4d8559"/>` +
      `<line x1="612" y1="${deckY}" x2="612" y2="${deckY - 34}" stroke="#314634" stroke-width="2.5"/><polygon points="612,${deckY - 34} 632,${deckY - 27} 612,${deckY - 20}" fill="#d69c38"/>` +
      `<text x="14" y="${deckY + 34}" fill="#f7f2e3" font-size="10" font-weight="800">MULAI</text>` +
      `<text x="576" y="${deckY + 34}" fill="#f7f2e3" font-size="10" font-weight="800">TUJUAN</text>` +
      piers.join('') +
      spansSvg.join('') +
      splashSvg +
      renderBridgeVehicleSvg(meta.vehicle, truckX, deckY + truckFlex, truckRot, wheelRot) +
      `</svg>`
    );
  }

  /* =========================================================================
     4. WILDLIFE RESCUE — 7 Layered Habitats + 8 Detailed Animated SVG Species
     ========================================================================= */
  const WILDLIFE_HABITATS = [
    { id: 'tropical-forest', label: 'Hutan Tropis' },
    { id: 'forest-corridor', label: 'Koridor Hutan' },
    { id: 'riverbank',       label: 'Tepi Sungai' },
    { id: 'swamp',           label: 'Rawa Bakau' },
    { id: 'grassland',       label: 'Padang Rumput' },
    { id: 'coastal',         label: 'Habitat Pesisir' },
    { id: 'conservation',    label: 'Area Konservasi' },
  ];

  function getHabitatKind(place, world) {
    const p = String(place || '').toLowerCase();
    if (p.includes('sungai') || p.includes('kolam')) return 'riverbank';
    if (p.includes('muara') || p.includes('bakau')) return 'swamp';
    if (p.includes('koridor')) return 'forest-corridor';
    if (p.includes('hutan')) return 'tropical-forest';
    if (p.includes('taman') || p.includes('kebun') || p.includes('halaman')) return world === 1 ? 'grassland' : 'conservation';
    if (p.includes('pesisir') || p.includes('pantai')) return 'coastal';
    return WILDLIFE_HABITATS[((Number(world) || 1) * 2) % WILDLIFE_HABITATS.length].id;
  }

  function getSpeciesKind(animal) {
    const a = String(animal || '').toLowerCase();
    if (a.includes('landak')) return 'hedgehog';
    if (a.includes('orangutan') || a.includes('lutung')) return 'orangutan';
    if (a.includes('burung') || a.includes('bangau') || a.includes('elang') || a.includes('kelelawar')) return 'bird';
    if (a.includes('rusa') || a.includes('kucing')) return 'deer';
    if (a.includes('trenggiling') || a.includes('biawak') || a.includes('musang')) return 'pangolin';
    if (a.includes('beruang') || a.includes('kukang')) return 'sunbear';
    if (a.includes('kura')) return 'turtle';
    if (a.includes('berang') || a.includes('air')) return 'otter';
    return 'deer';
  }

  function renderSpeciesSvg(kind, mood) {
    const cls = 'rr-wr-animal rr-wr-mood-' + (mood || 'wary');
    const body = {
      hedgehog: `<ellipse cx="44" cy="48" rx="22" ry="15" fill="#705846"/>` +
        `<path d="M22 44 L18 34 L27 36 L27 26 L36 31 L42 22 L48 31 L56 26 L56 36 L64 38 L62 46 Z" fill="#4f3b2e"/>` +
        `<circle cx="62" cy="49" r="9" fill="#d9be9e"/><circle cx="65" cy="47" r="2" fill="#211d1a"/><circle cx="71" cy="50" r="2.2" fill="#261f1b"/>` +
        `<ellipse cx="34" cy="61" rx="5" ry="3" fill="#4f3b2e"/><ellipse cx="52" cy="61" rx="5" ry="3" fill="#4f3b2e"/>`,
      orangutan: `<circle cx="44" cy="24" r="13" fill="#b85b35"/><circle cx="44" cy="27" r="8.5" fill="#e6b292"/>` +
        `<ellipse cx="44" cy="47" rx="16" ry="16" fill="#a84e2b"/>` +
        `<path d="M30 40 Q14 48 18 62 M58 40 Q74 48 70 62" stroke="#994424" stroke-width="7" stroke-linecap="round" fill="none"/>` +
        `<circle cx="40.5" cy="25" r="1.9" fill="#241c17"/><circle cx="47.5" cy="25" r="1.9" fill="#241c17"/>` +
        `<path d="M40 31 Q44 33 48 31" stroke="#6b341c" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
      bird: `<ellipse cx="40" cy="44" rx="18" ry="13" fill="#4c7a78"/>` +
        `<path d="M22 44 Q14 34 8 38 L18 50 Z" fill="#325958"/>` +
        `<path d="M30 42 Q44 30 50 44 Q38 52 30 42 Z" fill="#77aba6" class="rr-wr-wing"/>` +
        `<circle cx="56" cy="30" r="9.5" fill="#4c7a78"/><circle cx="59" cy="28" r="1.8" fill="#1e2424"/>` +
        `<polygon points="64,28 76,31 64,34" fill="#d99a36"/>` +
        `<line x1="36" y1="56" x2="34" y2="66" stroke="#b57c2d" stroke-width="2.5"/><line x1="46" y1="56" x2="48" y2="66" stroke="#b57c2d" stroke-width="2.5"/>`,
      deer: `<path d="M26 42 Q44 34 58 42 L58 56 H26 Z" fill="#b08054"/>` +
        `<ellipse cx="42" cy="48" rx="18" ry="11" fill="#b8895c"/>` +
        `<line x1="30" y1="56" x2="29" y2="68" stroke="#855a36" stroke-width="3.6" stroke-linecap="round"/><line x1="54" y1="56" x2="55" y2="68" stroke="#855a36" stroke-width="3.6" stroke-linecap="round"/>` +
        `<rect x="52" y="25" width="9" height="20" rx="4" fill="#b8895c"/>` +
        `<ellipse cx="62" cy="24" rx="10" ry="7" fill="#c29366"/><circle cx="65" cy="22" r="1.8" fill="#241c14"/>` +
        `<path d="M56 18 L52 7 M56 13 L60 9 M62 17 L64 8" stroke="#6d4c30" stroke-width="2.2" fill="none" stroke-linecap="round"/>` +
        `<circle cx="34" cy="46" r="2" fill="#f7ebd2"/><circle cx="42" cy="44" r="1.8" fill="#f7ebd2"/><circle cx="48" cy="47" r="1.7" fill="#f7ebd2"/>`,
      pangolin: `<path d="M12 52 Q26 28 54 36 L68 48 L56 54 H20 Z" fill="#7d6d5c"/>` +
        `<path d="M22 44 L30 35 L36 45 L44 36 L50 46 L58 39" stroke="#d9cbb8" stroke-width="2" fill="none"/>` +
        `<path d="M14 52 Q4 50 6 58 L20 55 Z" fill="#5f5244"/>` +
        `<ellipse cx="67" cy="48" rx="8" ry="5" fill="#9c8976"/><circle cx="69" cy="47" r="1.7" fill="#241d17"/>` +
        `<rect x="30" y="54" width="6" height="9" rx="2.5" fill="#5f5244"/><rect x="48" y="54" width="6" height="9" rx="2.5" fill="#5f5244"/>`,
      sunbear: `<ellipse cx="42" cy="48" rx="20" ry="16" fill="#323836"/>` +
        `<path d="M46 42 Q54 50 62 42" stroke="#e6ba55" stroke-width="4" fill="none" stroke-linecap="round"/>` +
        `<circle cx="58" cy="30" r="12" fill="#323836"/><circle cx="50" cy="21" r="4" fill="#323836"/><circle cx="66" cy="21" r="4" fill="#323836"/>` +
        `<ellipse cx="62" cy="33" rx="6" ry="4.5" fill="#d9b282"/><circle cx="59" cy="28" r="1.8" fill="#fff"/><circle cx="66" cy="28" r="1.8" fill="#fff"/>` +
        `<ellipse cx="30" cy="62" rx="6" ry="4" fill="#242927"/><ellipse cx="52" cy="62" rx="6" ry="4" fill="#242927"/>`,
      turtle: `<path d="M18 50 Q42 18 66 50 Z" fill="#5b7f52" stroke="#314f2a" stroke-width="2.2"/>` +
        `<path d="M30 48 L36 33 L48 33 L54 48 M36 33 L42 26 L48 33" fill="none" stroke="#a6c493" stroke-width="2"/>` +
        `<ellipse cx="70" cy="48" rx="8" ry="6" fill="#7c9e6c"/><circle cx="72" cy="46" r="1.7" fill="#1e2b1d"/>` +
        `<ellipse cx="26" cy="56" rx="7" ry="4" fill="#6d8f5d"/><ellipse cx="56" cy="56" rx="7" ry="4" fill="#6d8f5d"/>`,
      otter: `<path d="M12 50 Q28 32 56 42 L68 46 L56 54 H16 Z" fill="#7d5c45"/>` +
        `<ellipse cx="44" cy="49" rx="18" ry="10" fill="#8d6a51"/><ellipse cx="44" cy="52" rx="13" ry="5" fill="#cbb094"/>` +
        `<circle cx="62" cy="41" r="9.5" fill="#8d6a51"/><circle cx="64" cy="39" r="1.8" fill="#211812"/><circle cx="69" cy="43" r="1.8" fill="#2a1d14"/>` +
        `<path d="M12 50 Q2 44 4 56 Z" fill="#6b4e3a"/>`,
    }[kind] || '';
    return `<svg class="${cls}" viewBox="0 0 84 74" role="img" aria-label="Ilustrasi satwa ${kind}"><ellipse cx="42" cy="67" rx="26" ry="5" fill="rgba(26,42,28,0.22)"/>${body}</svg>`;
  }

  function renderHabitatSvg(habitatKind, world, flags) {
    const f = flags || {};
    const palettes = {
      'tropical-forest': ['#dbeed6', '#8cb582', '#3d6941', '#27472b'],
      'forest-corridor': ['#e8f0df', '#aac495', '#5a804f', '#344f30'],
      'riverbank':       ['#e4f1f0', '#97c2c4', '#4d8287', '#2c5457'],
      'swamp':           ['#e2ece4', '#92ada0', '#4d6f62', '#2b4239'],
      'grassland':       ['#f2efd8', '#c6d197', '#7f9452', '#4c5c2f'],
      'coastal':         ['#e6f2f5', '#a9d0db', '#6f9c9f', '#d4be8e'],
      'conservation':    ['#eaf2e6', '#a4c49c', '#4e7552', '#2d4732'],
    };
    const [sky, far, mid, deep] = palettes[habitatKind] || palettes['tropical-forest'];
    const securedOverlay = f.secured
      ? `<g class="rr-wr-rope"><path d="M162 152 Q240 162 320 152 T478 152" fill="none" stroke="#e09f3e" stroke-width="2.5" stroke-dasharray="7 5"/>` +
        `<rect x="158" y="138" width="8" height="20" rx="2" fill="#d96a36"/><rect x="474" y="138" width="8" height="20" rx="2" fill="#d96a36"/></g>`
      : '';
    const noiseOverlay = (!f.quieted)
      ? `<g class="rr-wr-noise" opacity="0.58" stroke="#d46355" fill="none" stroke-width="2"><circle cx="320" cy="118" r="24"/><circle cx="320" cy="118" r="36"/></g>`
      : `<g class="rr-wr-calm" fill="#fff8d6" opacity="0.72"><circle cx="290" cy="86" r="3"/><circle cx="352" cy="78" r="2.4"/></g>`;
    const inlineProps = f.inlineProps !== false;
    const carrierOverlay = (inlineProps && f.carrierReady)
      ? `<g class="rr-wr-carrier" transform="translate(390 116)"><rect width="54" height="38" rx="6" fill="#c9a574" stroke="#5e4324" stroke-width="2.2"/><rect x="6" y="7" width="30" height="24" rx="3" fill="#3a4d3c"/><line x1="16" y1="7" x2="16" y2="31" stroke="#dce5dc" stroke-width="2"/><line x1="26" y1="7" x2="26" y2="31" stroke="#dce5dc" stroke-width="2"/></g>`
      : '';
    const observeOverlay = f.observed
      ? `<g stroke="#345c4c" stroke-width="1.6" stroke-dasharray="5 5" fill="none" opacity="0.65"><line x1="118" y1="114" x2="290" y2="114"/><circle cx="320" cy="116" r="42"/></g>`
      : '';
    const rangerOverlay = (inlineProps && f.called)
      ? `<g transform="translate(466 102)"><rect width="68" height="30" rx="6" fill="#eef4ea" stroke="#365c3e" stroke-width="2"/><circle cx="15" cy="32" r="6.5" fill="#2c352f"/><circle cx="53" cy="32" r="6.5" fill="#2c352f"/><rect x="26" y="7" width="16" height="16" rx="2" fill="#4f8558"/><path d="M34 10 V20 M29 15 H39" stroke="#fff" stroke-width="2.4"/></g>`
      : '';
    const waterBand = (habitatKind === 'riverbank' || habitatKind === 'swamp' || habitatKind === 'coastal')
      ? `<path d="M0 144 Q120 136 240 144 T480 144 T640 144 V184 H0 Z" fill="#6ca9b0" opacity="0.68"/>`
      : '';
    const pathBand = f.restored
      ? `<path d="M310 176 Q370 156 460 152 T640 142" fill="none" stroke="#e3d2ab" stroke-width="18" stroke-linecap="round" opacity="0.72"/>`
      : '';
    return (
      `<svg class="rr-wr-habitat-svg" viewBox="0 0 640 184" preserveAspectRatio="xMidYMax slice" aria-hidden="true">` +
      `<rect width="640" height="184" fill="${sky}"/>` +
      `<circle cx="96" cy="40" r="28" fill="#fff7d6" opacity="0.78"/>` +
      `<path d="M0 120 Q140 58 290 108 T640 94 V184 H0 Z" fill="${far}" opacity="0.72"/>` +
      `<g fill="${mid}" opacity="0.66"><circle cx="48" cy="108" r="30"/><rect x="44" y="118" width="9" height="44" rx="3"/><circle cx="584" cy="102" r="32"/><rect x="579" y="112" width="10" height="46" rx="3"/><circle cx="152" cy="118" r="22"/><circle cx="482" cy="114" r="26"/></g>` +
      `<path d="M0 140 Q180 124 360 142 T640 136 V184 H0 Z" fill="${deep}" opacity="0.46"/>` +
      waterBand + pathBand + observeOverlay + noiseOverlay + securedOverlay + carrierOverlay + rangerOverlay +
      `</svg>`
    );
  }

  /* =========================================================================
     5. MARKET MAKER — 10-Product Interactive Minimarket Simulator Engine
     ========================================================================= */
  const MM_ZONES = [
    { id: 'makanan', label: 'Rak Makanan',      icon: 'bi-basket2',       color: '#b8834f' },
    { id: 'minuman', label: 'Rak Minuman',      icon: 'bi-cup-straw',     color: '#4e8ca6' },
    { id: 'dingin',  label: 'Kulkas Minuman',   icon: 'bi-snow',          color: '#3f7e91' },
    { id: 'harian',  label: 'Rak Harian',       icon: 'bi-bag-check',     color: '#6b8e64' },
  ];

  const MM_CATALOG = [
    { id: 'air-mineral',  name: 'Air Mineral',      zone: 'minuman', buyCost: 3, sellPrice: 6, icon: 'bi-droplet-fill' },
    { id: 'susu',         name: 'Susu Kotak',       zone: 'dingin',  buyCost: 5, sellPrice: 9, icon: 'bi-cup-straw' },
    { id: 'roti',         name: 'Roti Gandum',      zone: 'makanan', buyCost: 4, sellPrice: 8, icon: 'bi-basket2' },
    { id: 'mi-instan',    name: 'Mi Instan',        zone: 'makanan', buyCost: 3, sellPrice: 6, icon: 'bi-box-seam' },
    { id: 'snack',        name: 'Makanan Ringan',   zone: 'makanan', buyCost: 4, sellPrice: 7, icon: 'bi-bag-check' },
    { id: 'kopi',         name: 'Kopi Botol',       zone: 'dingin',  buyCost: 6, sellPrice: 10, icon: 'bi-cup-hot' },
    { id: 'sabun',        name: 'Sabun Mandi',      zone: 'harian',  buyCost: 4, sellPrice: 8, icon: 'bi-droplet-fill' },
    { id: 'sampo',        name: 'Sampo Herbal',     zone: 'harian',  buyCost: 6, sellPrice: 11, icon: 'bi-flower1' },
    { id: 'tisu',         name: 'Tisu Lembut',      zone: 'harian',  buyCost: 3, sellPrice: 6, icon: 'bi-box-seam' },
    { id: 'rumah-tangga', name: 'Sabun Cuci',       zone: 'harian',  buyCost: 5, sellPrice: 9, icon: 'bi-shop' },
  ];

  function createMarketState(cfg) {
    const lv = Math.max(1, Number(cfg.level) || 1);
    const w = Number(cfg.world) || Math.ceil(lv / 20);
    const count = w === 1 ? 6 : (w === 2 ? 8 : 10);
    const products = MM_CATALOG.slice(0, count).map((p, idx) => ({
      ...p,
      shelfStock: idx < 4 ? (w === 3 ? 2 : 3) : (idx % 2 === 0 ? 2 : 0),
      warehouseStock: idx < 4 ? 2 : 1,
      price: p.sellPrice,
      sold: 0,
    }));
    const zones = MM_ZONES.filter((z) => products.some((p) => p.zone === z.id));
    const startingCash = Math.max(60, (cfg.startingCash || 60) + (w === 3 ? 25 : 15));
    const targetProfit = Math.max(16, cfg.targetProfit || 20);
    const customerGoal = Math.max(4, Math.min(9, cfg.customerGoal || 5));
    return {
      level: lv,
      world: w,
      boss: Boolean(cfg.boss),
      worldName: cfg.worldName || 'Pasar Pagi',
      cash: startingCash,
      revenue: 0,
      costs: cfg.upkeepCost || 0,
      upkeepCost: cfg.upkeepCost || 0,
      targetProfit,
      customerGoal,
      timeLimit: Math.max(120, cfg.timeLimit || 150),
      products,
      zones,
      shipments: [],      // { id, productId, qty, cost, etaSec, arrived }
      customers: [],      // { id, name, variant, phase: 'entering'|'picking'|'queueing'|'leaving', posX, cart:[{productId,qty,price}], budgetBonus, waitSec, mood, paymentMethod }
      served: 0,
      satisfied: 0,
      lostCustomers: 0,
      selectedWarehouseId: products[0]?.id || null,
      activeCheckoutId: null,
      lastReceipt: null,
      nextId: 1,
      eventLabel: cfg.eventOne?.label || 'Hari cerah biasa',
      eventNote: cfg.eventOne?.note || 'Stok rak rapi dan layani antrean kasir.',
      boostIndex: cfg.eventOne?.boostIndex ?? -1,
    };
  }

  function orderFromSupplier(ms, productId, qty) {
    const p = ms.products.find((x) => x.id === productId);
    const n = Math.max(1, Math.min(6, Math.floor(Number(qty) || 3)));
    if (!p) return { ok: false, reason: 'Produk tidak ditemukan.' };
    const bill = p.buyCost * n;
    if (ms.cash < bill) return { ok: false, reason: 'Modal koin tidak cukup (' + bill + ' koin).' };
    ms.cash -= bill;
    ms.costs += bill;
    const shipment = { id: ms.nextId++, productId, name: p.name, qty: n, cost: bill, etaSec: 3.5, arrived: false };
    ms.shipments.push(shipment);
    return { ok: true, shipment };
  }

  function tickShipments(ms, dtSec) {
    let newlyArrived = 0;
    ms.shipments.forEach((sh) => {
      if (sh.arrived) return;
      sh.etaSec = Math.max(0, sh.etaSec - dtSec);
      if (sh.etaSec <= 0) { sh.arrived = true; newlyArrived++; }
    });
    return newlyArrived;
  }

  function receiveShipment(ms, shipmentId) {
    const idx = ms.shipments.findIndex((s) => s.id === shipmentId && s.arrived);
    if (idx < 0) return { ok: false, reason: 'Kiriman belum tiba di area penerimaan.' };
    const sh = ms.shipments.splice(idx, 1)[0];
    const p = ms.products.find((x) => x.id === sh.productId);
    if (p) p.warehouseStock += sh.qty;
    ms.selectedWarehouseId = sh.productId;
    return { ok: true, shipment: sh };
  }

  function stockShelf(ms, productId, zoneId, qty) {
    const p = ms.products.find((x) => x.id === productId);
    if (!p) return { ok: false, reason: 'Pilih produk di gudang terlebih dahulu.' };
    if (p.zone !== zoneId) {
      const zName = MM_ZONES.find((z) => z.id === p.zone)?.label || p.zone;
      return { ok: false, reason: p.name + ' harus diletakkan di ' + zName + '.' };
    }
    const moveQty = Math.min(p.warehouseStock, Math.max(1, Math.floor(Number(qty) || 1)));
    if (moveQty <= 0) return { ok: false, reason: 'Stok ' + p.name + ' di gudang kosong. Pesan ke pemasok.' };
    p.warehouseStock -= moveQty;
    p.shelfStock += moveQty;
    return { ok: true, moved: moveQty, product: p };
  }

  function spawnCustomer(ms) {
    const names = ['Ayu', 'Bima', 'Nara', 'Dina', 'Raka', 'Sari', 'Tio', 'Lala'];
    const id = ms.nextId++;
    const p1 = ms.products[(ms.served + id + (ms.boostIndex >= 0 ? ms.boostIndex : 0)) % ms.products.length];
    const qty1 = 1 + (id % 2);
    const items = [{ productId: p1.id, name: p1.name, zone: p1.zone, qty: qty1, picked: false, unitPrice: p1.price }];
    if (ms.world >= 2 && id % 2 === 0 && ms.products.length > 2) {
      const p2 = ms.products[(id + 2) % ms.products.length];
      if (p2.id !== p1.id) items.push({ productId: p2.id, name: p2.name, zone: p2.zone, qty: 1, picked: false, unitPrice: p2.price });
    }
    const cust = {
      id,
      name: names[id % names.length],
      variant: id % 5,
      phase: 'entering',
      progress: 0,
      cart: items,
      budgetMax: items.reduce((s, it) => {
        const prod = ms.products.find((x) => x.id === it.productId);
        return s + (prod ? (prod.sellPrice + 3) * it.qty : 10);
      }, 0),
      paymentMethod: id % 2 === 0 ? 'QR Virtual' : 'Tunai',
      mood: 'calm',
      note: 'Menuju rak',
    };
    ms.customers.push(cust);
    return cust;
  }

  function advanceCustomers(ms, dtSec) {
    const events = [];
    ms.customers.forEach((c) => {
      if (c.phase === 'entering') {
        c.progress += dtSec * 0.55;
        if (c.progress >= 1) {
          c.phase = 'picking';
          c.progress = 0;
          c.note = 'Memilih barang';
        }
      } else if (c.phase === 'picking') {
        c.progress += dtSec * 0.65;
        if (c.progress >= 1) {
          // Pick from real shelf stock!
          let totalCost = 0;
          let pickedAny = false;
          let missingName = null;
          c.cart.forEach((it) => {
            const p = ms.products.find((x) => x.id === it.productId);
            if (!p) return;
            if (p.price > p.sellPrice + 3) {
              c.mood = 'sad';
              missingName = p.name + ' terlalu mahal';
              return;
            }
            if (p.shelfStock >= it.qty) {
              p.shelfStock -= it.qty;
              it.unitPrice = p.price;
              it.picked = true;
              totalCost += it.qty * p.price;
              pickedAny = true;
            } else if (p.shelfStock > 0) {
              it.qty = p.shelfStock;
              p.shelfStock = 0;
              it.unitPrice = p.price;
              it.picked = true;
              totalCost += it.qty * p.price;
              pickedAny = true;
            } else {
              missingName = p.name + ' habis di rak';
            }
          });
          if (!pickedAny || totalCost > c.budgetMax) {
            c.phase = 'leaving';
            c.progress = 0;
            c.mood = 'sad';
            c.note = missingName || 'Batal (mahal)';
            ms.lostCustomers++;
            events.push({ type: 'left_sad', customer: c.name, reason: c.note });
          } else {
            c.cart = c.cart.filter((it) => it.picked);
            c.phase = 'queueing';
            c.progress = 0;
            c.mood = 'happy';
            c.note = 'Menuju kasir';
            if (!ms.activeCheckoutId) ms.activeCheckoutId = c.id;
            events.push({ type: 'queued', customer: c.name });
          }
        }
      } else if (c.phase === 'leaving') {
        c.progress += dtSec * 0.9;
      }
    });
    ms.customers = ms.customers.filter((c) => !(c.phase === 'leaving' && c.progress >= 1));
    return events;
  }

  function getCartTotal(cust) {
    if (!cust) return 0;
    return cust.cart.reduce((s, it) => s + it.qty * it.unitPrice, 0);
  }

  function completeCheckout(ms, customerId, paymentMethod, cashPaid) {
    const idx = ms.customers.findIndex((c) => c.id === customerId && c.phase === 'queueing');
    if (idx < 0) return { ok: false, reason: 'Pelanggan belum berada di antrean kasir.' };
    const c = ms.customers[idx];
    const total = getCartTotal(c);
    const method = paymentMethod || c.paymentMethod || 'Tunai';
    const paid = method === 'QR Virtual' ? total : Math.max(0, Math.floor(Number(cashPaid) || total));
    if (method === 'Tunai' && paid < total) return { ok: false, reason: 'Uang diterima kurang dari total (' + total + ' koin).' };
    const change = Math.max(0, paid - total);
    ms.cash += total;
    ms.revenue += total;
    ms.served++;
    ms.satisfied++;
    c.cart.forEach((it) => {
      const p = ms.products.find((x) => x.id === it.productId);
      if (p) p.sold += it.qty;
    });
    const receipt = {
      no: 'RR-' + String(ms.served).padStart(3, '0'),
      customer: c.name,
      items: c.cart.map((it) => ({ name: it.name, qty: it.qty, unitPrice: it.unitPrice, sub: it.qty * it.unitPrice })),
      total,
      method,
      paid,
      change,
    };
    ms.lastReceipt = receipt;
    c.phase = 'leaving';
    c.progress = 0;
    c.mood = 'happy';
    c.note = 'Terima kasih!';
    const nextQueue = ms.customers.find((x) => x.phase === 'queueing');
    ms.activeCheckoutId = nextQueue ? nextQueue.id : null;
    return { ok: true, receipt, profit: ms.revenue - ms.costs };
  }

  return {
    UNBLOCK_THEMES,
    getUnblockTheme,
    SNAKE_SPECIES,
    getSnakeSpecies,
    drawSnakeArena,
    BRIDGE_MATERIALS,
    BRIDGE_VEHICLES,
    getBridgeMeta,
    evaluateBridge,
    renderBridgeVehicleSvg,
    renderBridgeSvg,
    WILDLIFE_HABITATS,
    getHabitatKind,
    getSpeciesKind,
    renderSpeciesSvg,
    renderHabitatSvg,
    MM_ZONES,
    MM_CATALOG,
    createMarketState,
    orderFromSupplier,
    tickShipments,
    receiveShipment,
    stockShelf,
    spawnCustomer,
    advanceCustomers,
    getCartTotal,
    completeCheckout,
  };
});
