import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';

const base = process.env.GAME_QA_BASE || 'http://127.0.0.1:8766';
const email = process.env.GAME_QA_EMAIL;
const password = process.env.GAME_QA_PASSWORD;
if (!email || !password) throw new Error('Synthetic QA credentials must be provided through environment variables.');
const chrome = 'http://127.0.0.1:9235';
const outDir = path.resolve('artifacts/mini-game-60level-qa');
await fs.mkdir(outDir, { recursive: true });
const source = await fs.readFile('public/js/minigames.js', 'utf8');
const extract = name => {
  const start = source.indexOf(`function ${name}(`), body = source.indexOf('{', start);
  let depth = 0, quote = null, escape = false;
  for (let i = body; i < source.length; i++) {
    const c = source[i];
    if (quote) { if (escape) escape = false; else if (c === '\\') escape = true; else if (c === quote) quote = null; continue; }
    if (c === "'" || c === '"' || c === '`') { quote = c; continue; }
    if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return vm.runInNewContext(`(${source.slice(start, i + 1)})`);
  }
  throw new Error(`Missing builder ${name}`);
};
const build = extract('buildRuangRasaCampaignLevel');
const browserInfo = await (await fetch(`${chrome}/json/version`)).json();
const socket = new WebSocket(browserInfo.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
let id = 0, sessionId = null;
const pending = new Map(), exceptions = [], failedRequests = [];
socket.addEventListener('message', event => {
  const m = JSON.parse(event.data);
  if ((!m.sessionId || m.sessionId === sessionId) && m.method === 'Runtime.exceptionThrown') exceptions.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if ((!m.sessionId || m.sessionId === sessionId) && m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') exceptions.push(m.params.args.map(a => a.value || a.description || '').join(' '));
  if ((!m.sessionId || m.sessionId === sessionId) && m.method === 'Network.loadingFailed' && !m.params.canceled) failedRequests.push(m.params.errorText);
  if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) failedRequests.push({ status: m.params.response.status, url: m.params.response.url });
  if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result); }
});
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const n = ++id; pending.set(n, { resolve, reject }); socket.send(JSON.stringify({ id: n, method, params, ...(sessionId ? { sessionId } : {}) }));
  setTimeout(() => { if (pending.has(n)) { pending.delete(n); reject(new Error(`CDP timeout: ${method}`)); } }, 10000);
});
const target = await send('Target.createTarget', { url: 'about:blank' });
sessionId = (await send('Target.attachToTarget', { targetId: target.targetId, flatten: true })).sessionId;
const evaluate = async expression => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result?.value; };
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const until = async (expr, timeout = 9000) => { const start = Date.now(); while (Date.now() - start < timeout) { const value = await evaluate(expr); if (value) return value; await wait(100); } throw new Error(`Timed out: ${expr}`); };
const navigate = async url => { await send('Page.navigate', { url }); await until(`location.href.startsWith(${JSON.stringify(url)}) && document.body`, 12000); await wait(200); };
const shot = async name => { const data = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }); const file = path.join(outDir, name); await fs.writeFile(file, Buffer.from(data.data, 'base64')); return file; };
await send('Page.enable'); await send('Runtime.enable'); await send('Console.enable'); await send('Network.enable'); await send('Network.clearBrowserCookies');
await send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
await navigate(`${base}/masuk`);
await until('document.querySelector("input[type=email]") && document.querySelector("input[type=password]")');
await evaluate(`(()=>{const f=document.querySelector('form');f.querySelector('input[type=email]').value=${JSON.stringify(email)};f.querySelector('input[type=password]').value=${JSON.stringify(password)};f.requestSubmit();return true})()`);
await until('location.pathname === "/dashboard"', 12000);

const games = [
  { slug: 'tile-tactician', board: '.rr-tile-board' },
  { slug: 'signal-sleuth', board: '.rr-signal-case' },
  { slug: 'logic-lock', board: '.rr-lock-vault' },
  { slug: 'treasure-map', board: '.rr-treasure-map' },
  { slug: 'wildlife-rescue', board: '.rr-rescue-scene' },
].filter(game=>!process.env.GAME_QA_SLUG||process.env.GAME_QA_SLUG===game.slug);
const report = { browser: await evaluate('navigator.userAgent'), account: 'synthetic', games: [], exceptions, failedRequests };
for (const game of games) {
  const exceptionStart=exceptions.length,failedStart=failedRequests.length;
  const item = { slug: game.slug, checks: [], screenshots: [] };
  await navigate(`${base}/eksplorasi/game/${game.slug}`);
  await until(`document.querySelector('#rr-game-root')?.dataset.gameSlug === ${JSON.stringify(game.slug)}`);
  await until('typeof window.RRMiniGameBoot === "function" && !!window.RRGameAudio',10000);
  await evaluate(`[...document.querySelectorAll('button')].find(button=>button.textContent.includes('Nanti dulu'))?.click()`);
  item.root = await evaluate(`(()=>{const r=document.querySelector('#rr-game-root');return {max:+r.dataset.maxLevel,worlds:JSON.parse(r.dataset.levelWorlds||'[]'),difficulty:[...document.querySelectorAll('[data-difficulty]')].map(b=>b.dataset.difficulty)}})()`);
  await evaluate('document.querySelector("#overlay-tutorial-btn")?.click()'); await wait(100);
  item.tutorial = await evaluate('document.querySelector("#game-tutorial-dialog")?.open === true');
  if(item.tutorial){const before=await evaluate('document.querySelector("#game-tutorial-demo-caption")?.textContent.trim()');await evaluate('document.querySelector("#game-tutorial-demo-next")?.click()');await wait(80);item.tutorialProgress=await evaluate(`document.querySelector("#game-tutorial-dialog")?.open===true && document.querySelector("#game-tutorial-demo-caption")?.textContent.trim()!==${JSON.stringify(before)}`);}
  item.screenshots.push(await shot(`${game.slug}-tutorial-desktop-1366.png`));
  if(item.tutorial){await evaluate('document.querySelector("#game-tutorial-demo-next")?.click();document.querySelector("#game-tutorial-demo-next")?.click()');await until('document.querySelector("#game-tutorial-practice")?.hidden===false');item.tutorialPracticeOpened=true;item.screenshots.push(await shot(`${game.slug}-tutorial-practice-desktop-1366.png`));
    const practiceActions={
      'tile-tactician':"(()=>{const press=value=>[...document.querySelectorAll('[data-practice-tile]')].find(button=>button.dataset.practiceTile===String(value))?.click();press(5);press(8)})()",
      'signal-sleuth':"(()=>{for(let i=0;i<4;i++)document.querySelector('[data-practice-scan]')?.click();[...document.querySelectorAll('[data-practice-channel]')].find(button=>button.dataset.practiceChannel==='2')?.click();document.querySelector('[data-practice-verify]')?.click()})()",
      'logic-lock':'(()=>{const input=document.querySelector(".rr-tutorial-practice-input");input.value="427";document.querySelector("[data-practice-lock-check]")?.click()})()',
      'treasure-map':"(()=>{const open=cell=>[...document.querySelectorAll('[data-practice-cell]')].find(button=>button.dataset.practiceCell===String(cell))?.click();open(1);open(7);open(5)})()",
      'wildlife-rescue':'(()=>{for(const a of ["[data-practice-call]","[data-practice-secure]","[data-practice-quiet]","[data-practice-carrier]","[data-practice-evacuate]"])document.querySelector(a)?.click()})()'
    };
    await evaluate(practiceActions[game.slug]);item.tutorialPractice=await evaluate('document.querySelector("#game-tutorial-practice .rr-tutorial-practice-status")?.classList.contains("is-complete")');
  }
  await evaluate('document.querySelector("[data-tutorial-close]")?.click();document.querySelector("#game-levels-btn")?.click()');
  item.map = await evaluate('({open:!document.querySelector("#game-level-map")?.hidden,count:document.querySelectorAll("#game-level-grid .rr-level-tile").length,worlds:[...document.querySelectorAll(".rr-level-world-label strong")].map(x=>x.textContent.trim())})');
  item.screenshots.push(await shot(`${game.slug}-map-desktop-1366.png`));
  for (const [width,height] of [[320,640],[360,640],[393,852],[430,932],[768,1024],[1024,768],[1366,768],[1920,1080]]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<=430});
    const viewport=await evaluate('({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,height:innerHeight})');
    item.checks.push({type:'viewport',...viewport,pass:viewport.scrollWidth<=viewport.width});
  }
  await send('Emulation.setDeviceMetricsOverride',{width:1366,height:900,deviceScaleFactor:1,mobile:false});
  for (const difficulty of item.root.difficulty) {
    await evaluate(`document.querySelector('[data-difficulty="${difficulty}"]')?.click()`); await wait(120);
    item.checks.push({type:'difficulty',difficulty,selected:await evaluate(`document.querySelector('[data-difficulty="${difficulty}"]')?.classList.contains('is-active')`)});
  }
  await evaluate('document.querySelector(\'[data-difficulty="mudah"]\')?.click()');
  for (const level of [1,20,21,40,41,60]) {
    await evaluate('document.querySelector("#game-levels-btn")?.click()');
    const selected=await evaluate(`(()=>{const b=[...document.querySelectorAll('#game-level-grid .rr-level-tile')].find(x=>x.textContent.trim()==='${level}');if(!b||b.disabled)return false;b.click();return true})()`);
    if(!selected){item.checks.push({type:'level',level,pass:false,reason:'Tile terkunci atau tidak ditemukan'});continue;}
    await until(`document.querySelector(${JSON.stringify(game.board)}) && document.querySelector('#hud-level')?.textContent.trim().startsWith('${level}/')`);
    await wait(2800); // Keep normal game-session requests below the application throttle during QA.
    const actual=await evaluate(`({hud:document.querySelector('#hud-level')?.textContent.trim(),board:!!document.querySelector(${JSON.stringify(game.board)}),world:document.querySelector('#game-board .rr-play-world strong')?.textContent.trim(),boss:!!document.querySelector('#game-board .rr-play-world.is-boss')})`);
    item.checks.push({type:'level',level,...actual,pass:actual.board&&actual.hud===`${level}/60`});
    if(level===60){item.screenshots.push(await shot(`${game.slug}-boss-60-desktop-1366.png`));await send('Emulation.setDeviceMetricsOverride',{width:393,height:852,deviceScaleFactor:1,mobile:true,screenWidth:393,screenHeight:852});item.mobileBoss=await evaluate(`({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,board:document.querySelector(${JSON.stringify(game.board)})?.getBoundingClientRect().width})`);item.screenshots.push(await shot(`${game.slug}-boss-60-mobile-393.png`));await send('Emulation.setDeviceMetricsOverride',{width:1366,height:900,deviceScaleFactor:1,mobile:false});}
  }
  await evaluate('document.querySelector(\'[data-difficulty="mudah"]\')?.click();document.querySelector("#game-levels-btn")?.click()'); await evaluate("[...document.querySelectorAll('#game-level-grid .rr-level-tile')].find(b=>b.textContent.trim()==='1')?.click()");
  await until(`document.querySelector(${JSON.stringify(game.board)})`);
  item.screenshots.push(await shot(`${game.slug}-gameplay-desktop-1366.png`));
  await evaluate('document.querySelector("#game-pause-btn")?.click()'); await wait(100); item.pause=await evaluate('({title:document.querySelector("#overlay-title")?.textContent.trim(),shown:!document.querySelector("#game-overlay")?.hidden})');
  await evaluate('document.querySelector("#game-pause-btn")?.click()'); await wait(100); item.resume=await evaluate('document.querySelector("#game-overlay")?.hidden===true');
  item.audio=await evaluate('({toggle:!!document.querySelector("#game-audio-toggle"),manager:!!window.RRGameAudio,music:!!document.querySelector("#game-music-vol"),sfx:!!document.querySelector("#game-sfx-vol")})');
  const config=build(game.slug,1,'mudah');
  if(game.slug==='logic-lock') await evaluate(`(()=>{for(const d of ${JSON.stringify(config.code)})[...document.querySelectorAll('.rr-lock-keypad .btn')].find(b=>b.textContent.trim()===d)?.click();[...document.querySelectorAll('.rr-lock-vault button')].find(b=>b.textContent.trim()==='Uji kombinasi')?.click();return true})()`);
  if(game.slug==='signal-sleuth') await evaluate(`(()=>{for(let i=0;i<${config.scanBudget};i++)document.querySelector('[data-scan]')?.click();document.querySelector('[data-channel="${config.target}"]')?.click();document.querySelector('[data-confirm]')?.click();return true})()`);
  if(game.slug==='treasure-map') await evaluate(`(()=>{for(const i of ${JSON.stringify([...config.clueCells,config.treasure])})document.querySelectorAll('.rr-treasure-cell')[i]?.click();return true})()`);
  if(game.slug==='wildlife-rescue') await evaluate(`(()=>{const click=t=>[...document.querySelectorAll('.rr-rescue-action')].find(b=>b.textContent.includes(t))?.click();${config.observe?'click("Amati dari jauh");':''}click('Hubungi penolong');click('Amankan area');for(let i=0;i<${config.quiet};i++)click('Redakan gangguan');${config.restore?'click("Pulihkan jalur habitat");':''}click('Siapkan wadah aman');document.querySelector('.rr-rescue-evacuate')?.click();return true})()`);
  if(game.slug==='tile-tactician') await evaluate(`(()=>{const cells=[...document.querySelectorAll('.rr-tile-board .rr-tile')];for(const i of ${JSON.stringify(config.solution)})cells[i]?.click();return true})()`);
  await until('document.querySelector("#overlay-title")?.textContent.includes("Hebat!")',10000).catch(()=>false);
  await until('document.querySelector("#overlay-save-status")?.textContent && !document.querySelector("#overlay-save-status").textContent.includes("Menyimpan skor")',7000).catch(()=>false);
  item.win=await evaluate('({title:document.querySelector("#overlay-title")?.textContent.trim(),shown:!document.querySelector("#game-overlay")?.hidden,save:document.querySelector("#overlay-save-status")?.textContent.trim()})');
  item.winPassed=!!item.win.title?.includes('Hebat!')&&item.win.shown&&!!item.win.save?.toLocaleLowerCase('id-ID').includes('tersimpan');
  item.screenshots.push(await shot(`${game.slug}-result-win-desktop-1366.png`));
  await navigate(`${base}/eksplorasi/game/${game.slug}`);await until(`typeof window.RRMiniGameBoot === "function"`);await evaluate('document.querySelector(\'[data-difficulty="mudah"]\')?.click();document.querySelector("#game-levels-btn")?.click();[...document.querySelectorAll("#game-level-grid .rr-level-tile")].find(b=>b.textContent.trim()==="1")?.click()');await until(`document.querySelector(${JSON.stringify(game.board)}) && document.querySelector('#hud-level')?.textContent.trim().startsWith('1/')`);
  if(game.slug==='tile-tactician') await evaluate(`(()=>{const board=document.querySelector('.rr-tile-board'),cells=[...board.querySelectorAll('.rr-tile')];for(let n=0;n<${config.moveBudget+1};n++){const blank=cells.findIndex(b=>b.classList.contains('is-empty'));const row=Math.floor(blank/3),col=blank%3;const next=col>0?blank-1:blank<8?blank+1:blank-3;cells[next]?.click()}return true})()`);
  if(game.slug==='signal-sleuth') await evaluate(`(()=>{for(let i=0;i<${config.scanBudget};i++)document.querySelector('[data-scan]')?.click();document.querySelector('[data-channel="${(config.target+1)%config.signalCount}"]')?.click();document.querySelector('[data-confirm]')?.click();return true})()`);
  if(game.slug==='logic-lock') await evaluate(`(()=>{for(let n=0;n<${config.attempts};n++){for(let d=0;d<${config.digits};d++)document.querySelectorAll('.rr-lock-keypad .btn')[0]?.click();[...document.querySelectorAll('.rr-lock-vault button')].find(b=>b.textContent.trim()==='Uji kombinasi')?.click()}return true})()`);
  if(game.slug==='treasure-map') await evaluate(`(()=>{const special=new Set(${JSON.stringify([...config.clueCells,config.treasure])});for(const [i,b] of [...document.querySelectorAll('.rr-treasure-cell')].entries()){if(!special.has(i)&&!b.disabled)b.click();if(!document.querySelector('#game-overlay')?.hidden)break}return true})()`);
  if(game.slug==='wildlife-rescue') await evaluate(`(()=>{const quiet=[...document.querySelectorAll('.rr-rescue-action')].find(b=>b.textContent.includes('Redakan gangguan'));for(let n=0;n<${config.budget+1};n++)quiet?.click();return true})()`);
  await until('document.querySelector("#overlay-title")?.textContent.includes("Permainan Berakhir")',10000).catch(()=>false);
  item.loss=await evaluate('({title:document.querySelector("#overlay-title")?.textContent.trim(),shown:!document.querySelector("#game-overlay")?.hidden})');item.lossPassed=!!item.loss.title?.includes('Permainan Berakhir')&&item.loss.shown;
  item.browserErrors={exceptions:exceptions.slice(exceptionStart),failedRequests:failedRequests.slice(failedStart)};
  item.passed=item.root.max===60&&item.root.worlds.length===3&&item.root.difficulty.length===4&&item.tutorial&&item.tutorialProgress&&item.tutorialPracticeOpened&&item.tutorialPractice&&item.map.open&&item.map.count===60&&item.checks.filter(c=>c.type==='level').length===6&&item.checks.filter(c=>c.type==='level').every(c=>c.pass)&&item.checks.filter(c=>c.type==='difficulty').every(c=>c.selected)&&item.checks.filter(c=>c.type==='viewport').every(c=>c.pass)&&item.resume&&item.audio?.toggle&&item.audio?.manager&&item.audio?.music&&item.audio?.sfx&&item.winPassed&&item.lossPassed&&!item.browserErrors.exceptions.length&&!item.browserErrors.failedRequests.length;
  report.games.push(item); await fs.writeFile(path.join(outDir,`${game.slug}-browser-result.json`),JSON.stringify(item,null,2));
}
await fs.writeFile(path.join(outDir,'batch4-browser-result.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify({browser:report.browser,games:report.games.map(g=>({slug:g.slug,passed:g.passed,map:g.map,levels:g.checks.filter(c=>c.type==='level').length,difficulties:g.checks.filter(c=>c.type==='difficulty').length,viewports:g.checks.filter(c=>c.type==='viewport').length,pause:g.pause,resume:g.resume,screenshots:g.screenshots})),exceptions,failedRequests},null,2));
await send('Target.closeTarget',{targetId:target.targetId}).catch(()=>{});socket.close();
if(report.games.some(g=>!g.passed)||exceptions.length||failedRequests.length)process.exitCode=1;
