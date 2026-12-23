const base = process.env.GAME_QA_URL || 'http://127.0.0.1:8000';
const url = `${base}/eksplorasi/game/star-route`;
const target = await (await fetch(`http://127.0.0.1:9222/json/new?${encodeURIComponent(url)}`, { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
let id = 0;
const pending = new Map();
const errors = [];
ws.addEventListener('message', event => {
  const m = JSON.parse(event.data);
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(Error(m.error.message)) : p.resolve(m.result); }
});
const send = (method, params = {}) => { const n = ++id; ws.send(JSON.stringify({ id: n, method, params })); return new Promise((resolve, reject) => pending.set(n, { resolve, reject })); };
const evaluate = async expression => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result?.value; };
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const gotoGame = async () => { await send('Page.navigate', { url }); for (let i = 0; i < 100; i++) { const path = await evaluate('location.pathname'); if (path === '/eksplorasi/game/star-route' || path === '/masuk') break; await wait(100); } if (await evaluate("location.pathname==='/masuk'")) { throw new Error('QA requires an already signed-in Chrome session; automatic login is disabled.'); await wait(1200); await send('Page.navigate', { url }); } for (let i = 0; i < 100; i++) { if (await evaluate("location.pathname==='/eksplorasi/game/star-route' && !!document.querySelector('#game-levels-btn')")) return; await wait(100); } throw Error('Star Route page did not load'); };
await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable'); await send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false }); await gotoGame(); await wait(300); await evaluate(`document.querySelector('[data-difficulty="mudah"]')?.click()`);
const outcomes = []; const signatures = [];
function findRoute(board, stars, rocks, maxSteps, size = 5) {
  const goal = size * size - 1, required = new Set(stars), path = [0], seen = new Set(path);
  const dfs = (at, found, remaining) => {
    if (at === goal) return [...required].every(x => found.has(x)) ? path.slice() : null;
    if (remaining <= 0) return null;
    const row = Math.floor(at / size), col = at % size;
    const options = [col ? at - 1 : -1, col < size - 1 ? at + 1 : -1, row ? at - size : -1, row < size - 1 ? at + size : -1]
      .filter(next => next >= 0 && !rocks.has(next) && !seen.has(next))
      .sort((a, b) => Math.min(...[...required].filter(x => !found.has(x)).map(x => Math.abs(a % size - x % size) + Math.abs(Math.floor(a / size) - Math.floor(x / size)))) - Math.min(...[...required].filter(x => !found.has(x)).map(x => Math.abs(b % size - x % size) + Math.abs(Math.floor(b / size) - Math.floor(x / size)))));
    for (const next of options) {
      if (next === goal && [...required].some(x => x !== goal && !found.has(x))) continue;
      const nextFound = new Set(found); if (required.has(next)) nextFound.add(next);
      seen.add(next); path.push(next); const result = dfs(next, nextFound, remaining - 1); if (result) return result; path.pop(); seen.delete(next);
    }
    return null;
  };
  for (let depth = 8; depth <= maxSteps; depth++) { const result = dfs(0, new Set(required.has(0) ? [0] : []), depth); if (result) return result; }
  return null;
}
for (let level = 26; level <= 30; level++) {
  if (level === 26) { await evaluate(`document.querySelector('#game-levels-btn').click()`); for (let i = 0; i < 30; i++) { const ok = await evaluate(`[...document.querySelectorAll('#game-level-grid button')].find(b=>b.textContent.trim()==='26')?.disabled===false`); if (ok) { await evaluate(`[...document.querySelectorAll('#game-level-grid button')].find(b=>b.textContent.trim()==='26')?.click()`); break; } await wait(100); } }
  else { await evaluate(`document.querySelector('#overlay-primary-btn').click()`); }
  let ready = false; for (let i = 0; i < 80; i++) { ready = await evaluate(`document.querySelectorAll('.rr-star-cell').length===25 && Number(document.querySelector('#rr-game-root').dataset.initialLevel)===${level}`); if (ready) break; await wait(100); } if (!ready) throw Error(`Level ${level} board did not start`);
  const config = await evaluate(`({stars:[...document.querySelectorAll('.rr-star-cell')].flatMap((b,i)=>b.classList.contains('is-star')?[i]:[]),rocks:[...document.querySelectorAll('.rr-star-cell')].flatMap((b,i)=>b.classList.contains('is-rock')?[i]:[]),board:[...document.querySelectorAll('.rr-star-cell')].map(b=>({star:b.classList.contains('is-star'),rock:b.classList.contains('is-rock')})),level:Number(document.querySelector('#rr-game-root').dataset.initialLevel)})`);
  const remaining = Number((await evaluate(`document.querySelector('.rr-star-status')?.textContent.match(/(\\d+) langkah tersisa/)?.[1]||0`)));
  signatures.push(JSON.stringify({ stars: config.stars, rocks: config.rocks })); const solution = findRoute(config.board, config.stars, new Set(config.rocks), remaining); if (!solution) throw Error(`No route through visible level ${level} objectives within ${remaining} steps`);
  for (const cell of solution.slice(1)) { await evaluate(`document.querySelectorAll('.rr-star-cell')[${cell}].click()`); await wait(25); }
  let saved = false; for (let i = 0; i < 80; i++) { saved = await evaluate(`/tersimpan|rekor/i.test(document.querySelector('#overlay-save-status')?.textContent||'')`); if (saved) break; await wait(100); }
  const result = await evaluate(`({open:document.querySelector('#game-overlay')?.hidden===false,title:document.querySelector('#overlay-title')?.textContent,desc:document.querySelector('#overlay-desc')?.textContent,save:document.querySelector('#overlay-save-status')?.textContent,moves:document.querySelector('#hud-moves')?.textContent,level:Number(document.querySelector('#rr-game-root').dataset.initialLevel)})`);
  outcomes.push({ level, config: { stars: config.stars, rocks: config.rocks }, solution, result });
  if (!result.open || !/selesai/i.test(result.title || '') || !saved) throw Error(`Level ${level} did not complete and save: ${JSON.stringify({ config, solution, result, saved })}`);
}
await send('Emulation.setDeviceMetricsOverride', { width: 393, height: 844, deviceScaleFactor: 1, mobile: true }); await wait(100); const mobile = { width: await evaluate('innerWidth'), scrollWidth: await evaluate('document.documentElement.scrollWidth') };
const fs = await import('node:fs/promises'); await fs.mkdir('artifacts/game-qa/star-route', { recursive: true }); const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }); await fs.writeFile('artifacts/game-qa/star-route/level-20-mobile-393.png', Buffer.from(shot.data, 'base64'));
const distinctLevelConfigs = new Set(signatures).size; const report = { status: outcomes.length === 5 && distinctLevelConfigs === 5 && mobile.scrollWidth <= mobile.width && errors.length === 0 && outcomes.every(o=>/tersimpan|rekor/i.test(o.result.save||'')) ? 'PASS' : 'FAIL', browser: await evaluate('navigator.userAgent'), distinctLevelConfigs, outcomes, allResultsSaved: outcomes.every(o=>/tersimpan|rekor/i.test(o.result.save||'')), mobile, errors }; await fs.writeFile('artifacts/game-qa/star-route/levels-26-30-browser-result.json', JSON.stringify(report, null, 2)); console.log(JSON.stringify(report, null, 2)); ws.close(); if (report.status !== 'PASS') process.exitCode = 1;








