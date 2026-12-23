import fs from 'node:fs/promises';
import path from 'node:path';

const base = process.env.GAME_QA_URL || 'http://127.0.0.1:8000';
const specialOnly = process.env.GAME_QA_SPECIAL_ONLY === '1';
const response = await fetch(`http://127.0.0.1:9222/json/new?${encodeURIComponent(`${base}/dashboard`)}`, { method: 'PUT' });
const target = await response.json();

const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let commandId = 0;
const pending = new Map();
const browserErrors = [];
const networkErrors = [];
socket.addEventListener('message', (event) => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') browserErrors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
  if (message.method === 'Network.loadingFailed' && message.params.errorText !== 'net::ERR_ABORTED') networkErrors.push(message.params.errorText);
  if (message.id && pending.has(message.id)) {
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    message.error ? reject(new Error(message.error.message)) : resolve(message.result);
  }
});
function send(method, params = {}) {
  const id = ++commandId;
  socket.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}
async function evaluate(expression) {
  const response = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.text);
  return response.result?.value;
}
async function wait(ms = 800) { await new Promise((resolve) => setTimeout(resolve, ms)); }
async function navigate(url) {
  await send('Page.navigate', { url });
  const expected = new URL(url).pathname;
  for (let attempt = 0; attempt < 60; attempt++) {
    const actual = await evaluate('location.pathname');
    if (actual === expected || (expected === '/masuk' && actual === '/dashboard')) { await wait(180); return; }
    await wait(150);
  }
  throw new Error(`Navigation timeout: expected ${expected}`);
}
async function dismissChat() {
  await evaluate(`(() => [...document.querySelectorAll('button')].find(b=>b.textContent.includes('Nanti dulu'))?.click())()`);
}
async function screenshot(file) {
  const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, Buffer.from(result.data, 'base64'));
}

await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await wait(500);
if (specialOnly) {
  await navigate(`${base}/dashboard`);
}
if (await evaluate('location.pathname') === '/masuk') {
  throw new Error('QA requires an already signed-in Chrome session; automatic login is disabled.');
}
await navigate(`${base}/eksplorasi/game/sudoku`);
await dismissChat();
const currentUrl = await evaluate('location.href');
const title = await evaluate('document.title');
if (!currentUrl.includes('/eksplorasi/game/sudoku')) throw new Error(`Sudoku route did not open: ${currentUrl}`);
const difficultyCount = await evaluate('document.querySelectorAll("[data-difficulty]").length');
await screenshot('artifacts/game-qa/sudoku/menu-desktop-1366.png');

await evaluate(`document.querySelector('#game-how-to-play-btn')?.click()`);
await wait(300);
const tutorialOpen = await evaluate('document.querySelector("#game-tutorial-dialog")?.open === true');
await dismissChat();
await screenshot('artifacts/game-qa/sudoku/tutorial-desktop-1366.png');
await evaluate(`document.querySelector('[data-tutorial-close]')?.click()`);
await evaluate(`document.querySelector('#game-start-btn')?.click()`);
await wait(1200);
await dismissChat();
const board = await evaluate(`({cells:document.querySelectorAll('.sdk-cell').length, keys:document.querySelectorAll('.sdk-key').length, status:document.querySelector('#game-status-text')?.textContent})`);
await screenshot('artifacts/game-qa/sudoku/gameplay-desktop-1366.png');
if (board.cells !== 81 || board.keys < 10) throw new Error(`Sudoku board incomplete: ${JSON.stringify(board)}`);

const interaction = await evaluate(`(() => {
  const index=[...document.querySelectorAll('.sdk-cell')].findIndex(cell=>!cell.classList.contains('is-given'));
  if(index<0) return {error:'no editable cells'};
  document.querySelectorAll('.sdk-cell')[index].click();
  const notes=[...document.querySelectorAll('#game-extra-controls button')].find(b=>b.textContent.includes('Catatan:'));
  if(!notes) return {error:'notes control missing'};
  notes.click();
  document.querySelector('.sdk-key')?.click();
  const noteCount=document.querySelectorAll('.sdk-cell')[index].querySelectorAll('.sdk-notes span').length;
  const active=notes.getAttribute('aria-pressed');
  const undo=[...document.querySelectorAll('#game-extra-controls button')].find(b=>b.textContent.trim()==='Undo');
  undo?.click();
  return {noteCount,active,undo:Boolean(undo),peerCount:document.querySelectorAll('.sdk-cell.is-peer').length};
})()`);
const keypadRect = await evaluate(`(() => { const r=document.querySelector('.sdk-key')?.getBoundingClientRect(); return r?{x:r.x+r.width/2,y:r.y+r.height/2}:null; })()`);
await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: keypadRect.x, y: keypadRect.y });
await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: keypadRect.x, y: keypadRect.y, button: 'left', clickCount: 1 });
await wait(550);
await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: keypadRect.x, y: keypadRect.y, button: 'left', clickCount: 1 });
await wait(100);
await dismissChat();
const longPress = await evaluate(`({highlighted:document.querySelectorAll('.sdk-cell.is-same-digit').length,selected:document.querySelector('.sdk-cell.is-selected')?.textContent})`);
await screenshot('artifacts/game-qa/sudoku/notes-undo-desktop-1366.png');
const sudokuFinish = await evaluate(`(() => {
  const notes=[...document.querySelectorAll('#game-extra-controls button')].find(b=>b.textContent.includes('Catatan:'));
  if(notes?.getAttribute('aria-pressed')==='true') notes.click();
  const cells=[...document.querySelectorAll('.sdk-cell')];
  const fixed=cells.map(c=>c.classList.contains('is-given'));
  const values=cells.map(c=>Number(c.textContent.trim())||0);
  function candidates(index){const r=Math.floor(index/9),c=index%9,used=new Set();for(let i=0;i<9;i++){used.add(values[r*9+i]);used.add(values[i*9+c]);}const br=Math.floor(r/3)*3,bc=Math.floor(c/3)*3;for(let y=0;y<3;y++)for(let x=0;x<3;x++)used.add(values[(br+y)*9+bc+x]);return [1,2,3,4,5,6,7,8,9].filter(n=>!used.has(n));}
  function solve(){let best=-1,choices=null;for(let i=0;i<81;i++)if(values[i]===0){const next=candidates(i);if(!next.length)return false;if(!choices||next.length<choices.length){best=i;choices=next;if(next.length===1)break;}}if(best<0)return true;for(const n of choices){values[best]=n;if(solve())return true;values[best]=0;}return false;}
  if(!solve())return {solver:false};
  for(let i=0;i<81;i++)if(!fixed[i]){document.querySelectorAll('.sdk-cell')[i].click();document.querySelectorAll('.sdk-key')[values[i]-1].click();}
  return {solver:true,filled:document.querySelectorAll('.sdk-cell').length,expected:values.every((n,i)=>Number(document.querySelectorAll('.sdk-cell')[i].textContent.trim())===n)};
})()`);
await wait(1100);
await dismissChat();
const sudokuResult = await evaluate(`({visible:document.querySelector('#game-overlay')?.hidden===false,title:document.querySelector('#overlay-title')?.textContent,save:document.querySelector('#overlay-save-status')?.textContent})`);
await evaluate(`document.querySelector('#game-viewport')?.scrollIntoView({block:'center'})`);
await wait(250);
await screenshot('artifacts/game-qa/sudoku/result-desktop-1366.png');

await send('Emulation.setDeviceMetricsOverride', { width: 393, height: 852, deviceScaleFactor: 1, mobile: true });
await wait(350);
const mobile = await evaluate(`({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,board:document.querySelector('.sdk-grid')?.getBoundingClientRect().width})`);
await screenshot('artifacts/game-qa/sudoku/result-mobile-393.png');
await send('Emulation.clearDeviceMetricsOverride');

const allSlugs = [
  'block-puzzle', 'number-merge', 'sudoku', 'minesweeper', 'memory-cards', 'flow-connect',
  'unblock-puzzle', 'word-search', 'color-sort', 'snake', 'detektif-emosi', 'pattern-pulse',
  'cipher-cove', 'word-forge', 'memory-trail', 'maze-garden', 'star-route', 'light-weaver',
  'quick-catch', 'echo-rhythm', 'story-choices', 'balance-bridge', 'number-riddle',
  'tile-tactician', 'signal-sleuth', 'breath-orbit', 'treasure-map', 'logic-lock',
  'wildlife-rescue', 'market-maker',
];
const slugs = specialOnly ? ['sudoku', 'maze-garden', 'star-route', 'treasure-map'] : allSlugs;
const gameSmoke = [];
for (const slug of slugs) {
  await navigate(`${base}/eksplorasi/game/${slug}`);
  await dismissChat();
  const route = await evaluate(`({url:location.pathname,title:document.querySelector('#rr-game-root h1')?.textContent,overlay:!document.querySelector('#game-overlay')?.hidden})`);
  await evaluate(`document.querySelector('#game-viewport')?.scrollIntoView({block:'center'})`);
  await wait(150);
  await screenshot(`artifacts/game-qa/${slug}/menu-desktop-1366.png`);
  await evaluate(`document.querySelector('#game-how-to-play-btn')?.click()`);
  await wait(100);
  const tutorial = await evaluate('document.querySelector("#game-tutorial-dialog")?.open === true');
  await dismissChat();
  await screenshot(`artifacts/game-qa/${slug}/tutorial-desktop-1366.png`);
  await evaluate(`document.querySelector('[data-tutorial-close]')?.click()`);
  if (!(specialOnly && slug === 'sudoku')) {
    await evaluate(`document.querySelector('#game-start-btn')?.click()`);
    await wait(600);
    await dismissChat();
  }
  const gameplay = await evaluate(`({cells:document.querySelector('#game-board')?.children.length||0,overlayHidden:document.querySelector('#game-overlay')?.hidden===true,status:document.querySelector('#game-status-text')?.textContent})`);
  await evaluate(`document.querySelector('#game-viewport')?.scrollIntoView({block:'center'})`);
  await wait(150);
  await screenshot(`artifacts/game-qa/${slug}/gameplay-desktop-1366.png`);
  let specialResult = null;
  if (slug === 'maze-garden') {
    const mazePath = await evaluate(`(() => {const cells=[...document.querySelectorAll('.rr-maze-cell')],start=0,goal=24,key=cells.findIndex(cell=>cell.classList.contains('is-key')),links=cells.map(cell=>(cell.dataset.links||'').split(',').filter(Boolean).map(Number));function path(from,to){const queue=[from],parent=new Map([[from,null]]);for(let i=0;i<queue.length;i++){const at=queue[i];if(at===to)break;for(const next of links[at])if(!parent.has(next)){parent.set(next,at);queue.push(next);}}const out=[];for(let at=to;at!==null&&parent.has(at);at=parent.get(at))out.unshift(at);return out;}const first=path(start,key),second=path(key,goal),route=[...first.slice(1),...second.slice(1)];route.forEach(index=>cells[index]?.click());return {key,route,cells:cells.length};})()`);
    await wait(800);
    specialResult = await evaluate(`({visible:document.querySelector('#game-overlay')?.hidden===false,title:document.querySelector('#overlay-title')?.textContent,save:document.querySelector('#overlay-save-status')?.textContent})`);
    specialResult.routeLength = mazePath.route.length;
    specialResult.keyCell = mazePath.key;
    await screenshot('artifacts/game-qa/maze-garden/result-desktop-1366.png');
    await send('Emulation.setDeviceMetricsOverride', { width: 320, height: 780, deviceScaleFactor: 1, mobile: true });
    await wait(250);
    specialResult.mobile = await evaluate(`({width:innerWidth,scrollWidth:document.documentElement.scrollWidth})`);
    await screenshot('artifacts/game-qa/maze-garden/result-mobile-320.png');
    await send('Emulation.clearDeviceMetricsOverride');
  }
  if (slug === 'star-route') {
    const routeSteps = [1, 2, 3, 8, 13, 12, 17, 22, 23, 24];
    for (const index of routeSteps) {
      await evaluate(`document.querySelectorAll('.rr-star-cell')[${index}]?.click()`);
      await wait(60);
    }
    await wait(800);
    specialResult = await evaluate(`({visible:document.querySelector('#game-overlay')?.hidden===false,title:document.querySelector('#overlay-title')?.textContent,save:document.querySelector('#overlay-save-status')?.textContent})`);
    await screenshot('artifacts/game-qa/star-route/result-desktop-1366.png');
  }
  if (slug === 'treasure-map') {
    await evaluate(`(() => { const level=Number(document.querySelector('#rr-game-root')?.dataset.initialLevel||1); const chest=(level*7+18)%25; const places=[(chest+6)%25,(chest+13)%25,chest]; places.forEach(i=>document.querySelectorAll('.rr-treasure-cell')[i]?.click()); return places; })()`);
    await wait(800);
    specialResult = await evaluate(`({visible:document.querySelector('#game-overlay')?.hidden===false,title:document.querySelector('#overlay-title')?.textContent,save:document.querySelector('#overlay-save-status')?.textContent,clues:document.querySelector('.rr-treasure-status')?.textContent})`);
    await screenshot('artifacts/game-qa/treasure-map/result-desktop-1366.png');
    await send('Emulation.setDeviceMetricsOverride', { width: 320, height: 780, deviceScaleFactor: 1, mobile: true });
    await wait(250);
    specialResult.mobile = await evaluate(`({width:innerWidth,scrollWidth:document.documentElement.scrollWidth})`);
    await screenshot('artifacts/game-qa/treasure-map/result-mobile-320.png');
    await send('Emulation.clearDeviceMetricsOverride');
  }
  gameSmoke.push({ slug, routeOk: route.url === `/eksplorasi/game/${slug}`, title: route.title, tutorial, gameplayStarted: specialOnly && slug === 'sudoku' ? sudokuFinish.solver : gameplay.cells > 0 && gameplay.overlayHidden, gameplay, specialResult });
}

const checks = {
  tutorial: tutorialOpen,
  fullBoard: board.cells === 81 && board.keys === 10,
  fiveDifficulties: difficultyCount === 5,
  notes: interaction.noteCount === 9 && interaction.active === 'true',
  undo: interaction.undo,
  longPressHighlight: longPress.highlighted > 0,
  sudokuSolveAndResult: sudokuFinish.solver && sudokuFinish.expected && sudokuResult.visible && sudokuResult.title.includes('Selesai'),
  noMobileOverflow: mobile.scrollWidth <= mobile.width,
  noConsoleExceptions: browserErrors.length === 0,
  noFailedRequests: networkErrors.length === 0,
  allThirtyPagesOpened: gameSmoke.length === 30 && gameSmoke.every((game) => game.routeOk),
  allThirtyTutorialsOpened: gameSmoke.every((game) => game.tutorial),
  allThirtyGameBoardsStarted: gameSmoke.every((game) => game.gameplayStarted),
  starRouteAlternativeSolves: gameSmoke.find((game) => game.slug === 'star-route')?.specialResult?.title?.includes('Selesai') === true,
  starRouteResultSaves: /tersimpan|rekor/i.test(gameSmoke.find((game) => game.slug === 'star-route')?.specialResult?.save || ''),
  treasureMapObjectiveCompletes: gameSmoke.find((game) => game.slug === 'treasure-map')?.specialResult?.title?.includes('Selesai') === true,
  treasureMapResultSaves: /tersimpan|rekor/i.test(gameSmoke.find((game) => game.slug === 'treasure-map')?.specialResult?.save || ''),
  treasureMapMobileNoOverflow: (gameSmoke.find((game) => game.slug === 'treasure-map')?.specialResult?.mobile?.scrollWidth || 999) <= (gameSmoke.find((game) => game.slug === 'treasure-map')?.specialResult?.mobile?.width || 0),
  mazeGardenGeneratedRouteSolves: gameSmoke.find((game) => game.slug === 'maze-garden')?.specialResult?.title?.includes('Selesai') === true,
  mazeGardenResultSaves: /tersimpan|rekor/i.test(gameSmoke.find((game) => game.slug === 'maze-garden')?.specialResult?.save || ''),
  mazeGardenMobileNoOverflow: (gameSmoke.find((game) => game.slug === 'maze-garden')?.specialResult?.mobile?.scrollWidth || 999) <= (gameSmoke.find((game) => game.slug === 'maze-garden')?.specialResult?.mobile?.width || 0),
};
if (specialOnly) {
  delete checks.allThirtyPagesOpened;
  delete checks.allThirtyTutorialsOpened;
  delete checks.allThirtyGameBoardsStarted;
}
const status = Object.values(checks).every(Boolean) ? 'PASS' : 'FAIL';
console.log(JSON.stringify({ status, checks, chrome: await evaluate('navigator.userAgent'), currentUrl, title, tutorialOpen, board, difficultyCount, interaction, longPress, sudokuFinish, sudokuResult, mobile, gameSmoke, browserErrors, networkErrors }, null, 2));
await fs.mkdir('artifacts/game-qa', { recursive: true });
await fs.writeFile(`artifacts/game-qa/browser-results${specialOnly ? '-special' : ''}.json`, JSON.stringify({ status, checks, currentUrl, title, tutorialOpen, board, difficultyCount, interaction, longPress, sudokuFinish, sudokuResult, mobile, gameSmoke, browserErrors, networkErrors }, null, 2));
socket.close();
if (status !== 'PASS') process.exitCode = 1;
