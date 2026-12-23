const base = process.env.GAME_QA_URL || 'http://127.0.0.1:8000';
const target = await (await fetch(`http://127.0.0.1:9222/json/new?${encodeURIComponent(`${base}/dashboard`)}`, { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
let id = 0;
const pending = new Map();
const errors = [];
ws.addEventListener('message', event => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
  if (message.id && pending.has(message.id)) {
    const request = pending.get(message.id); pending.delete(message.id);
    message.error ? request.reject(new Error(message.error.message)) : request.resolve(message.result);
  }
});
const send = (method, params = {}) => {
  const command = ++id; ws.send(JSON.stringify({ id: command, method, params }));
  return new Promise((resolve, reject) => pending.set(command, { resolve, reject }));
};
const evaluate = async expression => {
  const response = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.text);
  return response.result?.value;
};
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const navigate = async url => {
  await send('Page.navigate', { url });
  const expected = new URL(url).pathname;
  for (let attempt = 0; attempt < 60; attempt++) {
    const current = await evaluate('location.pathname');
    if (current === expected || (expected === '/masuk' && current === '/dashboard')) return wait(150);
    await wait(150);
  }
  throw new Error(`Navigation timed out: ${expected}`);
};
await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
await navigate(`${base}/dashboard`);
if (await evaluate('location.pathname') === '/masuk') {
  throw new Error('QA requires an already signed-in Chrome session; automatic login is disabled.');
  await wait(1500);
}
await navigate(`${base}/eksplorasi/game/memory-trail`);
await evaluate(`document.querySelector('#game-start-btn')?.click()`);
await wait(250);
await evaluate(`(() => {window.__trailPreview=[];const board=document.querySelector('#game-board');window.__trailObserver=new MutationObserver(records=>{for(const record of records){if(record.target instanceof HTMLElement&&record.target.classList.contains('is-preview')){const i=[...board.querySelectorAll('.rr-trail-cell')].indexOf(record.target);if(i>=0&&!window.__trailPreview.includes(i))window.__trailPreview.push(i);}}});board.querySelectorAll('.rr-trail-cell').forEach(cell=>window.__trailObserver.observe(cell,{attributes:true,attributeFilter:['class']}));})()`);
await wait(5500);
const sequence = await evaluate('window.__trailPreview');
await evaluate(`window.__trailObserver?.disconnect()`);
for (const index of sequence) await evaluate(`document.querySelectorAll('.rr-trail-cell')[${index}]?.click()`);
await wait(1000);
const result = await evaluate(`({cells:document.querySelectorAll('.rr-trail-cell').length,sequence:window.__trailPreview,overlayOpen:document.querySelector('#game-overlay')?.hidden===false,title:document.querySelector('#overlay-title')?.textContent,save:document.querySelector('#overlay-save-status')?.textContent,viewport:{width:innerWidth,scrollWidth:document.documentElement.scrollWidth}})`);
const screenshot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
await (await import('node:fs/promises')).mkdir('artifacts/game-qa/memory-trail', { recursive: true });
await (await import('node:fs/promises')).writeFile('artifacts/game-qa/memory-trail/result-desktop-1366.png', Buffer.from(screenshot.data, 'base64'));
await send('Emulation.setDeviceMetricsOverride', { width: 320, height: 780, deviceScaleFactor: 1, mobile: true });
await wait(200);
result.mobile = await evaluate(`({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,grid:document.querySelector('.rr-trail-cell')?.getBoundingClientRect().width})`);
await evaluate(`(() => { [...document.querySelectorAll('button')].find(button=>button.textContent.includes('Nanti dulu'))?.click();document.querySelector('#game-viewport')?.scrollIntoView({block:'center'}); })()`);
await wait(250);
const mobileShot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
await (await import('node:fs/promises')).writeFile('artifacts/game-qa/memory-trail/result-mobile-320.png', Buffer.from(mobileShot.data, 'base64'));
const status = result.cells === 25 && result.sequence.length >= 5 && result.overlayOpen && /selesai/i.test(result.title || '') && /tersimpan|rekor/i.test(result.save || '') && result.mobile.scrollWidth <= result.mobile.width && errors.length === 0 ? 'PASS' : 'FAIL';
const report = { status, browser: await evaluate('navigator.userAgent'), result, consoleErrors: errors };
await (await import('node:fs/promises')).writeFile('artifacts/game-qa/memory-trail/browser-result.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
ws.close();
if (status !== 'PASS') process.exitCode = 1;
