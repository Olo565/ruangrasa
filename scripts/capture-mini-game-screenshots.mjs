import fs from 'node:fs/promises';
import path from 'node:path';

const base = process.env.GAME_QA_URL || 'http://127.0.0.1:8000';
const slugs = [
  'block-puzzle', 'number-merge', 'sudoku', 'minesweeper', 'memory-cards', 'flow-connect',
  'unblock-puzzle', 'word-search', 'color-sort', 'snake', 'detektif-emosi', 'pattern-pulse',
  'cipher-cove', 'word-forge', 'memory-trail', 'maze-garden', 'star-route', 'light-weaver',
  'quick-catch', 'echo-rhythm', 'story-choices', 'balance-bridge', 'number-riddle',
  'tile-tactician', 'signal-sleuth', 'breath-orbit', 'treasure-map', 'logic-lock',
  'wildlife-rescue', 'market-maker',
];
const target = await (await fetch(`http://127.0.0.1:9222/json/new?${encodeURIComponent(`${base}/dashboard`)}`, { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
let id = 0;
const pending = new Map();
const errors = [];
ws.addEventListener('message', (event) => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
  if (message.id && pending.has(message.id)) {
    const current = pending.get(message.id);
    pending.delete(message.id);
    message.error ? current.reject(new Error(message.error.message)) : current.resolve(message.result);
  }
});
function send(method, params = {}) {
  const command = ++id;
  ws.send(JSON.stringify({ id: command, method, params }));
  return new Promise((resolve, reject) => pending.set(command, { resolve, reject }));
}
async function evalPage(expression) {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  return result.result?.value;
}
async function wait(ms) { await new Promise((resolve) => setTimeout(resolve, ms)); }
async function navigate(url) {
  await send('Page.navigate', { url });
  const expected = new URL(url).pathname;
  for (let attempt = 0; attempt < 60; attempt++) {
    const current = await evalPage('location.pathname');
    if (current === expected || (expected === '/masuk' && current === '/dashboard')) { await wait(150); return; }
    await wait(150);
  }
  throw new Error(`Navigation timeout: ${expected}`);
}
async function shot(destination) {
  const capture = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await fs.mkdir(path.dirname(destination), { recursive: true });
  await fs.writeFile(destination, Buffer.from(capture.data, 'base64'));
}
async function dismissChat() {
  await evalPage(`(() => [...document.querySelectorAll('button')].find(b=>b.textContent.includes('Nanti dulu'))?.click())()`);
}

await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
await navigate(`${base}/dashboard`);
if (await evalPage('location.pathname') === '/masuk') {
  throw new Error('QA requires an already signed-in Chrome session; automatic login is disabled.');
  await wait(1300);
}

const results = [];
for (const slug of slugs) {
  await navigate(`${base}/eksplorasi/game/${slug}`);
  await dismissChat();
  const header = await evalPage(`({path:location.pathname,title:document.querySelector('#rr-game-root h1')?.textContent})`);
  await evalPage(`document.querySelector('#game-viewport')?.scrollIntoView({block:'center'})`);
  await wait(120);
  await shot(`artifacts/game-qa/${slug}/menu-desktop-1366.png`);
  await evalPage(`document.querySelector('#game-how-to-play-btn')?.click()`);
  await wait(120);
  const tutorial = await evalPage('document.querySelector("#game-tutorial-dialog")?.open === true');
  await shot(`artifacts/game-qa/${slug}/tutorial-desktop-1366.png`);
  await evalPage(`document.querySelector('[data-tutorial-close]')?.click();document.querySelector('#game-start-btn')?.click()`);
  await wait(550);
  await dismissChat();
  const gameplay = await evalPage(`({cells:document.querySelector('#game-board')?.children.length||0,active:document.querySelector('#game-overlay')?.hidden===true})`);
  await evalPage(`document.querySelector('#game-viewport')?.scrollIntoView({block:'center'})`);
  await wait(120);
  await shot(`artifacts/game-qa/${slug}/gameplay-desktop-1366.png`);
  results.push({ slug, route: header.path === `/eksplorasi/game/${slug}`, title: header.title, tutorial, gameplay: gameplay.cells > 0 && gameplay.active });
}

const pass = results.length === 30 && results.every((row) => row.route && row.tutorial && row.gameplay) && errors.length === 0;
const report = { status: pass ? 'PASS' : 'FAIL', chrome: await evalPage('navigator.userAgent'), viewport: await evalPage('({width:innerWidth,height:innerHeight})'), results, consoleErrors: errors };
await fs.writeFile('artifacts/game-qa/chrome-capture-results.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
ws.close();
if (!pass) process.exitCode = 1;
