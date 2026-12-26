/* RuangRasa — Original Inline SVG Game Art Direction, Figures, Objects & Lightweight FX Library */
(function (root) {
  'use strict';

  const reducedMotion = () => {
    try { return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
    catch (_) { return false; }
  };

  /* -------------------------------------------------------------------------
     SCENE BACKDROPS — Layered SVG Environments (BG / Midground / Foreground)
     Consistent top-left warm key light, RuangRasa sage / forest / cream base
     ------------------------------------------------------------------------- */
  function sceneBackdrop(slug, world) {
    const w = Math.max(1, Math.min(3, Number(world) || 1));
    const palettes = {
      forest:  w === 1 ? ['#eef4e8', '#c8dcbf', '#6d8d6b', '#344c38'] : (w === 2 ? ['#e6efee', '#b2cecb', '#567e7e', '#264446'] : ['#e9ecf4', '#bcc4d9', '#5e6b8f', '#273049']),
      cove:    w === 1 ? ['#eaf4f4', '#b4d6d6', '#4d8287', '#254a4e'] : (w === 2 ? ['#f4ede0', '#d8c3a3', '#8c6f52', '#4a3829'] : ['#e4eaf2', '#9fb3cc', '#445e7e', '#1e3046']),
      lab:     w === 1 ? ['#edf4ef', '#cbe0d1', '#6b9178', '#335240'] : (w === 2 ? ['#eef0f5', '#c5cedf', '#607396', '#2e3e58'] : ['#f1ecf5', '#cfc2dc', '#725c8f', '#362749']),
      desk:    w === 1 ? ['#f6efe2', '#e2cfa8', '#9f7d56', '#4a3a28'] : (w === 2 ? ['#ecefe8', '#c4d2bf', '#5f7b62', '#2f4534'] : ['#f2ebe6', '#d8c0b4', '#8e6257', '#4b312a']),
      night:   w === 1 ? ['#1f2d3d', '#2b4057', '#3f5a75', '#d9bf78'] : (w === 2 ? ['#26233d', '#3e3561', '#5a4e86', '#f0cf88'] : ['#182834', '#223e4d', '#36606f', '#89dfd1']),
      market:  w === 1 ? ['#f7efe0', '#e3cfa9', '#7f9e79', '#3a533e'] : (w === 2 ? ['#edf2ec', '#bdd0be', '#5e8268', '#2d4736'] : ['#f6ead8', '#e0be91', '#9c6e46', '#4a3322']),
      garden:  w === 1 ? ['#eef5e6', '#c6dcba', '#6f9566', '#335032'] : (w === 2 ? ['#eef2e5', '#c9d1b3', '#758258', '#3a4528'] : ['#e4eceb', '#aec4c0', '#4f7673', '#233c3b']),
      canyon:  w === 1 ? ['#edf3e8', '#c0d6c2', '#648b8c', '#3c543e'] : (w === 2 ? ['#e4edf0', '#b4c9d1', '#597f8a', '#314952'] : ['#f2e3d0', '#cfa984', '#5c7c88', '#384652']),
    };

    const mapGroup = {
      'block-puzzle': 'forest',
      'number-merge': 'garden',
      'unblock-puzzle': 'desk',
      'word-search': 'garden',
      'snake': 'forest',
      'detektif-emosi': 'desk',
      'pattern-pulse': 'night',
      'memory-trail': 'garden',
      'star-route': 'night',
      'quick-catch': 'garden',
      'balance-bridge': 'canyon',
      'breath-orbit': w === 3 ? 'night' : 'garden',
      'market-maker': 'market',
      'sudoku': 'desk',
      'minesweeper': 'forest',
      'memory-cards': 'garden',
      'flow-connect': 'cove',
      'color-sort': 'lab',
      'cipher-cove': 'cove',
      'word-forge': 'desk',
      'maze-garden': 'garden',
      'light-weaver': 'night',
      'echo-rhythm': 'forest',
      'story-choices': 'desk',
      'number-riddle': 'lab',
      'tile-tactician': 'desk',
      'signal-sleuth': 'night',
      'treasure-map': 'cove',
      'logic-lock': 'lab',
      'wildlife-rescue': 'forest',
    };
    const g = mapGroup[slug] || 'garden';
    const [sky, far, mid, deep] = palettes[g];

    if (g === 'night') {
      return (
        '<svg class="rr-art-backdrop" viewBox="0 0 640 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
        '<defs><linearGradient id="rrNight-' + slug + w + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="' + sky + '"/><stop offset="100%" stop-color="' + far + '"/></linearGradient></defs>' +
        '<rect width="640" height="180" fill="url(#rrNight-' + slug + w + ')"/>' +
        '<circle cx="520" cy="44" r="24" fill="' + deep + '" opacity="0.22"/>' +
        '<circle cx="520" cy="44" r="14" fill="' + deep + '" opacity="0.82"/>' +
        '<g fill="#fff8dc" opacity="0.72"><circle cx="72" cy="28" r="2"/><circle cx="148" cy="52" r="1.5"/>' +
        '<circle cx="242" cy="22" r="2.2"/><circle cx="330" cy="40" r="1.4"/><circle cx="418" cy="26" r="2"/>' +
        '<circle cx="585" cy="64" r="1.8"/><circle cx="96" cy="84" r="1.2"/><circle cx="378" cy="70" r="1.6"/></g>' +
        '<path d="M0 132 Q120 96 245 124 T490 112 T640 128 V180 H0 Z" fill="' + mid + '" opacity="0.55"/>' +
        '<path d="M0 154 Q170 126 350 150 T640 140 V180 H0 Z" fill="' + sky + '" opacity="0.85"/>' +
        '</svg>'
      );
    }

    if (g === 'cove') {
      return (
        '<svg class="rr-art-backdrop" viewBox="0 0 640 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
        '<rect width="640" height="180" fill="' + sky + '"/>' +
        '<circle cx="110" cy="42" r="28" fill="#fff5d6" opacity="0.75"/>' +
        '<path d="M520 96 L528 38 H544 L552 96 Z" fill="' + deep + '" opacity="0.7"/>' +
        '<rect x="525" y="34" width="22" height="8" rx="3" fill="#f3d47d"/>' +
        '<path d="M450 112 Q530 82 640 106 V180 H450 Z" fill="' + mid + '" opacity="0.45"/>' +
        '<path d="M0 118 Q80 102 160 118 T320 118 T480 118 T640 118 V180 H0 Z" fill="' + far + '" opacity="0.65"/>' +
        '<path d="M0 142 Q90 130 180 142 T360 142 T540 142 T640 142 V180 H0 Z" fill="' + mid + '" opacity="0.38"/>' +
        '<path d="M40 164 Q60 142 74 164 M56 164 Q68 134 86 164 M576 166 Q590 144 606 166" fill="none" stroke="' + deep + '" stroke-width="4" stroke-linecap="round" opacity="0.32"/>' +
        '</svg>'
      );
    }

    if (g === 'lab') {
      return (
        '<svg class="rr-art-backdrop" viewBox="0 0 640 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
        '<rect width="640" height="180" fill="' + sky + '"/>' +
        '<circle cx="96" cy="40" r="34" fill="#ffffff" opacity="0.5"/>' +
        '<g opacity="0.35" stroke="' + deep + '" stroke-width="2" fill="' + far + '">' +
        '<path d="M64 134 V78 H84 V134 L98 158 H50 Z"/><circle cx="74" cy="60" r="5" fill="#fff"/>' +
        '<circle cx="62" cy="46" r="3" fill="#fff"/><rect x="546" y="70" width="22" height="82" rx="11"/>' +
        '<rect x="578" y="88" width="20" height="64" rx="10"/></g>' +
        '<rect x="0" y="148" width="640" height="32" fill="' + mid + '" opacity="0.3"/>' +
        '<line x1="0" y1="148" x2="640" y2="148" stroke="' + deep + '" stroke-width="2" opacity="0.22"/>' +
        '</svg>'
      );
    }

    if (g === 'desk') {
      return (
        '<svg class="rr-art-backdrop" viewBox="0 0 640 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
        '<rect width="640" height="180" fill="' + sky + '"/>' +
        '<circle cx="132" cy="36" r="48" fill="#fff8e7" opacity="0.55"/>' +
        '<rect x="34" y="42" width="76" height="92" rx="6" fill="#fffdf6" stroke="' + mid + '" stroke-width="2" opacity="0.55" transform="rotate(-6 72 88)"/>' +
        '<line x1="48" y1="68" x2="94" y2="62" stroke="' + mid + '" stroke-width="2" opacity="0.45"/>' +
        '<line x1="50" y1="84" x2="96" y2="78" stroke="' + mid + '" stroke-width="2" opacity="0.45"/>' +
        '<circle cx="566" cy="86" r="24" fill="none" stroke="' + deep + '" stroke-width="4" opacity="0.22"/>' +
        '<line x1="584" y1="104" x2="606" y2="128" stroke="' + deep + '" stroke-width="6" stroke-linecap="round" opacity="0.22"/>' +
        '<path d="M0 140 H640 V180 H0 Z" fill="' + far + '" opacity="0.65"/>' +
        '<line x1="0" y1="140" x2="640" y2="140" stroke="' + deep + '" stroke-width="2" opacity="0.2"/>' +
        '</svg>'
      );
    }

    if (g === 'market') {
      return (
        '<svg class="rr-art-backdrop" viewBox="0 0 640 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
        '<rect width="640" height="180" fill="' + sky + '"/>' +
        '<g opacity="0.88">' +
        '<path d="M0 0 H80 V34 Q40 50 0 34 Z" fill="' + mid + '"/>' +
        '<path d="M80 0 H160 V34 Q120 50 80 34 Z" fill="#fffaf0"/>' +
        '<path d="M160 0 H240 V34 Q200 50 160 34 Z" fill="' + mid + '"/>' +
        '<path d="M240 0 H320 V34 Q280 50 240 34 Z" fill="#fffaf0"/>' +
        '<path d="M320 0 H400 V34 Q360 50 320 34 Z" fill="' + mid + '"/>' +
        '<path d="M400 0 H480 V34 Q440 50 400 34 Z" fill="#fffaf0"/>' +
        '<path d="M480 0 H560 V34 Q520 50 480 34 Z" fill="' + mid + '"/>' +
        '<path d="M560 0 H640 V34 Q600 50 560 34 Z" fill="#fffaf0"/></g>' +
        '<rect x="0" y="136" width="640" height="44" fill="' + far + '" opacity="0.72"/>' +
        '<line x1="0" y1="136" x2="640" y2="136" stroke="' + deep + '" stroke-width="3" opacity="0.28"/>' +
        '</svg>'
      );
    }

    // forest / garden / canyon
    return (
      '<svg class="rr-art-backdrop" viewBox="0 0 640 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
      '<rect width="640" height="180" fill="' + sky + '"/>' +
      '<circle cx="96" cy="40" r="32" fill="#fff6d6" opacity="0.72"/>' +
      '<path d="M0 120 Q110 66 230 108 T480 94 T640 116 V180 H0 Z" fill="' + far + '" opacity="0.58"/>' +
      '<g fill="' + mid + '" opacity="0.55">' +
      '<circle cx="48" cy="116" r="24"/><circle cx="72" cy="126" r="18"/><rect x="44" y="128" width="8" height="28" rx="3"/>' +
      '<circle cx="586" cy="108" r="28"/><circle cx="556" cy="122" r="20"/><rect x="582" y="126" width="9" height="30" rx="3"/></g>' +
      '<path d="M0 144 Q180 122 360 148 T640 138 V180 H0 Z" fill="' + mid + '" opacity="0.34"/>' +
      '<g fill="' + deep + '" opacity="0.22"><ellipse cx="142" cy="164" rx="18" ry="6"/><ellipse cx="498" cy="162" rx="22" ry="7"/></g>' +
      '</svg>'
    );
  }

  /* -------------------------------------------------------------------------
     ORIGINAL CHARACTER FIGURES (SVG)
     ------------------------------------------------------------------------- */
  function detectiveFigure() {
    return (
      '<svg class="rr-fig-svg rr-fig-detective" viewBox="0 0 96 108" role="img" aria-label="Figur detektif pengamat">' +
      '<ellipse cx="48" cy="100" rx="28" ry="6" fill="#2c3e30" opacity="0.14"/>' +
      '<path d="M22 96 C22 66 32 58 48 58 C64 58 74 66 74 96 Z" fill="#465e4b"/>' +
      '<path d="M36 58 L48 76 L60 58 Z" fill="#f7f1e3"/>' +
      '<circle cx="48" cy="40" r="18" fill="#efd2b6"/>' +
      '<path d="M26 30 Q48 12 70 30 Q58 34 48 33 Q38 34 26 30 Z" fill="#324636"/>' +
      '<ellipse cx="48" cy="30" rx="24" ry="5" fill="#253629"/>' +
      '<circle cx="42" cy="40" r="2.2" fill="#283529"/><circle cx="54" cy="40" r="2.2" fill="#283529"/>' +
      '<path d="M43 48 Q48 52 53 48" fill="none" stroke="#855a44" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="72" cy="60" r="13" fill="#e6f2f0" stroke="#9f7d56" stroke-width="4"/>' +
      '<line x1="81" y1="69" x2="90" y2="80" stroke="#6c5137" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M67 55 Q71 51 76 54" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>' +
      '</svg>'
    );
  }

  function witnessPortrait(mood) {
    const face = mood === 'calm' ? 'M26 38 Q32 43 38 38' : (mood === 'thought' ? 'M27 40 L37 39' : 'M26 42 Q32 37 38 42');
    const bg = mood === 'calm' ? '#dfeee0' : (mood === 'thought' ? '#f2ebd9' : '#e6e8f2');
    const coat = mood === 'calm' ? '#58785c' : (mood === 'thought' ? '#7c7662' : '#5f6b88');
    return (
      '<svg class="rr-fig-svg rr-fig-witness" viewBox="0 0 64 64" aria-hidden="true">' +
      '<circle cx="32" cy="32" r="30" fill="' + bg + '" stroke="#c7d4c6" stroke-width="2"/>' +
      '<path d="M12 58 C14 44 22 40 32 40 C42 40 50 44 52 58 Z" fill="' + coat + '"/>' +
      '<circle cx="32" cy="29" r="13" fill="#f0d3b8"/>' +
      '<path d="M19 28 Q22 14 34 15 Q45 16 45 29 Q39 21 31 22 Q24 22 19 28 Z" fill="#463a30"/>' +
      '<circle cx="27" cy="30" r="1.8" fill="#2c2a26"/><circle cx="37" cy="30" r="1.8" fill="#2c2a26"/>' +
      '<path d="' + face + '" fill="none" stroke="#7d5642" stroke-width="2" stroke-linecap="round"/>' +
      '</svg>'
    );
  }

  function customerFigure(variant, mood) {
    const shirts = ['#4e7861', '#b57b5b', '#56789c', '#8c72a0', '#c49746'];
    const hairs = ['#3b2f28', '#523b2a', '#262933', '#634332', '#3a302b'];
    const s = shirts[variant % shirts.length];
    const h = hairs[variant % hairs.length];
    const smile = mood === 'happy' ? 'M21 30 Q26 35 31 30' : (mood === 'sad' ? 'M21 33 Q26 28 31 33' : 'M22 31 H30');
    return (
      '<svg class="rr-fig-svg rr-fig-customer" viewBox="0 0 52 64" aria-hidden="true">' +
      '<ellipse cx="26" cy="59" rx="15" ry="4" fill="#2c3e30" opacity="0.16"/>' +
      '<path d="M9 58 C10 41 17 36 26 36 C35 36 42 41 43 58 Z" fill="' + s + '"/>' +
      '<circle cx="26" cy="24" r="11" fill="#f1d3b6"/>' +
      '<path d="M15 22 Q18 11 28 12 Q37 13 37 24 Q31 18 25 18 Q19 18 15 22 Z" fill="' + h + '"/>' +
      '<circle cx="22.5" cy="24.5" r="1.5" fill="#282824"/><circle cx="29.5" cy="24.5" r="1.5" fill="#282824"/>' +
      '<path d="' + smile + '" fill="none" stroke="#7d533d" stroke-width="1.8" stroke-linecap="round"/>' +
      '</svg>'
    );
  }

  function productSvg(name) {
    const k = String(name || '').toLowerCase();
    if (k.includes('air mineral') || k.includes('air')) {
      return '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="17" y="5" width="14" height="5" rx="2" fill="#3f7c9e"/><path d="M16 11 H32 L34 19 V40 C34 42 32 43 24 43 C16 43 14 42 14 40 V19 Z" fill="#cdeaf5" stroke="#4782a3" stroke-width="2"/><rect x="14.5" y="23" width="19" height="10" rx="1" fill="#4f94bd"/><path d="M19 28 Q24 25 29 28" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="18" y="14" width="3" height="7" rx="1.5" fill="#fff" opacity=".7"/></svg>';
    }
    if (k.includes('susu')) {
      return '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 14 L24 6 L34 14 V41 H14 Z" fill="#f7f9fb" stroke="#4c789e" stroke-width="2" stroke-linejoin="round"/><path d="M14 14 H34 L29 6 H19 Z" fill="#b7d4ed" stroke="#4c789e" stroke-width="1.5"/><rect x="15" y="23" width="18" height="11" fill="#528ab8"/><circle cx="24" cy="28.5" r="3.6" fill="#fff"/></svg>';
    }
    if (k.includes('mi instan') || k.includes('mie')) {
      return '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="14" width="32" height="24" rx="4" fill="#d97b38" stroke="#8f4318" stroke-width="2"/><rect x="12" y="18" width="24" height="16" rx="2" fill="#f7e3b2"/><path d="M15 24 Q19 20 23 24 T33 24 M15 29 Q19 25 23 29 T33 29" stroke="#c96b27" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>';
    }
    if (k.includes('ringan') || k.includes('snack')) {
      return '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 8 H34 L36 14 V34 L34 40 H14 L12 34 V14 Z" fill="#e0b248" stroke="#996e18" stroke-width="2" stroke-linejoin="round"/><rect x="14" y="18" width="20" height="12" rx="3" fill="#fff5d4"/><circle cx="21" cy="24" r="3.5" fill="#d48c28"/><circle cx="27" cy="24" r="3.2" fill="#e0a93a"/><path d="M14 10 L17 13 L21 10 L25 13 L29 10 L34 10" stroke="#996e18" stroke-width="1.3" fill="none"/></svg>';
    }
    if (k.includes('kopi')) {
      return '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="18" y="6" width="12" height="5" rx="2" fill="#4f3524"/><path d="M16 12 H32 L34 21 V39 C34 41.5 31 43 24 43 C17 43 14 41.5 14 39 V21 Z" fill="#6b452d" stroke="#3d2415" stroke-width="2"/><rect x="14.5" y="23" width="19" height="11" fill="#e8cfa8"/><ellipse cx="24" cy="28.5" rx="4.5" ry="3" fill="#4f311c"/><path d="M23 26 Q25 28.5 23 31" stroke="#e8cfa8" stroke-width="1" fill="none"/></svg>';
    }
    if (k.includes('sampo')) {
      return '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="20" y="5" width="8" height="6" rx="1.5" fill="#3a6b52"/><path d="M15 12 H33 C35 12 36 16 35 39 C35 41.5 31 43 24 43 C17 43 13 41.5 13 39 C12 16 13 12 15 12 Z" fill="#5e9675" stroke="#2d543e" stroke-width="2"/><rect x="16" y="21" width="16" height="13" rx="3" fill="#eef6ee"/><path d="M24 23 C20 27 20 31 24 32 C28 31 28 27 24 23 Z" fill="#5e9675"/></svg>';
    }
    if (k.includes('cuci') || k.includes('rumah')) {
      return '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M18 9 H30 V14 L36 19 V39 C36 41 34 42 24 42 C14 42 12 41 12 39 V19 L18 14 Z" fill="#5b889e" stroke="#2d4d5e" stroke-width="2"/><rect x="16" y="6" width="16" height="4" rx="2" fill="#e0a448"/><rect x="16" y="23" width="16" height="11" rx="2" fill="#edf6fa"/><circle cx="21" cy="28" r="3" fill="#7ec2d9"/><circle cx="27" cy="29" r="2.2" fill="#9cd6e8"/></svg>';
    }
    if (k.includes('sabun')) {
      return '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="10" y="16" width="28" height="20" rx="8" fill="#88b89a" stroke="#3f6e52" stroke-width="2"/><rect x="14" y="20" width="20" height="12" rx="5" fill="#e4f2e8" opacity=".6"/><circle cx="16" cy="12" r="3" fill="#d9eef5" stroke="#7fb3c4" stroke-width="1"/><circle cx="24" cy="9" r="4" fill="#d9eef5" stroke="#7fb3c4" stroke-width="1"/></svg>';
    }
    if (k.includes('tisu')) {
      return '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M18 16 L22 7 L28 11 L30 16 Z" fill="#fffdf8" stroke="#9ab0b8" stroke-width="1.5"/><rect x="9" y="16" width="30" height="22" rx="4" fill="#d4e6eb" stroke="#5c7e8c" stroke-width="2"/><rect x="16" y="17" width="16" height="4" rx="2" fill="#fffdf8"/><path d="M14 28 H34 M18 33 H30" stroke="#7fa1b0" stroke-width="2" stroke-linecap="round"/></svg>';
    }
    if (k.includes('roti')) {
      return '<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="34" rx="18" ry="6" fill="#000" opacity=".08"/><path d="M8 29 C8 16 15 12 24 12 C33 12 40 16 40 29 C40 34 35 35 24 35 C13 35 8 34 8 29 Z" fill="#c98e4e" stroke="#8d5c2a" stroke-width="2"/><path d="M16 17 L20 24 M24 15 L27 23 M32 17 L34 24" stroke="#f5d5a3" stroke-width="2.4" stroke-linecap="round"/></svg>';
    }
    if (k.includes('teh')) {
      return '<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="37" rx="15" ry="4" fill="#000" opacity=".08"/><path d="M11 20 H34 V30 C34 36 29 38 22.5 38 C16 38 11 36 11 30 Z" fill="#f7f2e7" stroke="#5d7d62" stroke-width="2"/><path d="M34 23 C40 23 40 31 33 32" fill="none" stroke="#5d7d62" stroke-width="2.4"/><ellipse cx="22.5" cy="20" rx="11.5" ry="3" fill="#c79e4a"/><path d="M19 14 Q21 10 19 6 M25 14 Q27 9 25 5" fill="none" stroke="#8aa88b" stroke-width="2" stroke-linecap="round"/></svg>';
    }
    if (k.includes('selai')) {
      return '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="13" y="16" width="22" height="24" rx="7" fill="#c95d57" stroke="#8c3631" stroke-width="2"/><rect x="11" y="11" width="26" height="6" rx="2.5" fill="#d9c6a3" stroke="#8c7858" stroke-width="1.5"/><rect x="16" y="24" width="16" height="9" rx="2" fill="#fff8ea"/><circle cx="24" cy="28.5" r="2.2" fill="#c95d57"/></svg>';
    }
    if (k.includes('bunga')) {
      return '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 23 V42 M24 34 Q16 30 14 25 M24 32 Q32 28 34 23" stroke="#4f7c54" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="24" cy="12" r="5" fill="#e5979e"/><circle cx="17" cy="18" r="5" fill="#e5979e"/><circle cx="31" cy="18" r="5" fill="#e5979e"/><circle cx="20" cy="24" r="5" fill="#e5979e"/><circle cx="28" cy="24" r="5" fill="#e5979e"/><circle cx="24" cy="18" r="4.5" fill="#f3cd63"/></svg>';
    }
    if (k.includes('kue')) {
      return '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="25" r="15" fill="#b87d4b" stroke="#7d4f28" stroke-width="2"/><circle cx="18" cy="20" r="2" fill="#593518"/><circle cx="29" cy="19" r="2.2" fill="#593518"/><circle cx="23" cy="29" r="2.4" fill="#593518"/><circle cx="31" cy="28" r="1.8" fill="#593518"/><path d="M16 18 Q24 12 32 18" stroke="#f7e5c6" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
    }
    // madu hutan
    return '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 18 C14 15 34 15 34 18 L36 33 C36 38 30 40 24 40 C18 40 12 38 12 33 Z" fill="#e0aa3a" stroke="#996d1a" stroke-width="2"/><ellipse cx="24" cy="15" rx="9" ry="4" fill="#f5e7c9" stroke="#996d1a" stroke-width="1.6"/><path d="M19 25 Q24 22 29 25" stroke="#fff3c4" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>';
  }

  function explorerFigure() {
    return (
      '<svg class="rr-fig-svg rr-fig-explorer" viewBox="0 0 44 44" aria-hidden="true">' +
      '<circle cx="22" cy="14" r="8" fill="#f0d3b6"/>' +
      '<path d="M12 13 Q22 4 32 13 Z" fill="#4f7254"/>' +
      '<path d="M12 38 C13 24 17 21 22 21 C27 21 31 24 32 38 Z" fill="#3a5e44"/>' +
      '<rect x="27" y="24" width="6" height="10" rx="2" fill="#c79b52"/>' +
      '<circle cx="19.5" cy="14" r="1.3" fill="#2c332d"/><circle cx="24.5" cy="14" r="1.3" fill="#2c332d"/>' +
      '</svg>'
    );
  }

  function bridgeMaterialSvg(type) {
    if (type === 'wood') {
      return '<svg viewBox="0 0 80 32" class="rr-bridge-truss" aria-hidden="true"><rect x="2" y="4" width="76" height="8" rx="2" fill="#a97546" stroke="#6c4624" stroke-width="2"/><line x1="12" y1="12" x2="26" y2="30" stroke="#8a5a32" stroke-width="4"/><line x1="68" y1="12" x2="54" y2="30" stroke="#8a5a32" stroke-width="4"/><line x1="18" y1="22" x2="62" y2="22" stroke="#6c4624" stroke-width="3"/></svg>';
    }
    if (type === 'bamboo') {
      return '<svg viewBox="0 0 80 32" class="rr-bridge-truss" aria-hidden="true"><rect x="2" y="4" width="76" height="7" rx="3" fill="#6b9a58" stroke="#3c6030" stroke-width="2"/><path d="M4 30 Q40 4 76 30" fill="none" stroke="#538242" stroke-width="5"/><line x1="40" y1="11" x2="40" y2="20" stroke="#3c6030" stroke-width="2.5"/></svg>';
    }
    if (type === 'steel') {
      return '<svg viewBox="0 0 80 32" class="rr-bridge-truss" aria-hidden="true"><rect x="2" y="3" width="76" height="8" rx="1.5" fill="#5e7282" stroke="#2f3f4c" stroke-width="2"/><path d="M6 30 L24 11 L40 30 L56 11 L74 30" fill="none" stroke="#455a69" stroke-width="4" stroke-linejoin="round"/><circle cx="14" cy="7" r="1.6" fill="#d9e4ea"/><circle cx="40" cy="7" r="1.6" fill="#d9e4ea"/><circle cx="66" cy="7" r="1.6" fill="#d9e4ea"/></svg>';
    }
    return '<svg viewBox="0 0 80 32" class="rr-bridge-truss is-empty" aria-hidden="true"><rect x="4" y="6" width="72" height="6" rx="2" fill="none" stroke="#fff" stroke-dasharray="6 4" stroke-width="2" opacity="0.8"/><text x="40" y="25" text-anchor="middle" fill="#fff" font-size="14" font-weight="800">+</text></svg>';
  }

  function mirrorSvg(angle, lit) {
    const line = angle === '/'
      ? '<line x1="12" y1="44" x2="44" y2="12" stroke="' + (lit ? '#fff8cf' : '#dceef5') + '" stroke-width="7" stroke-linecap="round"/><line x1="12" y1="44" x2="44" y2="12" stroke="#53717e" stroke-width="2" stroke-dasharray="4 4"/>'
      : '<line x1="12" y1="12" x2="44" y2="44" stroke="' + (lit ? '#fff8cf' : '#dceef5') + '" stroke-width="7" stroke-linecap="round"/><line x1="12" y1="12" x2="44" y2="44" stroke="#53717e" stroke-width="2" stroke-dasharray="4 4"/>';
    return (
      '<svg viewBox="0 0 56 56" class="rr-lw-mirror-svg" aria-hidden="true">' +
      '<circle cx="28" cy="28" r="7" fill="#c9a55f" stroke="#7d6131" stroke-width="2"/>' +
      line +
      '<circle cx="28" cy="28" r="3" fill="#fff5d2"/>' +
      '</svg>'
    );
  }

  function sunEmitterSvg() {
    return (
      '<svg viewBox="0 0 56 56" class="rr-lw-emitter-svg" aria-hidden="true">' +
      '<circle cx="24" cy="28" r="14" fill="#f2b84b" stroke="#9e6d16" stroke-width="2"/>' +
      '<circle cx="24" cy="28" r="8" fill="#fff3c4"/>' +
      '<path d="M38 28 H54 M48 22 L54 28 L48 34" stroke="#f2b84b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
      '</svg>'
    );
  }

  function prismTargetSvg(lit) {
    return (
      '<svg viewBox="0 0 56 56" class="rr-lw-prism-svg" aria-hidden="true">' +
      '<polygon points="28,6 50,46 6,46" fill="' + (lit ? '#ffe280' : '#d5e6e8') + '" stroke="' + (lit ? '#b98316' : '#4a6b73') + '" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<polygon points="28,14 40,40 16,40" fill="' + (lit ? '#fff9d9' : '#eef7f7') + '" opacity="0.8"/>' +
      (lit ? '<circle cx="28" cy="30" r="16" fill="#ffdf70" opacity="0.32"/>' : '') +
      '</svg>'
    );
  }

  function vaultDialSvg(open) {
    return (
      '<svg viewBox="0 0 96 96" class="rr-vault-svg' + (open ? ' is-open' : '') + '" aria-hidden="true">' +
      '<circle cx="48" cy="48" r="42" fill="#3a4c3e" stroke="#c5a15c" stroke-width="4"/>' +
      '<circle cx="48" cy="48" r="30" fill="#2a382d" stroke="#8ca684" stroke-width="2" stroke-dasharray="4 6"/>' +
      '<circle cx="48" cy="48" r="16" fill="' + (open ? '#7dbb7d' : '#c5a15c') + '"/>' +
      '<path d="' + (open ? 'M38 48 L45 55 L59 40' : 'M48 39 V52 M43 45 H53') + '" stroke="#1e2d21" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>'
    );
  }

  function treasureChestSvg(open) {
    return (
      '<svg viewBox="0 0 64 56" class="rr-chest-svg" aria-hidden="true">' +
      (open ? '<path d="M10 26 L16 8 H48 L54 26 Z" fill="#8f6336" stroke="#4f3318" stroke-width="2.5"/><circle cx="32" cy="24" r="12" fill="#f7d25b" opacity="0.55"/>' : '<path d="M10 26 Q32 10 54 26 Z" fill="#a87642" stroke="#4f3318" stroke-width="2.5"/>') +
      '<rect x="10" y="25" width="44" height="24" rx="4" fill="#8c5f32" stroke="#4f3318" stroke-width="2.5"/>' +
      '<rect x="27" y="24" width="10" height="11" rx="2" fill="#e5b949" stroke="#6d4f11" stroke-width="1.8"/>' +
      '</svg>'
    );
  }

  function compassRoseSvg() {
    return (
      '<svg viewBox="0 0 64 64" class="rr-compass-svg" aria-hidden="true">' +
      '<circle cx="32" cy="32" r="28" fill="#fbf4e2" stroke="#8f6b43" stroke-width="2.5"/>' +
      '<polygon points="32,8 37,32 32,28 27,32" fill="#b44f3c"/>' +
      '<polygon points="32,56 37,32 32,36 27,32" fill="#46604c"/>' +
      '<polygon points="8,32 32,27 28,32 32,37" fill="#6f8772"/>' +
      '<polygon points="56,32 32,27 36,32 32,37" fill="#6f8772"/>' +
      '<circle cx="32" cy="32" r="3.5" fill="#d9b252"/>' +
      '</svg>'
    );
  }

  /* -------------------------------------------------------------------------
     LIGHTWEIGHT STATE-BOUND FX BURSTS (auto-cleaned, reduced-motion safe)
     ------------------------------------------------------------------------- */
  function burst(container, kind, count) {
    if (!container || reducedMotion()) return;
    const total = Math.max(4, Math.min(12, count || 7));
    const palette = {
      sparkle: ['#f2c94c', '#82b57f', '#fff3c4'],
      coin:    ['#f0c040', '#ffe694', '#c99326'],
      clear:   ['#9ec494', '#f2d06b', '#ffffff'],
      error:   ['#d96e62', '#f2a49b'],
    }[kind] || ['#f2c94c', '#82b57f'];
    const wrap = document.createElement('div');
    wrap.className = 'rr-fx-burst';
    wrap.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < total; i++) {
      const p = document.createElement('span');
      const ang = (Math.PI * 2 * i) / total + (i % 2 ? 0.18 : -0.1);
      const dist = 24 + (i % 3) * 14;
      p.className = 'rr-fx-dot';
      p.style.backgroundColor = palette[i % palette.length];
      p.style.setProperty('--dx', Math.round(Math.cos(ang) * dist) + 'px');
      p.style.setProperty('--dy', Math.round(Math.sin(ang) * dist - 10) + 'px');
      wrap.append(p);
    }
    container.append(wrap);
    window.setTimeout(() => { wrap.remove(); }, 620);
  }

  function floatText(container, text, tone) {
    if (!container || reducedMotion()) return;
    const el = document.createElement('span');
    el.className = 'rr-fx-float' + (tone ? ' is-' + tone : '');
    el.textContent = text;
    el.setAttribute('aria-hidden', 'true');
    container.append(el);
    window.setTimeout(() => { el.remove(); }, 820);
  }

  root.RRGameArt = {
    sceneBackdrop,
    detectiveFigure,
    witnessPortrait,
    customerFigure,
    productSvg,
    explorerFigure,
    bridgeMaterialSvg,
    mirrorSvg,
    sunEmitterSvg,
    prismTargetSvg,
    vaultDialSvg,
    treasureChestSvg,
    compassRoseSvg,
    burst,
    floatText,
  };
})(typeof window !== 'undefined' ? window : globalThis);
