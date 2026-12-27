// Minimal Chrome DevTools Protocol driver (no dependencies). Set CHROME to use another Chrome or Edge.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(f => fs.existsSync(f));
export const REPO = fileURLToPath(new URL('..', import.meta.url));
export const ROOT = pathToFileURL(path.join(REPO, 'index.html')).href;
const sleep = ms => new Promise(r => setTimeout(r, ms));

export async function launch({ width = 1366, height = 768 } = {}) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'fot-cdp-'));
  const child = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--disable-popup-blocking',
    // A desktop computer has a mouse; headless Chrome on Linux reports none, which hides Teaching Mode.
    '--blink-settings=primaryPointerType=4,availablePointerTypes=4,primaryHoverType=2,availableHoverTypes=2', `--window-size=${width},${height}`, 'about:blank'], { stdio: 'ignore' });
  const portFile = path.join(profile, 'DevToolsActivePort');
  let lines;
  for (let i = 0; i < 100; i++) { if (fs.existsSync(portFile)) { lines = fs.readFileSync(portFile, 'utf8').split('\n'); if (lines[1]) break; } await sleep(100); }
  const ws = new WebSocket(`ws://127.0.0.1:${lines[0]}${lines[1]}`);
  await new Promise((ok, bad) => { ws.onopen = ok; ws.onerror = bad; });
  let next = 0; const waiting = new Map(), errors = [];
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); m.error ? w.bad(Error(m.error.message)) : w.ok(m.result); return; }
    if (m.method === 'Runtime.exceptionThrown') { const text = m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text; errors.push(text); globalThis.recordPageError?.(text); }
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map(a => a.value ?? a.description).join(' '));
    if (m.method === 'Page.javascriptDialogOpening') send('Page.handleJavaScriptDialog', { accept: true }, m.sessionId);
  };
  const send = (method, params = {}, sessionId) => new Promise((ok, bad) => { const id = ++next; waiting.set(id, { ok, bad }); ws.send(JSON.stringify({ id, method, params, sessionId })); });

  async function page(targetId) {
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    await send('Runtime.enable', {}, sessionId); await send('Page.enable', {}, sessionId);
    const api = {
      async eval(expression) {
        const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true }, sessionId);
        if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
        return r.result.value;
      },
      prefer: (name, value) => send('Emulation.setEmulatedMedia', { features: [{ name, value }] }, sessionId),
      size: (w, h, mobile = false) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile }, sessionId),
      async goto(hash) { await send('Page.navigate', { url: hash.startsWith('file:') ? hash : ROOT + hash }, sessionId); await sleep(900); },
      async shot(file) { const r = await send('Page.captureScreenshot', { format: 'png' }, sessionId); fs.writeFileSync(file, Buffer.from(r.data, 'base64')); },
      async files(selector, paths) {
        const { result } = await send('Runtime.evaluate', { expression: `document.querySelector(${JSON.stringify(selector)})` }, sessionId);
        await send('DOM.setFileInputFiles', { files: paths, objectId: result.objectId }, sessionId);
      },
      async key(key, code = key, vk = 0) { for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: vk }, sessionId); },
    };
    await api.size(width, height);
    return api;
  }
  const targets = async () => (await send('Target.getTargets')).targetInfos.filter(t => t.type === 'page');
  const first = await page((await targets())[0].targetId);
  // tests/run.mjs sets these up (capture-on-failure.mjs): a picture of each open page, kept only if the test fails.
  const capture = async () => {
    for (const t of await targets()) {
      try {
        const { sessionId } = await send('Target.attachToTarget', { targetId: t.targetId, flatten: true });
        const shot = await Promise.race([send('Page.captureScreenshot', { format: 'png' }, sessionId), sleep(3000).then(() => null)]);
        if (shot) globalThis.keepShot(Buffer.from(shot.data, 'base64'), t.url);
      } catch { /* the page is already gone */ }
    }
  };
  globalThis.failureCaptures?.add(capture);
  return { page: first, attach: page, targets, errors, sleep, async close() { if (globalThis.keepShot) { await capture().catch(() => {}); globalThis.failureCaptures.delete(capture); } try { await send('Browser.close'); } catch {} child.kill(); await sleep(500); try { fs.rmSync(profile, { recursive: true, force: true }); } catch {} } };
}
