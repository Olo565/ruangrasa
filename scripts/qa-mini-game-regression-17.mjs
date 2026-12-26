import fs from 'node:fs/promises';
import path from 'node:path';

const base = process.env.GAME_QA_BASE || 'http://127.0.0.1:8777';
const email = process.env.GAME_QA_EMAIL;
const password = process.env.GAME_QA_PASSWORD;
if (!email || !password) throw new Error('Synthetic QA credentials required via env vars.');
const chrome = process.env.GAME_QA_CHROME || 'http://127.0.0.1:9245';
const outDir = path.resolve('artifacts/mini-game-60level-qa');
await fs.mkdir(outDir, { recursive: true });

const OLD_17 = [
  { slug: 'number-riddle', board: '.rr-number-panel' },
  { slug: 'word-forge', board: '.rr-word-rack' },
  { slug: 'cipher-cove', board: '.rr-cipher-vault' },
  { slug: 'memory-cards', board: '.mem-grid' },
  { slug: 'light-weaver', board: '.rr-light-board' },
  { slug: 'echo-rhythm', board: '.rr-rhythm-stage' },
  { slug: 'story-choices', board: '.rr-story-card' },
  { slug: 'sudoku', board: '.sdk-grid' },
  { slug: 'minesweeper', board: '.ms-grid' },
  { slug: 'flow-connect', board: '.fc-svg-wrap' },
  { slug: 'maze-garden', board: '.rr-maze-grid' },
  { slug: 'color-sort', board: '.cs-rack' },
  { slug: 'tile-tactician', board: '.rr-tile-board' },
  { slug: 'signal-sleuth', board: '.rr-signal-case' },
  { slug: 'logic-lock', board: '.rr-lock-vault' },
  { slug: 'treasure-map', board: '.rr-treasure-map' },
  { slug: 'wildlife-rescue', board: '.rr-rescue-scene' },
];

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
  if ((!m.sessionId || m.sessionId === sessionId) && m.method === 'Runtime.exceptionThrown') exceptions.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if ((!m.sessionId || m.sessionId === sessionId) && m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') exceptions.push(m.params.args.map((a) => a.value || a.description || '').join(' '));
  if ((!m.sessionId || m.sessionId === sessionId) && m.method === 'Network.loadingFailed' && !m.params.canceled) failedRequests.push(m.params.errorText);
  if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) failedRequests.push({ status: m.params.response.status, url: m.params.response.url });
  if (m.id && pending.has(m.id)) {
    const p = pending.get(m.id); pending.delete(m.id);
    m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result);
  }
});
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const n = ++id; pending.set(n, { resolve, reject });
  socket.send(JSON.stringify({ id: n, method, params, ...(sessionId ? { sessionId } : {}) }));
  setTimeout(() => { if (pending.has(n)) { pending.delete(n); reject(new Error(`CDP timeout: ${method}`)); } }, 12000);
});
const target = await send('Target.createTarget', { url: 'about:blank' });
sessionId = (await send('Target.attachToTarget', { targetId: target.targetId, flatten: true })).sessionId;
const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result?.value;
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (expr, timeout = 10000) => {
  const start = Date.now();
  while (Date.now() - start < timeout) { const v = await evaluate(expr); if (v) return v; await wait(90); }
  throw new Error(`Timed out: ${expr}`);
};
const navigate = async (url) => {
  await send('Page.navigate', { url });
  await until(`location.href.startsWith(${JSON.stringify(url)}) && document.readyState !== 'loading'`, 14000);
  await wait(200);
};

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

const report = { browser: await evaluate('navigator.userAgent'), generatedAt: new Date().toISOString(), regressionGames: [], exceptions, failedRequests };

let lastThrottleCallAt = 0;
async function paceSubmit(gapMs = 2200) {
  const now = Date.now();
  const diff = now - lastThrottleCallAt;
  if (lastThrottleCallAt > 0 && diff < gapMs) await wait(gapMs - diff);
  lastThrottleCallAt = Date.now();
}

for (const g of OLD_17) {
  await paceSubmit();
  await navigate(`${base}/eksplorasi/game/${g.slug}`);
  await until(`document.querySelector('#rr-game-root')?.dataset.gameSlug === ${JSON.stringify(g.slug)}`);
  await until('typeof window.RRMiniGameBoot === "function" && !!window.RRGameAudio', 10000);
  await evaluate(`[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Nanti dulu'))?.click()`);

  const meta = await evaluate(`(()=>{const r=document.querySelector('#rr-game-root');return {max:+r.dataset.maxLevel,worlds:JSON.parse(r.dataset.levelWorlds||'[]').length,diffs:document.querySelectorAll('[data-difficulty]').length,audio:!!window.RRGameAudio}})()`);
  await evaluate('document.querySelector("#overlay-tutorial-btn")?.click()'); await wait(80);
  const tutOpen = await evaluate('document.querySelector("#game-tutorial-dialog")?.open === true');
  // Cycle through all 3 demo steps to verify non-Batch-4 tutorial demo returns cleanly to step 1 instead of opening empty practice
  await evaluate('document.querySelector("#game-tutorial-demo-next")?.click();document.querySelector("#game-tutorial-demo-next")?.click();document.querySelector("#game-tutorial-demo-next")?.click();');
  await wait(80);
  const tutAfter = await evaluate(`({practiceHidden:document.querySelector("#game-tutorial-practice")?.hidden,open:document.querySelector("#game-tutorial-dialog")?.open === true})`);
  await evaluate('document.querySelector("[data-tutorial-close]")?.click()');

  await evaluate('document.querySelector("#game-levels-btn")?.click()'); await wait(60);
  const mapInfo = await evaluate('({open:!document.querySelector("#game-level-map")?.hidden,tiles:document.querySelectorAll("#game-level-grid .rr-level-tile").length})');
  await evaluate('[...document.querySelectorAll("#game-level-grid .rr-level-tile")].find(b=>b.textContent.trim()==="1")?.click()');
  await until(`document.querySelector(${JSON.stringify(g.board)}) || document.querySelector('#game-board')?.children.length > 0`, 8000);
  const board = await evaluate(`!!document.querySelector('#game-board')?.children.length`);

  let storyTouch = null;
  if (g.slug === 'story-choices') {
    await send('Emulation.setDeviceMetricsOverride', { width: 393, height: 852, deviceScaleFactor: 1, mobile: true, screenWidth: 393, screenHeight: 852 });
    await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await wait(140);
    const rect = await evaluate(`(()=>{const b=document.querySelector('.rr-story-choice');if(!b)return null;b.scrollIntoView({block:'center',behavior:'instant'});const r=b.getBoundingClientRect();return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),before:document.querySelector('.rr-story-chapter')?.textContent.trim()};})()`);
    if (rect) {
      await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: rect.x, y: rect.y, radiusX: 6, radiusY: 6, force: 1, id: 1 }] });
      await wait(60);
      await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await wait(220);
    }
    const afterButtons = await evaluate('[...document.querySelectorAll(".rr-story-choices button")].map(b=>b.textContent.trim())');
    storyTouch = { advanced: afterButtons.some(t => t.includes('Lanjutkan cerita') || t.includes('Tutup cerita')), buttonsAfter: afterButtons };
    await send('Emulation.setTouchEmulationEnabled', { enabled: false });
    await send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
  }

  const passed = meta.max === 60 && meta.worlds === 3 && meta.diffs === 4 && meta.audio && tutOpen && tutAfter.open && mapInfo.open && mapInfo.tiles === 60 && board && (storyTouch === null || storyTouch.advanced);
  report.regressionGames.push({ slug: g.slug, ...meta, tutOpen, tutAfter, mapInfo, board, ...(storyTouch ? { storyTouch } : {}), passed });
}

report.passed = report.regressionGames.every((g) => g.passed) && exceptions.length === 0 && failedRequests.length === 0;
await fs.writeFile(path.join(outDir, 'batch5-regression-17-browser-result.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
await send('Target.closeTarget', { targetId: target.targetId }).catch(() => {});
socket.close();
if (!report.passed) process.exitCode = 1;
