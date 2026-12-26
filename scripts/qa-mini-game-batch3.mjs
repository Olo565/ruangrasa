import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';

const base = process.env.GAME_QA_BASE || 'http://127.0.0.1:8766';
const email = process.env.GAME_QA_EMAIL;
const password = process.env.GAME_QA_PASSWORD;
if (!email || !password) throw new Error("Synthetic QA credentials are required through the environment.");
const chrome = 'http://127.0.0.1:9235';
const outDir = path.resolve('artifacts/mini-game-60level-qa');
await fs.mkdir(outDir, { recursive: true });
const browserInfo = await (await fetch(`${chrome}/json/version`)).json();
const socket = new WebSocket(browserInfo.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
let sequence = 0;
const pending = new Map(), browserErrors = [], failedRequests = [], httpFailures = [];
let sessionId = null;
socket.addEventListener('message', event => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown' && (!message.sessionId || message.sessionId === sessionId)) browserErrors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
  if (message.method === 'Runtime.consoleAPICalled' && (!message.sessionId || message.sessionId === sessionId) && message.params.type === 'error') browserErrors.push(message.params.args.map(arg => arg.value || arg.description || '').join(' '));
  if (message.method === 'Network.loadingFailed' && (!message.sessionId || message.sessionId === sessionId) && !message.params.canceled) failedRequests.push(message.params.errorText);
  if (message.method === 'Network.responseReceived' && message.params.response.status >= 400) httpFailures.push({ status: message.params.response.status, url: message.params.response.url });
  if (message.id && pending.has(message.id)) {
    const waiter = pending.get(message.id); pending.delete(message.id);
    message.error ? waiter.reject(new Error(message.error.message)) : waiter.resolve(message.result);
  }
});
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++sequence; pending.set(id, { resolve, reject });
  socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
  setTimeout(() => { if (pending.has(id)) { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); } }, 10000);
});
const target = await send('Target.createTarget', { url: 'about:blank' });
sessionId = (await send('Target.attachToTarget', { targetId: target.targetId, flatten: true })).sessionId;
const evaluate = async expression => {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result?.value;
};
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const gameSource = await fs.readFile(path.resolve('public/js/minigames.js'), 'utf8');
const extractBuilder = name => {
  const start = gameSource.indexOf(`function ${name}(`);
  if (start < 0) throw new Error(`Missing deterministic builder ${name}`);
  const bodyStart = gameSource.indexOf('{', start);
  let depth = 0, quote = null, escaped = false;
  for (let index = bodyStart; index < gameSource.length; index++) {
    const char = gameSource[index];
    if (quote) { if (escaped) escaped = false; else if (char === '\\') escaped = true; else if (char === quote) quote = null; continue; }
    if (char === "'" || char === '"' || char === '`') { quote = char; continue; }
    if (char === '{') depth++;
    else if (char === '}' && --depth === 0) return vm.runInNewContext(`(${gameSource.slice(start, index + 1)})`);
  }
  throw new Error(`Unterminated deterministic builder ${name}`);
};
const build = {
  sudoku: extractBuilder('buildSudokuLevel'), minesweeper: extractBuilder('buildMinesweeperLevel'),
  'flow-connect': extractBuilder('buildFlowConnectLevel'), 'maze-garden': extractBuilder('buildMazeGardenLevel'),
  'color-sort': extractBuilder('buildColorSortLevel'),
};
const until = async (expression, timeout = 8000) => {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const value = await evaluate(expression);
    if (value) return value;
    await wait(100);
  }
  throw new Error(`Timed out waiting for ${expression}`);
};
const navigate = async url => {
  await send('Page.navigate', { url });
  await until(`location.href.startsWith(${JSON.stringify(url)}) && document.body`, 12000);
  await wait(180);
};
const screenshot = async name => {
  const data = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const file = path.join(outDir, name);
  await fs.writeFile(file, Buffer.from(data.data, 'base64'));
  return file;
};
await send('Page.enable'); await send('Runtime.enable'); await send('Console.enable'); await send('Network.enable');
await send('Network.clearBrowserCookies');
await send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
await navigate(`${base}/masuk`);
await until('document.querySelector("form") && document.querySelector("input[type=email]") && document.querySelector("input[type=password]")');
await evaluate(`(()=>{const f=document.querySelector("form");f.querySelector("input[type=email]").value=${JSON.stringify(email)};f.querySelector("input[type=password]").value=${JSON.stringify(password)};f.requestSubmit();return true})()`);
await until('location.pathname === "/dashboard"',12000);


const scenarios = [
  { slug: 'sudoku', worlds: ['Kebun Angka', 'Perpustakaan Diagonal', 'Observatorium Ganda'], board: '.sdk-grid' },
  { slug: 'minesweeper', worlds: ['Lembah Survei', 'Tambang Kristal', 'Kawah Senja'], board: '.ms-grid' },
  { slug: 'flow-connect', worlds: ['Kebun Aliran', 'Akuaduk Batu', 'Delta Aurora'], board: '.fc-wrap' },
  { slug: 'maze-garden', worlds: ['Taman Embun', 'Kebun Bertingkat', 'Rimba Lentera'], board: '.rr-maze-grid' },
  { slug: 'color-sort', worlds: ['Rumah Kaca', 'Paviliun Prisma', 'Menara Aurora'], board: '.cs-rack' },
].filter(game => !process.env.GAME_QA_SLUGS || process.env.GAME_QA_SLUGS.split(',').includes(game.slug));
const report = { browser: await evaluate('navigator.userAgent'), account: 'synthetic', games: [], browserErrors, failedRequests, httpFailures };
for (const game of scenarios) {
  await navigate(`${base}/eksplorasi/game/${game.slug}`);
  await until('typeof window.RRMiniGameBoot === "function" && !!window.RRGameAudio',10000);
  const root = await evaluate(`({slug:document.querySelector('#rr-game-root')?.dataset.gameSlug,max:Number(document.querySelector('#rr-game-root')?.dataset.maxLevel),worlds:JSON.parse(document.querySelector('#rr-game-root')?.dataset.levelWorlds||'[]'),difficulty:[...document.querySelectorAll('[data-difficulty]')].map(b=>b.dataset.difficulty)})`);
  const item = { slug: game.slug, root, tests: [], screenshots: [] };
  await evaluate('document.querySelector("#game-how-to-play-btn")?.click()');
  item.tutorial = await evaluate('document.querySelector("#game-tutorial-dialog")?.open === true');
  item.screenshots.push(await screenshot(`${game.slug}-tutorial-desktop-1366.png`));
  await evaluate('document.querySelector("[data-tutorial-close]")?.click()');
  await evaluate('document.querySelector("#game-levels-btn")?.click()');
  const map = await evaluate('({open:!document.querySelector("#game-level-map")?.hidden,count:document.querySelectorAll("#game-level-grid .rr-level-tile").length,worlds:[...document.querySelectorAll("#game-level-grid .rr-level-world-label strong")].map(x=>x.textContent.trim())})');
  item.levelMap = map;
  item.screenshots.push(await screenshot(`${game.slug}-map-desktop-1366.png`));
  await send('Emulation.setDeviceMetricsOverride', { width: 393, height: 852, deviceScaleFactor: 1, mobile: true, screenWidth: 393, screenHeight: 852 });
  item.mobileMap = await evaluate('({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,height:innerHeight})');
  item.screenshots.push(await screenshot(`${game.slug}-map-mobile-393.png`));
  await send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
  await evaluate('document.querySelector("#game-level-map-close")?.click()');
  await evaluate('document.querySelector("#game-start-btn")?.click()');
  await until(`document.querySelector('${game.board}') && !document.querySelector('#game-overlay').hidden`, 10000).catch(async () => until(`document.querySelector('${game.board}') && document.querySelector('#game-overlay').hidden`, 10000));
  await wait(350);
  item.initialBoard = await evaluate(`({exists:!!document.querySelector('${game.board}'),hud:document.querySelector('#hud-level')?.textContent.trim(),text:document.querySelector('${game.board}')?.innerText.slice(0,180)})`);
  item.screenshots.push(await screenshot(`${game.slug}-gameplay-desktop-1366.png`));
  await evaluate('document.querySelector("#game-pause-btn")?.click(); true');
  await wait(150);
  item.pauseTitle = await evaluate('document.querySelector("#overlay-title")?.textContent.trim()');
  await evaluate('document.querySelector("#game-pause-btn")?.click()');
  await wait(120);
  item.resumed = await evaluate('document.querySelector("#game-overlay")?.hidden === true');
  await evaluate('document.querySelector("#game-audio-toggle")?.click(); document.querySelector("#game-mute-btn")?.click()');
  item.audioControls = await evaluate('({toggle:!!document.querySelector("#game-audio-toggle"),mute:!!document.querySelector("#game-mute-btn"),manager:!!window.RRGameAudio})');
  await evaluate('document.querySelector("#game-start-btn")?.click()');
  await wait(300);
  for (const difficulty of root.difficulty) {
    await evaluate(`document.querySelector('[data-difficulty="${difficulty}"]')?.click()`);
    await wait(250);
    item.tests.push({ type: 'difficulty', difficulty, selected: await evaluate(`document.querySelector('[data-difficulty="${difficulty}"]')?.classList.contains('is-active')`), board: await evaluate(`!!document.querySelector('${game.board}')`) });
  }
  for (const level of [1, 20, 21, 40, 41, 60]) {
    await evaluate('document.querySelector("#game-levels-btn")?.click()');
    const selected = await evaluate(`(()=>{const b=[...document.querySelectorAll('#game-level-grid .rr-level-tile')].find(x=>x.querySelector(':scope > span')?.textContent.trim()==='${level}');if(!b)return false;b.click();return true})()`);
    if (!selected) { item.tests.push({ type: 'level', level, selected: false }); continue; }
    try {
      await until(`document.querySelector('${game.board}') && document.querySelector('#hud-level')?.textContent.trim().startsWith('${level}/')`, 8000);
    } catch (error) {
      item.tests.push({ type: 'level', level, startFailed: true, diagnostic: await evaluate(`({hud:document.querySelector('#hud-level')?.textContent.trim(),status:document.querySelector('#game-status')?.textContent.trim(),overlay:document.querySelector('#overlay-title')?.textContent.trim(),max:document.querySelector('#rr-game-root')?.dataset.maxLevel,unlocked:document.querySelector('#rr-game-root')?.dataset.highestUnlocked,board:!!document.querySelector('${game.board}')})`) });
      continue;
    }
    const levelState = await evaluate(`({hud:document.querySelector("#hud-level")?.textContent.trim(),world:document.querySelector("#game-board .rr-play-world strong")?.textContent.trim()||"",boss:!!document.querySelector("#game-board .rr-play-world.is-boss, #game-board .rr-story-card.is-boss"),board:!!document.querySelector("${game.board}"),spectrum:!!document.querySelector(".rr-color-spectrum")})`);
    item.tests.push({ type: 'level', level, ...levelState });
    if ([20, 40, 60].includes(level)) item.screenshots.push(await screenshot(`${game.slug}-boss-${level}-desktop-1366.png`));
    if (level === 60) {
      await send('Emulation.setDeviceMetricsOverride', { width: 393, height: 852, deviceScaleFactor: 1, mobile: true, screenWidth: 393, screenHeight: 852 });
      await evaluate('document.querySelector("#game-viewport")?.scrollIntoView({block:"center"})'); await wait(250);
      item.mobileBoss = await evaluate(`({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,board:document.querySelector('${game.board}')?.getBoundingClientRect().width})`);
      if (game.slug === 'color-sort') {
        const point = await evaluate('(()=>{const r=document.querySelector(".cs-tube:not(:empty)").getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()');
        await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: point.x, y: point.y, id: 1 }] });
        await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        item.touchInput = await evaluate('!!document.querySelector(".cs-tube.is-selected")');
      }
      item.screenshots.push(await screenshot(`${game.slug}-boss-60-mobile-393.png`));
      if (game.slug === 'maze-garden') {
        await send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
        const keyDifficulty = await evaluate('document.querySelector("[data-difficulty].is-active")?.dataset.difficulty || "mudah"');
        const keyLevel = build[game.slug](60, keyDifficulty);
        const next = keyLevel.solution[1], current = 0, size = keyLevel.size;
        const key = next === current + 1 ? 'ArrowRight' : next === current - 1 ? 'ArrowLeft' : next === current + size ? 'ArrowDown' : 'ArrowUp';
        await evaluate('document.querySelector(".rr-maze-cell.is-player")?.focus()');
        await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code: key, windowsVirtualKeyCode: key === 'ArrowRight' ? 39 : key === 'ArrowLeft' ? 37 : key === 'ArrowDown' ? 40 : 38 });
        await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code: key, windowsVirtualKeyCode: key === 'ArrowRight' ? 39 : key === 'ArrowLeft' ? 37 : key === 'ArrowDown' ? 40 : 38 });
        item.keyboardInput = await evaluate(`document.querySelector('.rr-maze-cell.is-player')?.dataset.cellIndex === '${next}'`);
      }
      item.viewports = [];
      for (const [width, height] of [[320,640],[360,640],[393,852],[430,932],[768,1024],[1024,768],[1366,768],[1920,1080]]) {
        await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width <= 430 });
        item.viewports.push(await evaluate('({width:innerWidth,scrollWidth:document.documentElement.scrollWidth})'));
      }
      await send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
    }
  }
  item.checkpointPassed = item.tests.filter(t => t.type === 'level').length === 6 && item.tests.filter(t => t.type === 'level').every(t => t.board && t.hud === `${t.level}/60`);
  item.difficultyPassed = item.tests.filter(t => t.type === 'difficulty').length === 4 && item.tests.filter(t => t.type === 'difficulty').every(t => t.selected && t.board);
  await evaluate('document.querySelector("#game-levels-btn")?.click()');
  await evaluate(`(()=>{const b=[...document.querySelectorAll('#game-level-grid .rr-level-tile')].find(x=>x.querySelector(':scope > span')?.textContent.trim()==='1');b?.click();return !!b})()`);
  await until(`document.querySelector('${game.board}') && document.querySelector('#hud-level')?.textContent.trim().startsWith('1/')`, 8000);
  await evaluate('document.querySelector(\'[data-difficulty="mudah"]\')?.click()');
  const mineSafeCell = [4, 4];
  const challenge = game.slug === 'minesweeper'
    ? build[game.slug](1, 'mudah', mineSafeCell)
    : build[game.slug](1, 'mudah');
  if (game.slug === 'sudoku') {
    await evaluate(`(()=>{const solution=${JSON.stringify(challenge.solution)},puzzle=${JSON.stringify(challenge.puzzle)},cells=[...document.querySelectorAll('.sdk-cell')],keys=[...document.querySelectorAll('.sdk-key')];for(let i=0;i<81;i++){const r=Math.floor(i/9),c=i%9;if(!puzzle[r][c]){cells[i].click();keys.find(k=>k.textContent.trim()===String(solution[r][c])).click();}}return true})()`);
  } else if (game.slug === 'minesweeper') {
    const safeIndex = mineSafeCell[0] * challenge.size + mineSafeCell[1];
    await evaluate(`(()=>{const mines=${JSON.stringify(challenge.mines)},size=${challenge.size},cells=()=>[...document.querySelectorAll('.ms-cell')],mode=[...document.querySelectorAll('#game-extra-controls button')].find(b=>b.textContent.includes('Mode: Buka'));cells()[${safeIndex}].click();mode?.click();for(let i=0;i<size*size;i++){if(mines[Math.floor(i/size)][i%size])cells()[i]?.click()}mode?.click();for(let i=0;i<size*size;i++){if(!mines[Math.floor(i/size)][i%size])cells()[i]?.click()}return true})()`);
  } else if (game.slug === 'flow-connect') {
    for (const route of challenge.solutionPaths) {
      await evaluate(`(()=>{const grid=document.querySelector('.fc-grid'),rect=grid.getBoundingClientRect(),n=${challenge.size},route=${JSON.stringify(route)};const point=i=>({x:rect.left+(i%n+.5)*rect.width/n,y:rect.top+(Math.floor(i/n)+.5)*rect.height/n});const fire=(target,type,i,buttons)=>{const p=point(i);target.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:9,pointerType:'mouse',isPrimary:true,button:0,buttons,clientX:p.x,clientY:p.y}));};fire(grid,'pointerdown',route[0],1);for(const i of route.slice(1))fire(grid,'pointermove',i,1);fire(window,'pointerup',route.at(-1),0);return document.querySelectorAll('.fc-svg polyline').length})()`);
    }
  } else if (game.slug === 'maze-garden') {
    await evaluate(`(()=>{const cells=[...document.querySelectorAll('.rr-maze-cell')],path=${JSON.stringify(challenge.solution)};for(const index of path)cells[index]?.click();return true})()`);
  } else if (game.slug === 'color-sort') {
    await evaluate(`(()=>{const moves=${JSON.stringify(challenge.solution)};for(const [from,to] of moves){const tubes=[...document.querySelectorAll('.cs-tube')];tubes[from]?.click();[...document.querySelectorAll('.cs-tube')][to]?.click()}return true})()`);
  }
  await until('document.querySelector("#overlay-title")?.textContent.includes("Hebat!")', 12000).catch(() => false);
  await until('document.querySelector("#overlay-save-status")?.textContent && !document.querySelector("#overlay-save-status").textContent.includes("Menyimpan skor")', 6000).catch(() => false);
  item.winResult = await evaluate('({title:document.querySelector("#overlay-title")?.textContent.trim(),save:document.querySelector("#overlay-save-status")?.textContent.trim(),shown:!document.querySelector("#game-overlay")?.hidden})');
  item.winPassed = item.winResult.title?.includes('Hebat!') && item.winResult.shown;
  item.screenshots.push(await screenshot(`${game.slug}-result-win-desktop-1366.png`));
  item.lossApplicable = game.slug !== 'maze-garden';
  if (item.lossApplicable) {
    await navigate(`${base}/eksplorasi/game/${game.slug}`);
    await until(`document.querySelector('${game.board}') || document.querySelector('#rr-game-root')`, 10000);
    await evaluate('document.querySelector("#game-levels-btn")?.click()');
    await evaluate(`(()=>{const b=[...document.querySelectorAll('#game-level-grid .rr-level-tile')].find(x=>x.querySelector(':scope > span')?.textContent.trim()==='1');b?.click();return !!b})()`);
    await until(`document.querySelector('${game.board}') && document.querySelector('#hud-level')?.textContent.trim().startsWith('1/')`, 8000);
    await evaluate('document.querySelector(\'[data-difficulty="mudah"]\')?.click()');
    if (game.slug === 'sudoku') {
      await evaluate(`(()=>{const solution=${JSON.stringify(challenge.solution)},puzzle=${JSON.stringify(challenge.puzzle)},cells=[...document.querySelectorAll('.sdk-cell')],keys=[...document.querySelectorAll('.sdk-key')];let left=${challenge.mistakeLimit};for(let i=0;i<81&&left;i++){const r=Math.floor(i/9),c=i%9;if(!puzzle[r][c]){cells[i].click();keys.find(k=>k.textContent.trim()===String(solution[r][c]%9+1)).click();left--;}}return left})()`);
    } else if (game.slug === 'minesweeper') {
      const safeIndex = mineSafeCell[0] * challenge.size + mineSafeCell[1];
      await evaluate(`(()=>{const mines=${JSON.stringify(challenge.mines)},size=${challenge.size},cells=()=>[...document.querySelectorAll('.ms-cell')];cells()[${safeIndex}].click();for(let i=0;i<size*size;i++){if(mines[Math.floor(i/size)][i%size])cells()[i]?.click()}return true})()`);
    } else if (game.slug === 'flow-connect') {
      const blockerPath = challenge.solutionPaths[1];
      await evaluate(`(()=>{const grid=document.querySelector('.fc-grid'),rect=grid.getBoundingClientRect(),n=${challenge.size},path=${JSON.stringify(blockerPath)},point=i=>({x:rect.left+(i%n+.5)*rect.width/n,y:rect.top+(Math.floor(i/n)+.5)*rect.height/n}),fire=(el,type,i,buttons)=>{const p=point(i);el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:8,pointerType:'mouse',button:0,buttons,clientX:p.x,clientY:p.y}))};fire(grid,'pointerdown',path[0],1);for(const i of path.slice(1))fire(grid,'pointermove',i,1);fire(window,'pointerup',path.at(-1),0);return true})()`);
      const firstPath = challenge.solutionPaths[0], otherCells = new Set(challenge.solutionPaths.slice(1).flat());
      let collisionAt = -1, collisionCell = -1;
      for (let i = 0; i < firstPath.length && collisionAt < 0; i++) {
        const cell = firstPath[i], row = Math.floor(cell / challenge.size), col = cell % challenge.size;
        for (const next of [col ? cell - 1 : -1, col < challenge.size - 1 ? cell + 1 : -1, row ? cell - challenge.size : -1, row < challenge.size - 1 ? cell + challenge.size : -1]) if (otherCells.has(next)) { collisionAt = i; collisionCell = next; break; }
      }
      const collisionPrelude = firstPath.slice(0, collisionAt + 1);
      item.lossActions = [];
      for (let attempt = 0; attempt < 5; attempt++) item.lossActions.push(await evaluate(`(()=>{const grid=document.querySelector('.fc-grid'),rect=grid.getBoundingClientRect(),n=${challenge.size},lead=${JSON.stringify(collisionPrelude)},target=${collisionCell},point=i=>({x:rect.left+(i%n+.5)*rect.width/n,y:rect.top+(Math.floor(i/n)+.5)*rect.height/n}),fire=(el,type,i,buttons)=>{const p=point(i);el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:10+${attempt},pointerType:'mouse',isPrimary:true,button:0,buttons,clientX:p.x,clientY:p.y}))};fire(grid,'pointerdown',lead[0],1);for(const i of lead.slice(1))fire(grid,'pointermove',i,1);fire(grid,'pointermove',target,1);fire(window,'pointerup',target,0);return {life:document.querySelector('#hud-lives')?.textContent.trim(),lines:document.querySelectorAll('.fc-svg polyline').length}})()`));
    } else if (game.slug === 'color-sort') {
      await evaluate(`(()=>{for(let attempt=0;attempt<5;attempt++){const tubes=[...document.querySelectorAll('.cs-tube')];let pair=null;for(let a=0;a<tubes.length&&!pair;a++)for(let b=0;b<tubes.length&&!pair;b++){const ca=tubes[a].lastElementChild?.style.backgroundColor,cb=tubes[b].lastElementChild?.style.backgroundColor;if(a!==b&&ca&&cb&&ca!==cb)pair=[a,b]}if(pair){[...document.querySelectorAll('.cs-tube')][pair[0]].click();[...document.querySelectorAll('.cs-tube')][pair[1]].click()}}return true})()`);
    }
    await until('document.querySelector("#overlay-title")?.textContent.includes("Permainan Berakhir")', 10000).catch(() => false);
    await until('(/tersimpan|disimpan|belum berhasil|sesi.*tidak tersedia|Too Many Attempts/i).test(document.querySelector("#overlay-save-status")?.textContent||"")', 6000).catch(() => false);
    item.lossResult = await evaluate('({title:document.querySelector("#overlay-title")?.textContent.trim(),save:document.querySelector("#overlay-save-status")?.textContent.trim(),shown:!document.querySelector("#game-overlay")?.hidden})');
    item.lossPassed = item.lossResult.title?.includes('Permainan Berakhir') && item.lossResult.shown;
    item.screenshots.push(await screenshot(`${game.slug}-result-loss-desktop-1366.png`));
  } else item.lossPassed = null;
  if (game.slug === 'color-sort') {
    await navigate(`${base}/eksplorasi/game/${game.slug}`);
    await until(`document.querySelector('${game.board}') || document.querySelector('#rr-game-root')`, 10000);
    await evaluate('document.querySelector("#game-levels-btn")?.click()');
    await evaluate(`(()=>{const b=[...document.querySelectorAll('#game-level-grid .rr-level-tile')].find(x=>x.querySelector(':scope > span')?.textContent.trim()==='60');b?.click();return !!b})()`);
    const summitReady = await until('document.querySelector(".cs-rack") && document.querySelector("#hud-level")?.textContent.trim().startsWith("60/")', 8000).catch(() => false);
    if (!summitReady) {
      item.boss60Play = await evaluate('({title:document.querySelector("#overlay-title")?.textContent.trim(),status:document.querySelector("#game-status")?.textContent.trim(),hud:document.querySelector("#hud-level")?.textContent.trim(),unlocked:document.querySelector("#rr-game-root")?.dataset.highestUnlocked,world:document.querySelector("#game-board .rr-play-world")?.textContent,errors:window.__miniGameErrors||[]})');
      item.boss60Passed = false;
    } else {
    await evaluate('document.querySelector(\'[data-difficulty="mudah"]\')?.click()');
    const summit = build['color-sort'](60, 'mudah');
    await evaluate(`(()=>{for(const [from,to] of ${JSON.stringify(summit.solution)}){const tubes=[...document.querySelectorAll('.cs-tube')];tubes[from]?.click();[...document.querySelectorAll('.cs-tube')][to]?.click()}return true})()`);
    await until('document.querySelector("#overlay-title")?.textContent.includes("Hebat!")', 12000).catch(() => false);
    await until('(/tersimpan|disimpan|belum berhasil|sesi.*tidak tersedia|Too Many Attempts/i).test(document.querySelector("#overlay-save-status")?.textContent||"")', 6000).catch(() => false);
    item.boss60Play = await evaluate('({title:document.querySelector("#overlay-title")?.textContent.trim(),order:document.querySelector("#game-board .rr-play-world")?.textContent.includes("urutan"),save:document.querySelector("#overlay-save-status")?.textContent.trim()})');
    item.boss60Passed = item.boss60Play.title?.includes('Hebat!') && item.boss60Play.order;
    item.screenshots.push(await screenshot('color-sort-world3-boss60-win-desktop-1366.png'));
    }
  } else item.boss60Passed = null;
  item.passed = root.slug === game.slug && root.max === 60 && root.worlds.join('|') === game.worlds.join('|') && map.open && map.count === 60 && map.worlds.join('|') === game.worlds.join('|') && item.tutorial && item.initialBoard.exists && item.resumed && item.checkpointPassed && item.difficultyPassed && item.winPassed && (!item.lossApplicable || item.lossPassed) && (game.slug !== 'maze-garden' || item.keyboardInput) && (game.slug !== 'color-sort' || (item.touchInput && item.boss60Passed)) && item.mobileMap.scrollWidth <= item.mobileMap.width && item.mobileBoss.scrollWidth <= item.mobileBoss.width;
  report.games.push(item);
  await fs.writeFile(path.join(outDir, `${game.slug}-browser-result.json`), JSON.stringify(item, null, 2));
}
await fs.writeFile(path.join(outDir, 'browser-result.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ browser: report.browser, games: report.games.map(g => ({ slug: g.slug, passed: g.passed, map: g.levelMap, tutorial: g.tutorial, checkpointPassed: g.checkpointPassed, difficultyPassed: g.difficultyPassed, winResult: g.winResult, lossResult: g.lossResult || null, lossApplicable: g.lossApplicable, boss60Play: g.boss60Play || null, keyboardInput: g.keyboardInput, touchInput: g.touchInput, mobileMap: g.mobileMap, mobileBoss: g.mobileBoss, pauseTitle: g.pauseTitle, resumed: g.resumed, screenshots: g.screenshots })), browserErrors, failedRequests, httpFailures }, null, 2));
await send('Target.closeTarget', { targetId: target.targetId }).catch(() => {});
socket.close();
if (report.games.some(g => !g.passed) || browserErrors.length || failedRequests.length || httpFailures.length) process.exitCode = 1;









