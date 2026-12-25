// Hymn verification from file://: the Hymnal page, Preview, Live Output and the projector window must
// show the same words, line for line. Then every English hymn slide is measured for clipping.
// Run: node tests/fot-hymn-verify-browser.mjs   (needs Chrome; screenshots go to screenshots/)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { launch, REPO } from './cdp-support.mjs';

const out = path.join(REPO, 'screenshots');
fs.mkdirSync(out, { recursive: true });
const HELPERS = `
  window.q = s => document.querySelector(s);
  window.all = s => [...document.querySelectorAll(s)];
  window.btn = t => all('#view button').find(x => x.textContent.trim() === t);
  window.wait = ms => new Promise(r => setTimeout(r, ms));
  window.set = (el, v, type = 'input') => { el.value = v; el.dispatchEvent(new Event(type, { bubbles: true })); if (type === 'input') el.dispatchEvent(new Event('change', { bubbles: true })); };
  window.until = async fn => { for (let i = 0; i < 80; i++) { if (fn()) return true; await wait(100); } throw Error('timed out: ' + fn); };
  window.slide = root => { const m = q(root + ' .fot-main'), b = m.querySelector('.fot-body'); return {
    label: m.querySelector('.fot-heading')?.textContent || '', body: b?.textContent || '', footer: m.querySelector('.fot-footer')?.textContent || '',
    space: b ? getComputedStyle(b).whiteSpace : '', align: b ? getComputedStyle(b).textAlign : '',
    fits: (!b || b.scrollHeight <= b.clientHeight + 1) && m.scrollHeight <= m.clientHeight + 1 }; };
  1`;

const browser = await launch({ width: 1366, height: 700 });
const page = browser.page;
const report = [];
try {
  const run = code => page.eval(`(async()=>{${code}})()`);
  const open = async hash => { await page.goto(hash); await page.eval(HELPERS); await run(`await until(() => q('#view .fot-cc, #view .fot-hymnal'))`); };
  await open('#/control');
  await run(`localStorage.clear()`);
  // Named hymns first, then two with a chorus sung several times.
  const picks = await run(`q('.fot-tabs [data-tab=hymn]').click(); await until(() => typeof FOT_ENGLISH_HYMNS !== 'undefined');
    const by = t => FOT_ENGLISH_HYMNS.find(h => h.title.toLowerCase().startsWith(t));
    const named = ['amazing grace', 'holy, holy, holy', 'to god be the glory'].map(by);
    const repeated = FOT_ENGLISH_HYMNS.filter(h => !named.includes(h) && h.order.filter(i => h.parts[i][0] === 'c').length > 2).slice(0, 2);
    return [...named, ...repeated].map(h => h && h.number)`);
  assert.equal(picks.filter(Boolean).length, 5, 'all sample hymns found');

  // ---------- 1. the regular Hymnal page is the reference ----------
  const reference = {};
  await open('#/hymnal');
  for (const number of picks) {
    reference[number] = await run(`const search = q('.fot-hymn-tools input'); if (!search) btn('Back to hymn list').click(); set(q('.fot-hymn-tools input'), '${number}'); q('.fot-hymn-row').click();
      const h = FOT_ENGLISH_HYMNS.find(x => x.number === '${number}');
      const shown = all('.fot-hymn-part').map(p => [p.querySelector('h3').textContent, p.querySelector('p').textContent]);
      let verse = 0; const stored = h.order.map(i => [h.parts[i][0] === 'c' ? 'Chorus' : 'Verse ' + (++verse), h.parts[i][1]]);
      if (JSON.stringify(shown) !== JSON.stringify(stored)) throw Error('Hymnal page differs from stored hymn ${number}');
      const out = { title: h.title, parts: shown }; btn('Back to hymn list').click(); return out`);
  }

  // ---------- 2. Preview, Live and the projector window ----------
  await open('#/control');
  await run(`btn('Open Live Window').click(); await until(() => q('.fot-live-panel .fot-connection').dataset.connection === 'connected')`);
  const target = (await browser.targets()).find(t => t.url.includes('fot-live.html'));
  const projector = await browser.attach(target.targetId);
  await projector.eval(HELPERS);
  await projector.size(1280, 720);
  const show = () => projector.eval(`slide('#stage')`);
  for (const number of picks) {
    const { title, parts } = reference[number];
    await run(`q('.fot-tabs [data-tab=hymn]').click(); set(q('.fot-library-body input[type=search]'), ${JSON.stringify(title)}); all('.fot-result').find(x => x.textContent.startsWith('${number} ')).click();
      await until(() => q('.fot-preview .fot-heading')?.textContent === ${JSON.stringify(title)}); btn('Go Live').click(); await wait(400)`);
    const titleSlide = await run(`return slide('.fot-preview')`);
    assert.deepEqual([titleSlide.label, titleSlide.body], [title, 'Hymn ' + number], 'title slide ' + number);
    const total = await run(`return Number(q('.fot-preview .fot-count').textContent.split('/')[1])`);
    const forward = [];
    for (let i = 1; i < total; i++) {
      await run(`q('[title="Next preview slide"]').click(); q('.fot-live-panel [title^="Next live slide"]').click(); await wait(120)`);
      const preview = await run(`return slide('.fot-preview')`), live = await run(`return slide('.fot-live-panel')`), far = await show();
      assert.deepEqual(live, preview, `${number} slide ${i}: Live differs from Preview`);
      assert.deepEqual(far, preview, `${number} slide ${i}: projector differs from Preview`);
      assert.deepEqual([preview.space, preview.align, preview.fits, preview.footer], ['pre-wrap', 'center', true, `${number} · ${title}`], `${number} slide ${i}`);
      forward.push([preview.label, preview.body]);
    }
    assert.deepEqual(forward, parts, `${number}: slides differ from the Hymnal page`);
    // Previous walks the same sequence backwards, on Preview and on Live.
    for (let i = total - 2; i >= 1; i--) {
      await run(`q('[title="Previous preview slide"]').click(); q('.fot-live-panel [title^="Previous live slide"]').click(); await wait(80)`);
      assert.equal((await run(`return slide('.fot-preview')`)).body, forward[i - 1][1], `${number}: Previous order`);
      assert.equal((await show()).body, forward[i - 1][1], `${number}: projector Previous order`);
    }
    assert.equal(await projector.eval(`/Schedule|Preview|Go Live|Add to/.test(document.body.innerText)`), false, 'no operator controls on the projector');
    await projector.shot(path.join(out, `hymn-verified-${number}.png`));
    // Schedule: every slide, the language, the order and the background come back.
    await run(`set(q('.fot-background'), 'olive', 'change'); await until(() => q('.fot-preview .fot-canvas').dataset.bg === 'olive'); btn('Add to Schedule').click(); set(q('.fot-background'), 'classic', 'change'); await wait(200);
      set(q('[aria-label="Schedule name"]'), 'Hymn ${number}'); btn('Save').click(); btn('Clear').click(); await wait(150); set(q('[aria-label="Saved schedules"]'), 'Hymn ${number}', 'change'); btn('Open').click(); await wait(150);
      all('.fot-item').at(-1).click(); await until(() => q('.fot-preview .fot-canvas').dataset.bg === 'olive')`);
    assert.match(await run(`return all('.fot-item').at(-1).innerText`), /Hymn · EN/);
    assert.equal(await run(`return Number(q('.fot-preview .fot-count').textContent.split('/')[1])`), total);
    const again = [];
    for (let i = 1; i < total; i++) {
      await run(`q('[title="Next preview slide"]').click()`);
      const s = await run(`return slide('.fot-preview')`);
      again.push([s.label, s.body]);
    }
    assert.deepEqual(again, parts, `${number}: reopened schedule differs`);
    await run(`btn('Clear').click(); set(q('.fot-background'), 'classic', 'change'); await wait(200)`);
    report.push(`${number} ${title}: ${parts.length} parts identical on Hymnal page, Preview, Live, projector and reopened schedule`);
  }

  // ---------- 3. every English hymn, measured with the same renderer ----------
  const sweep = await run(`
    const box = document.createElement('div'); box.id = 'sweep'; box.style.cssText = 'position:fixed;left:0;top:0;width:1280px;height:720px;z-index:999'; document.body.append(box);
    const stage = FOTSlides.create(box); const bad = [], sizes = {}; let slides = 0, wrapped = 0, split = 0; const wrappedHymns = new Set();
    for (const h of FOT_ENGLISH_HYMNS) {
      const built = await FOTContent.build({ type: 'hymn', collection: 'en', number: h.number }, 'en', { hymn: () => h });
      const words = built.slides.slice(1).map(s => s.body).join('\\n');
      if (words !== h.order.map(i => h.parts[i][1]).join('\\n')) bad.push(h.number + ' words differ');
      if (built.slides.length - 1 !== h.order.length) split++;
      for (const s of built.slides.slice(1)) {
        slides++; stage.set({ slide: s });
        const r = slide('#sweep'), b = q('#sweep .fot-body'), size = parseFloat(getComputedStyle(b).fontSize);
        sizes[size] = (sizes[size] || 0) + 1;
        if (!r.fits || r.body !== s.body) bad.push(h.number + ' clipped: ' + s.heading);
        b.style.whiteSpace = 'pre'; if (b.scrollWidth > b.clientWidth + 1) { wrapped++; wrappedHymns.add(h.number); } b.style.whiteSpace = '';
      }
    }
    stage.dispose(); box.remove();
    return { hymns: FOT_ENGLISH_HYMNS.length, slides, split, wrapped, wrappedHymns: [...wrappedHymns], sizes, bad: bad.slice(0, 20), badCount: bad.length }`);
  assert.equal(sweep.badCount, 0, sweep.bad.join('; '));
  assert.ok(Math.min(...Object.keys(sweep.sizes).map(Number)) >= 28, 'letters stay readable');

  // ---------- 4. nothing came from the network ----------
  assert.deepEqual(await run(`return performance.getEntriesByType('resource').map(e => e.name).filter(n => !/^(file|blob|data):/.test(n))`), []);
  assert.deepEqual(browser.errors, []);
  console.log(report.join('\n'));
  console.log('All English hymns:', JSON.stringify(sweep));
  console.log('PASS hymn verification (file://).');
} finally {
  await browser.close();
}
