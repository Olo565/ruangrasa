const base = process.env.GAME_QA_BASE || 'http://127.0.0.1:8766';
const email = process.env.GAME_QA_EMAIL;
const password = process.env.GAME_QA_PASSWORD;
if (!email || !password) throw new Error('Synthetic QA credentials must be provided through environment variables.');
const chrome = 'http://127.0.0.1:9235';
const slugs = ['number-riddle','word-forge','cipher-cove','memory-cards','light-weaver','echo-rhythm','story-choices','sudoku','minesweeper','flow-connect','maze-garden','color-sort'];
const browserInfo = await (await fetch(`${chrome}/json/version`)).json();
const socket = new WebSocket(browserInfo.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
let id = 0, sessionId;
const pending = new Map(), exceptions = [], failedRequests = [];
socket.addEventListener('message', event => {
  const message = JSON.parse(event.data);
  if ((!message.sessionId || message.sessionId === sessionId) && message.method === 'Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
  if ((!message.sessionId || message.sessionId === sessionId) && message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') exceptions.push(message.params.args.map(arg => arg.value || arg.description || '').join(' '));
  if ((!message.sessionId || message.sessionId === sessionId) && message.method === 'Network.loadingFailed' && !message.params.canceled) failedRequests.push(message.params.errorText);
  if ((!message.sessionId || message.sessionId === sessionId) && message.method === 'Network.responseReceived' && message.params.response.status >= 400) failedRequests.push({ status: message.params.response.status, url: message.params.response.url });
  if (message.id && pending.has(message.id)) { const p = pending.get(message.id); pending.delete(message.id); message.error ? p.reject(new Error(message.error.message)) : p.resolve(message.result); }
});
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const commandId = ++id; pending.set(commandId, { resolve, reject }); socket.send(JSON.stringify({ id: commandId, method, params, ...(sessionId ? { sessionId } : {}) }));
  setTimeout(() => { if (pending.has(commandId)) { pending.delete(commandId); reject(new Error(`CDP timeout: ${method}`)); } }, 10000);
});
const target = await send('Target.createTarget', { url: 'about:blank' });
sessionId = (await send('Target.attachToTarget', { targetId: target.targetId, flatten: true })).sessionId;
const evaluate = async expression => { const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text); return result.result?.value; };
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const until = async (expression, timeout = 10000) => { const start = Date.now(); while (Date.now() - start < timeout) { const value = await evaluate(expression); if (value) return value; await wait(100); } throw new Error(`Timed out: ${expression}`); };
const navigate = async url => { await send('Page.navigate', { url }); await until(`location.href.startsWith(${JSON.stringify(url)}) && !!document.body`, 12000); await wait(150); };
await send('Page.enable'); await send('Runtime.enable'); await send('Console.enable'); await send('Network.enable'); await send('Network.clearBrowserCookies');
await send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
await navigate(`${base}/masuk`);
await until('document.querySelector("input[type=email]") && document.querySelector("input[type=password]")');
await evaluate(`(()=>{const form=document.querySelector('form');form.querySelector('input[type=email]').value=${JSON.stringify(email)};form.querySelector('input[type=password]').value=${JSON.stringify(password)};form.requestSubmit();return true})()`);
await until('location.pathname === "/dashboard"', 12000);
const results = [];
for (const slug of slugs) {
  await navigate(`${base}/eksplorasi/game/${slug}`);
  await until(`document.querySelector('#rr-game-root')?.dataset.gameSlug === ${JSON.stringify(slug)} && typeof window.RRMiniGameBoot === "function" && !!window.RRGameAudio`);
  await evaluate('document.querySelector("#game-start-btn")?.click()');
  await until('document.querySelector("#game-board")?.children.length > 0 && document.querySelector("#hud-level")?.textContent.trim().startsWith("1/")');
  await evaluate('document.querySelector("#game-levels-btn")?.click()');
  const result = await evaluate('(()=>({slug:document.querySelector("#rr-game-root")?.dataset.gameSlug,max:+document.querySelector("#rr-game-root")?.dataset.maxLevel,mapOpen:!document.querySelector("#game-level-map")?.hidden,tiles:document.querySelectorAll("#game-level-grid .rr-level-tile").length,audio:!!window.RRGameAudio,board:document.querySelector("#game-board")?.children.length>0}))()');
  result.passed = result.slug === slug && result.max === 60 && result.mapOpen && result.tiles === 60 && result.audio && result.board;
  results.push(result);
}
const report = { browser: await evaluate('navigator.userAgent'), regressionGames: results, exceptions, failedRequests, passed: results.length === 12 && results.every(result => result.passed) && !exceptions.length && !failedRequests.length };
const fs = await import('node:fs/promises');
await fs.writeFile('artifacts/mini-game-60level-qa/batch4-regression-12-browser-result.json', `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({ passed: report.passed, games: results, exceptions: exceptions.length, failedRequests: failedRequests.length }, null, 2));
await send('Target.closeTarget', { targetId: target.targetId }).catch(() => {}); socket.close();
if (!report.passed) process.exitCode = 1;
