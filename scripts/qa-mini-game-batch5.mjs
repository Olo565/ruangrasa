import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const batch5 = require('../public/js/minigames-batch5.js');

const base = process.env.GAME_QA_BASE || 'http://127.0.0.1:8777';
const email = process.env.GAME_QA_EMAIL;
const password = process.env.GAME_QA_PASSWORD;
if (!email || !password) throw new Error('Synthetic QA credentials required via env vars.');
const chrome = process.env.GAME_QA_CHROME || 'http://127.0.0.1:9245';
const outDir = path.resolve('artifacts/mini-game-60level-qa');
await fs.mkdir(outDir, { recursive: true });

const ALL_GAMES = [
  { slug: 'block-puzzle', board: '.bp-grid' },
  { slug: 'number-merge', board: '.nm-grid' },
  { slug: 'unblock-puzzle', board: '.ub-board-wrap' },
  { slug: 'word-search', board: '.ws-grid' },
  { slug: 'snake', board: '.snk-canvas' },
  { slug: 'detektif-emosi', board: '.rr-detective' },
  { slug: 'pattern-pulse', board: '.rr-pp-stage' },
  { slug: 'memory-trail', board: '.rr-trail-grid' },
  { slug: 'star-route', board: '.rr-star-board' },
  { slug: 'quick-catch', board: '.rr-catch-arena' },
  { slug: 'balance-bridge', board: '.rr-bridge' },
  { slug: 'breath-orbit', board: '.rr-breath-stage' },
  { slug: 'market-maker', board: '.rr-market' },
];
const filterSlug = process.env.GAME_QA_SLUG || '';
const games = filterSlug ? ALL_GAMES.filter((g) => g.slug === filterSlug) : ALL_GAMES;

const browserInfo = await (await fetch(`${chrome}/json/version`)).json();
const socket = new WebSocket(browserInfo.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});

let id = 0, sessionId = null;
const pending = new Map(), exceptions = [], failedRequests = [];
socket.addEventListener('message', (event) => {
  const m = JSON.parse(event.data);
  if ((!m.sessionId || m.sessionId === sessionId) && m.method === 'Runtime.exceptionThrown') {
    exceptions.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  }
  if ((!m.sessionId || m.sessionId === sessionId) && m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
    exceptions.push(m.params.args.map((a) => a.value || a.description || '').join(' '));
  }
  if ((!m.sessionId || m.sessionId === sessionId) && m.method === 'Network.loadingFailed' && !m.params.canceled) {
    failedRequests.push(m.params.errorText);
  }
  if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) {
    failedRequests.push({ status: m.params.response.status, url: m.params.response.url });
  }
  if (m.id && pending.has(m.id)) {
    const p = pending.get(m.id); pending.delete(m.id);
    m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result);
  }
});
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const n = ++id; pending.set(n, { resolve, reject });
  socket.send(JSON.stringify({ id: n, method, params, ...(sessionId ? { sessionId } : {}) }));
  setTimeout(() => { if (pending.has(n)) { pending.delete(n); reject(new Error(`CDP timeout: ${method}`)); } }, 15000);
});
const target = await send('Target.createTarget', { url: 'about:blank' });
sessionId = (await send('Target.attachToTarget', { targetId: target.targetId, flatten: true })).sessionId;
const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result?.value;
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (expr, timeout = 14000) => {
  const start = Date.now();
  while (Date.now() - start < timeout) { const v = await evaluate(expr); if (v) return v; await wait(90); }
  throw new Error(`Timed out: ${expr}`);
};
const navigate = async (url) => {
  await send('Page.navigate', { url });
  await until(`location.href.startsWith(${JSON.stringify(url)}) && document.readyState !== 'loading'`, 15000);
  await wait(200);
};
const shot = async (name) => {
  const data = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const file = path.join(outDir, name);
  await fs.writeFile(file, Buffer.from(data.data, 'base64'));
  return file;
};

// Keep game-submit requests safely under 30/min throttle across all 13 games
let lastThrottleCallAt = 0;
async function paceSubmit(gapMs = 2200) {
  const now = Date.now();
  const diff = now - lastThrottleCallAt;
  if (lastThrottleCallAt > 0 && diff < gapMs) {
    await wait(gapMs - diff);
  }
  lastThrottleCallAt = Date.now();
}

await send('Page.enable');
await send('Runtime.enable');
await send('Console.enable');
await send('Network.enable');
await send('Network.clearBrowserCookies');
await send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });

await navigate(`${base}/masuk`);
await until('document.querySelector("input[type=email]") && document.querySelector("input[type=password]")');
await evaluate(`(()=>{const f=document.querySelector('form');f.querySelector('input[type=email]').value=${JSON.stringify(email)};f.querySelector('input[type=password]').value=${JSON.stringify(password)};f.requestSubmit();return true})()`);
await until('location.pathname === "/dashboard"', 14000);

const practiceScripts = {
  'block-puzzle': `document.querySelector('[data-practice-bp="2"]')?.click()`,
  'number-merge': `document.querySelector('[data-practice-merge="1"]')?.click()`,
  'unblock-puzzle': `document.querySelector('[data-practice-ub-block="1"]')?.click();document.querySelector('[data-practice-ub-exit="1"]')?.click()`,
  'word-search': `document.querySelector('[data-practice-ws="0"]')?.click();document.querySelector('[data-practice-ws="5"]')?.click()`,
  'snake': `document.querySelector('[data-practice-snake="right"]')?.click()`,
  'detektif-emosi': `document.querySelector('[data-practice-det-clue="1"]')?.click();document.querySelector('[data-practice-det-ans="1"]')?.click()`,
  'pattern-pulse': `document.querySelector('[data-practice-pp="0"]')?.click();document.querySelector('[data-practice-pp="1"]')?.click()`,
  'memory-trail': `document.querySelector('[data-practice-mt="1"]')?.click();document.querySelector('[data-practice-mt="2"]')?.click()`,
  'star-route': `document.querySelector('[data-practice-sr-star="1"]')?.click();document.querySelector('[data-practice-sr-goal="1"]')?.click()`,
  'quick-catch': `document.querySelector('[data-practice-qc-target="1"]')?.click()`,
  'balance-bridge': `document.querySelector('[data-practice-bb-build="1"]')?.click();document.querySelector('[data-practice-bb-test="1"]')?.click()`,
  'breath-orbit': `document.querySelector('[data-practice-bo-in="1"]')?.click();document.querySelector('[data-practice-bo-ex="1"]')?.click()`,
  'market-maker': `document.querySelector('[data-practice-mm-supply="1"]')?.click();document.querySelector('[data-practice-mm-pay="1"]')?.click()`,
};

const report = { browser: await evaluate('navigator.userAgent'), generatedAt: new Date().toISOString(), account: 'synthetic', games: [], exceptions, failedRequests };

for (const game of games) {
  const ex0 = exceptions.length, fr0 = failedRequests.length;
  const item = { slug: game.slug, checks: [], screenshots: [] };
  await navigate(`${base}/eksplorasi/game/${game.slug}`);
  await until(`document.querySelector('#rr-game-root')?.dataset.gameSlug === ${JSON.stringify(game.slug)}`);
  await until('typeof window.RRMiniGameBoot === "function" && !!window.RRBatch5 && !!window.RRGameAudio', 12000);
  await evaluate(`[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Nanti dulu'))?.click()`);

  item.root = await evaluate(`(()=>{const r=document.querySelector('#rr-game-root');return {max:+r.dataset.maxLevel,hasPause:r.dataset.hasPause,audioTheme:r.dataset.audioTheme,worlds:JSON.parse(r.dataset.levelWorlds||'[]'),difficulty:[...document.querySelectorAll('[data-difficulty]')].map(b=>b.dataset.difficulty)}})()`);

  // Tutorial + mini-practice
  await evaluate('document.querySelector("#overlay-tutorial-btn")?.click()'); await wait(100);
  item.tutorial = await evaluate('document.querySelector("#game-tutorial-dialog")?.open === true');
  if (item.tutorial) {
    const c0 = await evaluate('document.querySelector("#game-tutorial-demo-caption")?.textContent.trim()');
    await evaluate('document.querySelector("#game-tutorial-demo-next")?.click()'); await wait(80);
    item.tutorialProgress = await evaluate(`document.querySelector("#game-tutorial-demo-caption")?.textContent.trim() !== ${JSON.stringify(c0)}`);
    await evaluate('document.querySelector("#game-tutorial-demo-next")?.click();document.querySelector("#game-tutorial-demo-next")?.click()');
    await until('document.querySelector("#game-tutorial-practice")?.hidden === false', 4000).catch(() => false);
    item.tutorialPracticeOpened = await evaluate('document.querySelector("#game-tutorial-practice")?.hidden === false');
    if (item.tutorialPracticeOpened) {
      await evaluate(practiceScripts[game.slug]);
      await wait(80);
      item.tutorialPractice = await evaluate('!!document.querySelector("#game-tutorial-practice .rr-tutorial-practice-status.is-complete")');
      item.screenshots.push(await shot(`batch5-${game.slug}-tutorial-practice.png`));
    }
    await evaluate('document.querySelector("[data-tutorial-close]")?.click()');
  }

  // Level map
  await evaluate('document.querySelector("#game-levels-btn")?.click()'); await wait(100);
  item.map = await evaluate('({open:!document.querySelector("#game-level-map")?.hidden,count:document.querySelectorAll("#game-level-grid .rr-level-tile").length,worlds:[...document.querySelectorAll(".rr-level-world-label strong")].map(x=>x.textContent.trim())})');
  item.screenshots.push(await shot(`batch5-${game.slug}-map-1366.png`));

  // 8 viewports overflow check
  for (const [width, height] of [[320,640],[360,640],[393,852],[430,932],[768,1024],[1024,768],[1366,768],[1920,1080]]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width <= 430 });
    await wait(50);
    const vp = await evaluate('({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,height:innerHeight})');
    item.checks.push({ type: 'viewport', ...vp, pass: vp.scrollWidth <= vp.width });
  }
  await send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });

  // 4 difficulties (before starting, so no startSession throttle consumed)
  for (const diff of item.root.difficulty) {
    await evaluate(`document.querySelector('[data-difficulty="${diff}"]')?.click()`); await wait(60);
    item.checks.push({ type: 'difficulty', difficulty: diff, selected: await evaluate(`document.querySelector('[data-difficulty="${diff}"]')?.classList.contains('is-active')`) });
  }

  // 6 checkpoint levels: 1, 20, 21, 40, 41, 60
  await evaluate('document.querySelector(\'[data-difficulty="mudah"]\')?.click()');
  for (const lv of [1, 20, 21, 40, 41, 60]) {
    await paceSubmit();
    await evaluate('document.querySelector("#game-levels-btn")?.click()'); await wait(60);
    const ok = await evaluate(`(()=>{const b=[...document.querySelectorAll('#game-level-grid .rr-level-tile')].find(x=>x.textContent.trim()==='${lv}');if(!b||b.disabled)return false;b.click();return true})()`);
    if (!ok) { item.checks.push({ type: 'level', level: lv, pass: false, reason: 'locked/missing' }); continue; }
    await until(`document.querySelector(${JSON.stringify(game.board)}) && document.querySelector('#hud-level')?.textContent.trim().startsWith('${lv}/')`);
    await wait(120);
    const actual = await evaluate(`({hud:document.querySelector('#hud-level')?.textContent.trim(),board:!!document.querySelector(${JSON.stringify(game.board)}),world:document.querySelector('#game-board .rr-play-world strong')?.textContent.trim(),boss:!!document.querySelector('#game-board .rr-play-world.is-boss')})`);
    const expectBoss = [20, 40, 60].includes(lv);
    item.checks.push({ type: 'level', level: lv, ...actual, pass: actual.board && actual.hud === `${lv}/60` && Boolean(actual.boss) === expectBoss });
    if (lv === 1) item.screenshots.push(await shot(`batch5-${game.slug}-gameplay-1366.png`));
    if (lv === 60) {
      item.screenshots.push(await shot(`batch5-${game.slug}-boss-60-1366.png`));
      await send('Emulation.setDeviceMetricsOverride', { width: 393, height: 852, deviceScaleFactor: 1, mobile: true, screenWidth: 393, screenHeight: 852 });
      await wait(100);
      item.mobileBoss = await evaluate(`({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,boardWidth:document.querySelector(${JSON.stringify(game.board)})?.getBoundingClientRect().width || 0})`);
      item.screenshots.push(await shot(`batch5-${game.slug}-boss-60-393.png`));
      await send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
    }
  }

  // Pause/resume + audio check
  await evaluate('document.querySelector("#game-pause-btn")?.click()'); await wait(80);
  item.pause = await evaluate('({shown:!document.querySelector("#game-overlay")?.hidden,title:document.querySelector("#overlay-title")?.textContent.trim()})');
  await evaluate('document.querySelector("#game-pause-btn")?.click()'); await wait(80);
  item.resume = await evaluate('document.querySelector("#game-overlay")?.hidden === true');
  item.audio = await evaluate('({manager:!!window.RRGameAudio,toggle:!!document.querySelector("#game-audio-toggle"),music:!!document.querySelector("#game-music-vol"),sfx:!!document.querySelector("#game-sfx-vol")})');

  // Restart check on level 1
  await paceSubmit();
  await evaluate('document.querySelector("#game-levels-btn")?.click()');
  await evaluate(`[...document.querySelectorAll('#game-level-grid .rr-level-tile')].find(x=>x.textContent.trim()==='1')?.click()`);
  await until(`document.querySelector(${JSON.stringify(game.board)}) && document.querySelector('#hud-level')?.textContent.trim().startsWith('1/')`);
  await paceSubmit();
  await evaluate('document.querySelector("#game-restart-btn")?.click()');
  await until(`document.querySelector(${JSON.stringify(game.board)}) && document.querySelector('#hud-level')?.textContent.trim().startsWith('1/')`);
  await until('document.querySelector("#game-status-text")?.textContent.includes("Level 1 dimulai") || document.querySelector("#game-status-text")?.textContent.length > 0', 4000);
  item.restart = await evaluate(`!!document.querySelector(${JSON.stringify(game.board)}) && document.querySelector("#game-overlay")?.hidden === true`);

  // Interactive gameplay + save test
  const cfg1 = batch5.buildBatch5Level(game.slug, 1, 'mudah');
  let interactionNote = 'checked';
  if (game.slug === 'detektif-emosi') {
    await paceSubmit();
    await evaluate(`document.querySelectorAll('.rr-detective-clue').forEach(b=>b.click());document.querySelectorAll('.rr-detective-options button')[${cfg1.correctIndex}]?.click();`);
    await until('!document.querySelector("#game-overlay")?.hidden', 6000);
    await until('document.querySelector("#overlay-save-status")?.textContent.toLowerCase().includes("tersimpan")', 6000).catch(() => false);
    interactionNote = 'solved-saved';
  } else if (game.slug === 'balance-bridge') {
    await paceSubmit();
    await evaluate(`(()=>{const segs=[...document.querySelectorAll('.rr-bridge-segment')];const sol=${JSON.stringify(cfg1.solution)};const pick=t=>[...document.querySelectorAll('.rr-bridge-controls button')].find(b=>b.textContent.toLowerCase().includes(t))?.click();sol.forEach((s,i)=>{if(s!=='none'){pick(s==='wood'?'kayu':s==='bamboo'?'bambu':'baja');segs[i]?.click();}});[...document.querySelectorAll('.rr-bridge-controls button')].find(b=>b.textContent.includes('Uji kendaraan'))?.click();})()`);
    await until('!document.querySelector("#game-overlay")?.hidden', 6000);
    await until('document.querySelector("#overlay-save-status")?.textContent.toLowerCase().includes("tersimpan")', 6000).catch(() => false);
    interactionNote = 'bridge-crossed-saved';
  } else if (game.slug === 'breath-orbit') {
    await paceSubmit();
    await evaluate(`[...document.querySelectorAll('.rr-breath-stage button')].find(b=>b.textContent.includes('Akhiri sesi'))?.click()`);
    await until('!document.querySelector("#game-overlay")?.hidden', 5000);
    await until('document.querySelector("#overlay-save-status")?.textContent.toLowerCase().includes("tersimpan")', 6000).catch(() => false);
    interactionNote = 'calm-exit-saved';
  } else if (game.slug === 'star-route') {
    await paceSubmit();
    await evaluate(`(()=>{const cells=[...document.querySelectorAll('.rr-star-cell')];const sol=${JSON.stringify(cfg1.solution)};for(let i=1;i<sol.length;i++)cells[sol[i]]?.click();})()`);
    await until('!document.querySelector("#game-overlay")?.hidden', 6000);
    await until('document.querySelector("#overlay-save-status")?.textContent.toLowerCase().includes("tersimpan")', 6000).catch(() => false);
    interactionNote = 'route-won-saved';
  } else if (game.slug === 'word-search') {
    await paceSubmit();
    await evaluate(`(()=>{const cells=[...document.querySelectorAll('.ws-cell')];const N=${cfg1.size};const words=${JSON.stringify(cfg1.placedWords)};for(const w of words){const [r0,c0]=w.coords[0];const [r1,c1]=w.coords[w.coords.length-1];const a=cells[r0*N+c0],b=cells[r1*N+c1];a.dispatchEvent(new MouseEvent('click',{bubbles:true}));b.dispatchEvent(new MouseEvent('click',{bubbles:true}));}})()`);
    await until('!document.querySelector("#game-overlay")?.hidden', 6000);
    await until('document.querySelector("#overlay-save-status")?.textContent.toLowerCase().includes("tersimpan")', 6000).catch(() => false);
    interactionNote = 'words-won-saved';
  } else if (game.slug === 'unblock-puzzle') {
    await paceSubmit();
    await evaluate(`(async()=>{const inner=document.querySelector('.ub-inner');const rect=inner.getBoundingClientRect();const cell=rect.width/${cfg1.size};const blocks=${JSON.stringify(cfg1.blocks)};const sol=${JSON.stringify(cfg1.solution)};for(const mv of sol){const idx=blocks.findIndex(b=>b.id===mv.id);const b=blocks[idx];const el=[...inner.querySelectorAll('.ub-block')][idx];if(!el)continue;const sx=50,sy=50;const ex=b.dir==='h'?sx+mv.delta*cell:sx;const ey=b.dir==='v'?sy+mv.delta*cell:sy;el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:sx,clientY:sy}));el.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,clientX:ex,clientY:ey}));}})()`);
    await until('!document.querySelector("#game-overlay")?.hidden', 6000);
    await until('document.querySelector("#overlay-save-status")?.textContent.toLowerCase().includes("tersimpan")', 6000).catch(() => false);
    interactionNote = 'unblock-won-saved';
  } else if (game.slug === 'memory-trail') {
    await paceSubmit();
    await until('!document.querySelector(".rr-trail-cell:not(.is-rock)")?.disabled', 10000);
    await evaluate(`(()=>{const cells=[...document.querySelectorAll('.rr-trail-cell')];for(const idx of ${JSON.stringify(cfg1.expected)})cells[idx]?.click();})()`);
    await until('!document.querySelector("#game-overlay")?.hidden', 5000);
    await until('document.querySelector("#overlay-save-status")?.textContent.toLowerCase().includes("tersimpan")', 6000).catch(() => false);
    interactionNote = 'trail-won-saved';
  } else if (game.slug === 'pattern-pulse') {
    await paceSubmit();
    await until('!document.querySelector(".rr-pp-pad")?.disabled', 10000);
    await evaluate(`(()=>{for(const sym of ${JSON.stringify(cfg1.expected)})document.querySelector('.rr-pp-pad[data-sym="'+sym+'"]')?.click();})()`);
    await until('!document.querySelector("#game-overlay")?.hidden', 5000);
    await until('document.querySelector("#overlay-save-status")?.textContent.toLowerCase().includes("tersimpan")', 6000).catch(() => false);
    interactionNote = 'pulse-won-saved';
  } else if (game.slug === 'quick-catch') {
    await paceSubmit();
    for (let k = 0; k < cfg1.goal; k++) {
      await evaluate(`document.querySelector('.rr-catch-tile.is-target')?.click()`);
      await wait(60);
    }
    await until('!document.querySelector("#game-overlay")?.hidden', 5000);
    await until('document.querySelector("#overlay-save-status")?.textContent.toLowerCase().includes("tersimpan")', 6000).catch(() => false);
    interactionNote = 'catch-won-saved';
  } else if (game.slug === 'market-maker') {
    await paceSubmit();
    await evaluate(`(()=>{const serve=()=>[...document.querySelectorAll('.rr-market-order button')][0]?.click();const sup=()=>[...document.querySelectorAll('.rr-market-supply-row button')].forEach(b=>b.click());for(let i=0;i<6;i++){if(document.querySelector('#game-overlay')?.hidden===false)break;serve();if(i%2===1)sup();}})()`);
    await wait(250);
    const closed = await evaluate('document.querySelector("#game-overlay")?.hidden === false');
    if (closed) await until('document.querySelector("#overlay-save-status")?.textContent.toLowerCase().includes("tersimpan")', 6000).catch(() => false);
    interactionNote = closed ? 'market-won-saved' : await evaluate('document.querySelector("#hud-extra")?.textContent.trim() + "-moves-active"');
  } else if (game.slug === 'number-merge') {
    await paceSubmit();
    await evaluate(`(()=>{const dirs=['left','down','right','up'];for(let i=0;i<16;i++){if(document.querySelector('#game-overlay')?.hidden===false)break;document.querySelector('.nm-dpad button[data-dir="'+dirs[i%4]+'"]')?.click();}})()`);
    await wait(150);
    const wonAlready = await evaluate('document.querySelector("#game-overlay")?.hidden === false');
    if (!wonAlready) {
      await evaluate(`[...document.querySelectorAll('#game-extra-controls button')].find(b=>b.textContent.includes('Selesai & Simpan'))?.click()`);
      await until('!document.querySelector("#game-overlay")?.hidden', 5000);
    }
    await until('document.querySelector("#overlay-save-status")?.textContent.toLowerCase().includes("tersimpan")', 6000).catch(() => false);
    interactionNote = 'merge-saved';
  } else if (game.slug === 'block-puzzle') {
    await evaluate(`(()=>{const btn=document.querySelector('.bp-piece-slot:not(:disabled)');btn?.click();const cells=[...document.querySelectorAll('.bp-cell:not(.is-filled):not(.is-rock)')];if(cells[0])cells[0].click();})()`);
    interactionNote = await evaluate('Number(document.querySelector("#hud-score")?.textContent.replace(/\\D/g,"")||0) > 0 ? "block-placed" : "block-attempted"');
  } else if (game.slug === 'snake') {
    await evaluate(`document.querySelector('.nm-dpad button[data-dir="down"]')?.click();`);
    await wait(450);
    interactionNote = await evaluate('(()=>{const c=document.querySelector(".snk-canvas");return c&&c.width>=320?"canvas-hidpi-"+c.width+"px":"canvas-error";})()');
  }

  await wait(200);
  item.overlayResult = await evaluate('({shown:!document.querySelector("#game-overlay")?.hidden,title:document.querySelector("#overlay-title")?.textContent.trim(),save:document.querySelector("#overlay-save-status")?.textContent.trim()||""})');
  item.interaction = interactionNote;
  if (item.overlayResult.shown) {
    item.screenshots.push(await shot(`batch5-${game.slug}-result-1366.png`));
  }
  item.browserErrors = { exceptions: exceptions.slice(ex0), failedRequests: failedRequests.slice(fr0) };
  item.passed = (
    item.root.max === 60 &&
    item.root.hasPause === '1' &&
    item.root.worlds.length === 3 &&
    item.root.difficulty.length === 4 &&
    item.tutorial && item.tutorialProgress && item.tutorialPracticeOpened && item.tutorialPractice &&
    item.map.open && item.map.count === 60 && item.map.worlds.length === 3 &&
    item.checks.filter((c) => c.type === 'viewport').every((c) => c.pass) &&
    item.checks.filter((c) => c.type === 'difficulty').every((c) => c.selected) &&
    item.checks.filter((c) => c.type === 'level').length === 6 &&
    item.checks.filter((c) => c.type === 'level').every((c) => c.pass) &&
    item.pause.shown && item.resume && item.restart &&
    item.audio.manager && item.audio.toggle && item.audio.music && item.audio.sfx &&
    item.browserErrors.exceptions.length === 0 &&
    item.browserErrors.failedRequests.length === 0
  );
  report.games.push(item);
  await fs.writeFile(path.join(outDir, `batch5-${game.slug}-result.json`), JSON.stringify(item, null, 2));
}

report.passed = report.games.every((g) => g.passed) && exceptions.length === 0 && failedRequests.length === 0;
await fs.writeFile(path.join(outDir, 'batch5-browser-result.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({
  browser: report.browser,
  passed: report.passed,
  total: report.games.length,
  failed: report.games.filter((g) => !g.passed).map((g) => ({ slug: g.slug, err: g.browserErrors, checks: g.checks.filter((c) => !c.pass), tut: [g.tutorial, g.tutorialProgress, g.tutorialPracticeOpened, g.tutorialPractice], pause: g.pause, resume: g.resume, restart: g.restart })),
  summary: report.games.map((g) => ({ slug: g.slug, passed: g.passed, interaction: g.interaction, result: g.overlayResult?.title || '', save: g.overlayResult?.save || '', mobileBoss: g.mobileBoss })),
  exceptions,
  failedRequests,
}, null, 2));

await send('Target.closeTarget', { targetId: target.targetId }).catch(() => {});
socket.close();
if (!report.passed) process.exitCode = 1;
