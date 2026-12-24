import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const base = process.env.SEASONAL_QA_URL || 'http://127.0.0.1:8017';
const out = path.resolve('artifacts/seasonal-qa/all-theme-upgrades');
const port = 9459;
const profile = path.join(os.tmpdir(), `rr-theme-capture-${process.pid}`);
const chrome = spawn(process.env.SEASONAL_CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless', '--no-sandbox', '--disable-gpu', '--no-zygote', '--disable-dev-shm-usage', '--no-first-run', '--remote-allow-origins=*',
    `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank',
], { windowsHide: true, stdio: 'ignore' });
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let socket;

try {
    await fs.mkdir(out, { recursive: true });
    let target;
    for (let i = 0; i < 80; i += 1) {
        try { target = await (await fetch(`http://127.0.0.1:${port}/json/new?about%3Ablank`, { method: 'PUT' })).json(); break; }
        catch { await sleep(100); }
    }
    if (!target?.webSocketDebuggerUrl) throw new Error('Chrome DevTools did not start.');
    socket = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
    let id = 0;
    const pending = new Map();
    socket.addEventListener('message', ({ data }) => {
        const event = JSON.parse(data);
        if (!event.id) return;
        const waiter = pending.get(event.id);
        if (!waiter) return;
        pending.delete(event.id);
        event.error ? waiter.reject(new Error(event.error.message)) : waiter.resolve(event.result);
    });
    const send = (method, params = {}) => new Promise((resolve, reject) => {
        const command = ++id;
        pending.set(command, { resolve, reject });
        socket.send(JSON.stringify({ id: command, method, params }));
    });
    const evaluate = async (expression) => {
        const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
        if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
        return result.result?.value;
    };
    await send('Page.enable'); await send('Runtime.enable');
    await send('Page.navigate', { url: `${base}/` });
    for (let i = 0; i < 100; i += 1) {
        await sleep(100);
        if (await evaluate("!!window.RR && !!document.querySelector('#rr-season')")) break;
    }
    const themes = ['normal','christmas','newyear','imlek','ramadan','nyepi','fitri','merdeka','isra','nuzulul','adha','waisak','hijriah','maulid','jumatagung','paskah','kenaikan','buruh','pancasila','pemuda','batik','mental','earth','kartini','pahlawan','guru','ibu','anak','literasi','deepawali','anniversary'];
    const updated = new Set(['christmas','newyear','imlek','ramadan','nyepi','fitri','merdeka','waisak','paskah','buruh','batik','earth','kartini','guru','deepawali','nuzulul','isra','adha','mental','ibu','anak','literasi','jumatagung','kenaikan','pahlawan','hijriah','maulid','pancasila','pemuda']);
    const results = [];
    for (const width of [1366, 390]) {
        await send('Emulation.setDeviceMetricsOverride', { width, height: width < 600 ? 844 : 900, deviceScaleFactor: 1, mobile: width < 600 });
        for (const theme of themes) {
            const state = await evaluate(`(()=>{const host=document.querySelector('#rr-season');RR.render(host,{id:${JSON.stringify(theme)},phase:'celebration',label:'Perayaan',status:'published',view:'home',lang:'id'});return true})()`);
            await sleep(220);
            const scene = await evaluate(`(()=>{const scene=document.querySelector('#rr-season .rr-scene:not(.out)');return {theme:scene?.classList.contains(${JSON.stringify(`rr-${theme}`)}),image:scene?.querySelectorAll('image').length||0,svg:!!scene?.querySelector('svg'),active:document.querySelectorAll('#rr-season .rr-scene:not(.out)').length,overflow:document.documentElement.scrollWidth>innerWidth}})()`);
            if (updated.has(theme)) {
                const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
                await fs.writeFile(path.join(out, `${theme}-${width}.png`), Buffer.from(shot.data, 'base64'));
            }
            results.push({ theme, width, state, ...scene, passed: scene.theme && scene.svg && scene.active === 1 && (!updated.has(theme) || scene.image > 0) });
        }
    }
    await fs.writeFile(path.join(out, 'capture-report.json'), JSON.stringify({ base, updated: [...updated], results }, null, 2));
    console.log(JSON.stringify({ updated: [...updated], passed: results.filter((r) => r.passed).length, failed: results.filter((r) => !r.passed), screenshots: [...updated].length * 2 }, null, 2));
} finally {
    socket?.close();
    chrome.kill();
}
