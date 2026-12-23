const base = process.env.GAME_QA_URL || 'http://127.0.0.1:8000';
const targets = await (await fetch('http://127.0.0.1:9222/json/list')).json();
const target = targets.find((item) => item.type === 'page' && item.url.startsWith(base) && item.url.includes('/eksplorasi/game/') && item.webSocketDebuggerUrl);
if (!target) throw new Error('No existing RuangRasa game tab found. No Chrome tab was opened.');

const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
let commandId = 0;
const pending = new Map();
const errors = [];
const failures = [];
ws.addEventListener('message', (event) => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
  if (message.method === 'Network.loadingFailed' && message.params.errorText !== 'net::ERR_ABORTED') failures.push(message.params.errorText);
  if (message.id && pending.has(message.id)) {
    const item = pending.get(message.id);
    pending.delete(message.id);
    message.error ? item.reject(new Error(message.error.message)) : item.resolve(message.result);
  }
});
function send(method, params = {}) {
  const id = ++commandId;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}
async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result?.value;
}
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function until(expression, timeout = 12000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    const value = await evaluate(expression);
    if (value) return value;
    await wait(120);
  }
  throw new Error(`Timed out: ${expression}`);
}

await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
try {
const before = await evaluate(`({path:location.pathname,authenticated:[...document.querySelectorAll('a,button')].some(el=>/logout|keluar/i.test(el.textContent)),title:document.title})`);
if (!before.authenticated || before.path === '/masuk') {
  ws.close();
  throw new Error('Existing Chrome tab is not authenticated. No login was attempted and no tab was closed.');
}

await send('Page.navigate', { url: `${base}/eksplorasi/game/market-maker` });
const ready = await until(`location.pathname==='/eksplorasi/game/market-maker' && !!document.querySelector('#game-start-btn')`);
const layout = await evaluate(`(() => {const board=document.querySelector('#game-viewport'),guide=document.querySelector('.rr-game-controls-guide'),rank=document.querySelector('.rr-game-rank');return {path:location.pathname,guideCollapsed:guide instanceof HTMLDetailsElement&&!guide.open,rankCollapsed:rank instanceof HTMLDetailsElement&&!rank.open,boardTop:Math.round(board.getBoundingClientRect().top+scrollY),rankHeight:Math.round(rank.getBoundingClientRect().height),guideHeight:Math.round(guide.getBoundingClientRect().height),viewport:innerWidth};})()`);
if (!layout.guideCollapsed || !layout.rankCollapsed) throw new Error(`The new collapsed game panels did not render: ${JSON.stringify(layout)}`);

await send('Emulation.setDeviceMetricsOverride', { width: 393, height: 852, deviceScaleFactor: 1, mobile: true });
await wait(250);
const mobileLayout = await evaluate(`({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,boardTop:Math.round(document.querySelector('#game-viewport').getBoundingClientRect().top)})`);
const menuShot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
const fs = await import('node:fs/promises');
await fs.mkdir('artifacts/game-qa/market-maker', { recursive: true });
await fs.writeFile('artifacts/game-qa/market-maker/existing-session-menu-mobile-393.png', Buffer.from(menuShot.data, 'base64'));

await evaluate(`document.querySelector('#game-start-btn').click()`);
await until(`document.querySelector('.rr-market-order') && document.querySelector('.rr-market-product input[type=range]')`);
await wait(1400);
const gameplayLayout = await evaluate(`({width:innerWidth,scrollY:Math.round(scrollY),boardTop:Math.round(document.querySelector('#game-viewport').getBoundingClientRect().top),activeBoard:document.querySelector('#game-viewport').getBoundingClientRect().top<innerHeight-100})`);
const gameplayShot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
await fs.writeFile('artifacts/game-qa/market-maker/existing-session-gameplay-mobile-393.png', Buffer.from(gameplayShot.data, 'base64'));
const firstOrder = await evaluate(`(() => {const card=document.querySelector('.rr-market-order'),match=card?.innerText.match(/Mencari (\\d+) (.*?) · budget (\\d+)/),product=[...document.querySelectorAll('.rr-market-product')].find(item=>item.querySelector('h4')?.textContent.toLocaleLowerCase('id-ID')===match?.[2].toLocaleLowerCase('id-ID')),range=product?.querySelector('input[type=range]');return {text:card?.innerText,product:match?.[2],budget:Number(match?.[3]),price:Number(range?.value),min:Number(range?.min),max:Number(range?.max),rangeIndex:[...document.querySelectorAll('.rr-market-product')].indexOf(product)};})()`);
if (!firstOrder.product || !(firstOrder.max > firstOrder.budget)) throw new Error(`Test order does not exercise a price above budget: ${JSON.stringify(firstOrder)}`);
await evaluate(`(() => {const input=document.querySelectorAll('.rr-market-product input[type=range]')[${firstOrder.rangeIndex}];input.value=input.max;input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
const priceBeforeReject = await evaluate(`document.querySelectorAll('.rr-market-product input[type=range]')[${firstOrder.rangeIndex}].value`);
await evaluate(`document.querySelector('.rr-market-order button')?.click()`);
await until(`document.querySelector('#game-status-text')?.textContent.includes('memilih pergi')`);
const rejection = await evaluate(`({status:document.querySelector('#game-status-text')?.textContent,orders:document.querySelectorAll('.rr-market-order').length,price:Number(document.querySelectorAll('.rr-market-product input[type=range]')[${firstOrder.rangeIndex}]?.value)})`);

const second = await evaluate(`(() => {const card=document.querySelector('.rr-market-order'),m=card?.innerText.match(/Mencari (\\d+) (.*?) · budget (\\d+)/),product=[...document.querySelectorAll('.rr-market-product')].find(item=>item.querySelector('h4')?.textContent.toLocaleLowerCase('id-ID')===m?.[2].toLocaleLowerCase('id-ID')),range=product?.querySelector('input[type=range]');return {product:m?.[2],budget:Number(m?.[3]),min:Number(range?.min),max:Number(range?.max),index:[...document.querySelectorAll('.rr-market-product')].indexOf(product)};})()`);
if (!second.product || second.budget < second.min) throw new Error(`Second order has no affordable legal range: ${JSON.stringify(second)}`);
await evaluate(`(() => {const input=document.querySelectorAll('.rr-market-product input[type=range]')[${second.index}];input.value=Math.min(input.max,${second.budget});input.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('.rr-market-order button')?.click();})()`);
await until(`document.querySelector('#game-status-text')?.textContent.includes('Transaksi berhasil')`);
const transaction = await evaluate(`({status:document.querySelector('#game-status-text')?.textContent,kpis:[...document.querySelectorAll('.rr-market-kpi')].map(item=>item.innerText)})`);

const report = {
  status: layout.guideCollapsed && layout.rankCollapsed && mobileLayout.scrollWidth <= mobileLayout.width && gameplayLayout.activeBoard && priceBeforeReject > firstOrder.budget && rejection.status.includes('memilih pergi') && transaction.status.includes('Transaksi berhasil') && errors.length === 0 && failures.length === 0 ? 'PASS' : 'FAIL',
  browser: await evaluate('navigator.userAgent'), tabId: target.id, reusedExistingTab: true, authenticatedBefore: before.authenticated,
  layout, mobileLayout, gameplayLayout, firstOrder, priceBeforeReject, rejection, secondOrder: second, transaction, errors, failures,
};
await fs.writeFile('artifacts/game-qa/market-maker/existing-session-browser-result.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
if (report.status !== 'PASS') process.exitCode = 1;
} finally {
  await send('Emulation.clearDeviceMetricsOverride').catch(() => {});
  await send('Network.setCacheDisabled', { cacheDisabled: false }).catch(() => {});
  ws.close();
}
