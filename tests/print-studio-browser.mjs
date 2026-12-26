// The Print Studio in a real browser: every tract, language and format fits; preview and paper match; back sides
// line up; PDF page sizes are right; church details stay on the device; themes, phones and offline use.
// Run from the repository folder: node tests/print-studio-browser.mjs   (needs Playwright and Chromium)
// Set JSQR_MODULE to the path of the "jsqr" package to also read the printed QR code back.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import https from 'node:https';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { chromium, root, output, fileURL, launchOptions } from './browser-support.mjs';

fs.mkdirSync(output, { recursive: true });
const browser = await chromium.launch(launchOptions);
const errors = [], outside = [];
const ok = text => console.log('PASS', text);
const TRACTS = ['five-things', 'three-requirements', 'romans-road'], LANGS = ['en', 'tl', 'ceb'];
const BASE = { lang: 'en', back: '', design: 'olive', format: 'double', paper: 'a4', customW: 210, customH: 330, orient: 'portrait', mode: 'count', count: 4, cols: 2, rows: 2, tractW: 90, tractH: 140, margin: 8, gap: 0, bleed: 0, guides: 'marks', level: 'auto', duplex: 'long', sides: 'both', nudgeX: 0, nudgeY: 0, wanted: 100, appLang: 'en' };

async function open(options = { viewport: { width: 1366, height: 768 } }) {
  const context = await browser.newContext(options);
  await context.addInitScript(() => { window.printed = []; window.print = () => window.printed.push(document.querySelectorAll('#ps-print .sheet').length); });
  context.on('request', r => { if (/^https?:/.test(r.url()) && !r.url().startsWith('http://127.0.0.1')) outside.push(r.url()); });
  const page = await context.newPage();
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  return { context, page };
}
const ready = page => page.waitForFunction(() => document.querySelector('.ps-editor')?.dataset.ready === 'yes', null, { timeout: 40000 });
const change = async (page, act) => { await page.evaluate(() => { document.querySelector('.ps-editor').dataset.ready = ''; }); await act(); await ready(page); };
const visit = async (page, slug, base = fileURL(root)) => { await page.goto(`${base}#/print/tracts/${slug}`); await ready(page); };

// Lays the finished sheets out on the page and measures them.
const sheets = (page, slug, settings) => page.evaluate(async ({ slug, settings }) => {
  const made = await PrintStudio.compose(slug, settings);
  if (made.error) return { error: made.error };
  document.getElementById('ps-test')?.remove();
  const host = document.createElement('div'); host.id = 'ps-test'; host.style.cssText = 'position:absolute;left:0;top:0'; document.body.append(host);
  host.innerHTML = PrintStudio.allSheets(made).join('');
  const over = [...host.querySelectorAll('.pf-in, .pf-col')].filter(x => x.scrollHeight > x.clientHeight + 1 || x.scrollWidth > x.clientWidth + 1).length;
  // Where each piece sits, measured from the sheet's own corner, in millimetres.
  const spots = [...host.querySelectorAll('.sheet')].map(sheet => {
    const at = sheet.getBoundingClientRect(), mm = at.width / made.layout.W;
    return [...sheet.querySelectorAll('.cell')].map(cell => { const r = cell.getBoundingClientRect(); return [(r.left - at.left) / mm, (r.top - at.top) / mm, r.width / mm, r.height / mm]; });
  });
  host.remove();
  return { over, spots, size: made.size, level: made.level, W: made.layout.W, H: made.layout.H, count: made.layout.count };
}, { slug, settings });

try {
  const { page, context } = await open();
  await visit(page, 'five-things');

  for (const slug of TRACTS) for (const lang of LANGS) {
    for (const count of [2, 4, 6, 8]) {
      const r = await sheets(page, slug, { ...BASE, lang, count });
      assert.equal(r.error, undefined, `${slug} ${lang} ${count}`);
      assert.equal(r.over, 0, `${slug} ${lang} ${count}: text is cut off`);
      assert.equal(r.spots[0].length, count);
      assert.ok(r.size >= (count <= 4 ? 6.5 : 6), `${slug} ${lang} ${count}: ${r.size} pt`);
    }
    for (const [format, count, orient] of [['single', 2, 'portrait'], ['bifold', 2, 'portrait'], ['trifold', 1, 'landscape'], ['booklet', 2, 'portrait']]) {
      const r = await sheets(page, slug, { ...BASE, lang, format, count, orient });
      assert.equal(r.over, 0, `${slug} ${lang} ${format}: text is cut off`);
      if (format !== 'single') assert.ok(r.size >= 8, `${slug} ${lang} ${format}: ${r.size} pt`);
    }
  }
  ok('three tracts in three languages fit 2, 4, 6 and 8 per A4 and every format');

  for (const duplex of ['long', 'short']) for (const orient of ['portrait', 'landscape']) {
    const r = await sheets(page, 'romans-road', { ...BASE, duplex, orient, count: 4, gap: 4, margin: 10 });
    const [front, back] = r.spots, sideways = (orient === 'portrait') !== (duplex === 'long');
    front.forEach(([x, y, w, h], i) => {
      const [bx, by, bw, bh] = back[i];
      const [tx, ty] = sideways ? [bx, r.H - by - bh] : [r.W - bx - bw, by];
      assert.ok(Math.abs(tx - x) < .3 && Math.abs(ty - y) < .3 && Math.abs(bw - w) < .3 && Math.abs(bh - h) < .3, `${duplex} ${orient} piece ${i}`);
    });
  }
  ok('each back lines up with its front, long and short edge');

  for (const [settings, w, h] of [[{}, 210, 297], [{ paper: 'letter' }, 215.9, 279.4], [{ paper: 'a3', orient: 'landscape', count: 8 }, 420, 297], [{ paper: 'custom', customW: 210, customH: 330, count: 6 }, 210, 330]]) {
    const s = { ...BASE, ...settings };
    await page.evaluate(async ({ s }) => {
      const made = await PrintStudio.compose('five-things', s);
      let style = document.getElementById('ps-page'); if (!style) { style = document.createElement('style'); style.id = 'ps-page'; document.head.append(style); }
      style.textContent = `@page{size:${made.layout.W}mm ${made.layout.H}mm;margin:0}`;
      const host = document.createElement('div'); host.id = 'ps-print'; host.innerHTML = PrintStudio.allSheets(made).join(''); document.body.append(host); document.body.classList.add('ps-printing');
    }, { s });
    const pdf = (await page.pdf({ preferCSSPageSize: true, printBackground: true })).toString('latin1');
    const boxes = [...pdf.matchAll(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)/g)].map(m => [m[1] * 25.4 / 72, m[2] * 25.4 / 72]);
    assert.equal(boxes.length, 2, 'a front page and a back page');
    for (const [bw, bh] of boxes) assert.ok(Math.abs(bw - w) < .4 && Math.abs(bh - h) < .4, `${bw} x ${bh}, expected ${w} x ${h}`);
    await page.evaluate(() => { document.getElementById('ps-print')?.remove(); document.body.classList.remove('ps-printing'); });
  }
  ok('PDF page sizes match A4, Letter, A3 landscape and a custom size, two pages each');

  await visit(page, 'five-things');
  await page.click('[data-act=print]');
  await page.waitForFunction(() => window.printed.length);
  assert.equal(await page.evaluate(() => window.printed.at(-1)), 2);
  await page.click('summary:has-text("Front and back")');
  await page.click('[data-act=test]');
  await page.waitForFunction(() => window.printed.length === 2);
  await page.evaluate(() => dispatchEvent(new Event('afterprint')));
  assert.equal(await page.locator('#ps-print').count(), 0);
  ok('Print and the alignment test sheet build two sheets and clean up');

  await page.click('summary:has-text("Church and personal")');
  await change(page, async () => {
    await page.fill('[data-church=name]', 'Grace Bible Church');
    await page.fill('[data-church=invite]', '<b>Come</b> & "see"');
    await page.fill('[data-church=qr]', 'https://example.org/visit');
  });
  assert.equal(await page.locator('.ps-view .ch-invite').first().textContent(), '<b>Come</b> & "see"');
  assert.equal(await page.locator('.ps-view .ch-invite b').count(), 0);
  assert.equal((await page.evaluate(() => JSON.parse(localStorage.getItem('fot-print-church')))).name, 'Grace Bible Church');
  if (process.env.JSQR_MODULE) {
    const jsQR = createRequire(path.join(root, 'x.js'))(process.env.JSQR_MODULE);
    const pixels = await page.evaluate(async () => {
      const svg = document.querySelector('.ps-view .u-church .qr').cloneNode(true); svg.setAttribute('width', 400); svg.setAttribute('height', 400); svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      const img = new Image(); img.src = 'data:image/svg+xml,' + encodeURIComponent(svg.outerHTML); await img.decode();
      const c = document.createElement('canvas'); c.width = c.height = 400; const g = c.getContext('2d'); g.drawImage(img, 0, 0); return [...g.getImageData(0, 0, 400, 400).data];
    });
    assert.equal(jsQR(Uint8ClampedArray.from(pixels), 400, 400)?.data, 'https://example.org/visit');
    ok('the QR code on the tract reads back');
  }
  ok('church details are shown as plain text and saved on this device');

  await page.click('summary:has-text("Saved print settings")');
  await page.fill('#ps-preset', 'Mine'); await page.click('[data-act=save-preset]');
  await change(page, () => page.selectOption('[data-set=per]', '8'));
  await change(page, () => page.click('[data-preset="0"]'));
  assert.equal(await page.inputValue('[data-set=per]'), '4');
  ok('print settings can be saved and restored');

  const colours = new Set();
  for (const theme of ['classic', 'olive', 'navy', 'burgundy', 'white']) {
    await page.evaluate(t => localStorage.setItem('be-theme', t), theme);
    await page.reload(); await ready(page);
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), theme);
    colours.add(await page.evaluate(() => { const f = document.querySelector('.ps-view .pf'); return [f, f.querySelector('.pf-paper'), f.querySelector('h1')].map(x => getComputedStyle(x).color + getComputedStyle(x).backgroundColor).join(); }));
    await page.screenshot({ path: path.join(output, `print-studio-${theme}.png`) });
  }
  assert.equal(colours.size, 1, 'the printed tract does not take the app theme');
  ok('five themes; the tract keeps its own colours');
  await context.close();

  for (const [name, width, height] of [['phone', 390, 844], ['phone-landscape', 844, 390], ['computer', 1366, 768]]) {
    const phone = await open({ viewport: { width, height } });
    for (const hash of ['#/print', '#/print/tracts', '#/print/tracts/five-things']) {
      await phone.page.goto(fileURL(root) + hash);
      if (hash.endsWith('five-things')) await ready(phone.page); else await phone.page.locator('.ps .art').first().waitFor();
      assert.ok(await phone.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name} ${hash}: scrolls sideways`);
      await phone.page.screenshot({ path: path.join(output, `print-studio-${name}-${hash.split('/').at(-1)}.png`) });
    }
    await phone.context.close();
  }
  ok('phone, landscape phone and computer: nothing is wider than the screen');

  // The service worker only runs over https, so a throw-away local certificate is used (needs openssl).
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'fot-print-'));
  execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2', '-keyout', path.join(work, 'key.pem'), '-out', path.join(work, 'cert.pem'), '-subj', '/CN=localhost', '-addext', 'subjectAltName=DNS:localhost'], { stdio: 'ignore' });
  const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
  let down = false;
  const server = https.createServer({ key: fs.readFileSync(path.join(work, 'key.pem')), cert: fs.readFileSync(path.join(work, 'cert.pem')) }, (req, res) => {
    if (down) return req.socket.destroy();
    const file = path.join(root, decodeURIComponent(new URL(req.url, 'https://localhost').pathname).replace(/\/$/, '/index.html'));
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) { res.statusCode = 404; return res.end(); }
    res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
    res.end(fs.readFileSync(file));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const site = `https://localhost:${server.address().port}/`;
  // Chromium only runs a service worker on a certificate it has been told to trust.
  const spki = crypto.createHash('sha256').update(new crypto.X509Certificate(fs.readFileSync(path.join(work, 'cert.pem'))).publicKey.export({ type: 'spki', format: 'der' })).digest('base64');
  const secure = await chromium.launch({ ...launchOptions, args: ['--ignore-certificate-errors-spki-list=' + spki] });
  try {
    const context = await secure.newContext({ ignoreHTTPSErrors: true });
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(site + 'index.html#/print/tracts/romans-road');
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => 1));
    // As on a second visit: the worker now controls the page, so what the studio loads is saved.
    await page.reload(); await ready(page);
    assert.ok(await page.evaluate(() => Boolean(navigator.serviceWorker.controller)));
    await page.locator('[data-offline]').filter({ hasText: 'without internet' }).waitFor({ timeout: 60000 });
    down = true;
    await context.setOffline(true);
    await page.reload(); await ready(page);
    for (const lang of LANGS) assert.equal((await sheets(page, 'romans-road', { ...BASE, lang })).over, 0);
    await visit(page, 'five-things', site + 'index.html');
    ok('offline: after a visit the studio prints in all three languages with no server');
  } finally { await secure.close(); server.close(); fs.rmSync(work, { recursive: true, force: true }); }

  assert.deepEqual(outside, [], 'no request left the device');
  assert.deepEqual(errors, [], 'page errors');
  ok('no page errors and no outside requests');
} finally { await browser.close(); }
