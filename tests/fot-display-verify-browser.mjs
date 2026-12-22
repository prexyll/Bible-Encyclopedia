// Scripture sizing and the Live status, checked in a real browser from file://.
// Run: node tests/fot-display-verify-browser.mjs   (needs Chrome; screenshots go to screenshots/)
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
  window.until = async fn => { for (let i = 0; i < 100; i++) { if (fn()) return true; await wait(100); } throw Error('timed out: ' + fn); };
  1`;
const browser = await launch({ width: 1366, height: 700 });
const page = browser.page;
try {
  const run = code => page.eval(`(async()=>{${code}})()`);
  await page.goto('#/control'); await page.eval(HELPERS); await run(`await until(() => q('#view .fot-cc'))`);
  await run(`localStorage.clear(); await document.fonts.ready`);

  // ---------- every edition: long verses, short verses and whole chapters ----------
  const sweep = await run(`
    const box = document.createElement('div'); box.id = 'sweep'; box.style.cssText = 'position:fixed;left:0;top:0;width:1280px;height:720px;z-index:999'; document.body.append(box);
    const stage = FOTSlides.create(box), result = {};
    for (const ed of ['KJV', 'ADB', 'BUGNA']) {
      const cases = [[43,11,35,35], [43,3,16,16], [43,3,16,18], [17,8,9,9], [19,23,0,0], [43,3,0,0], [19,119,0,0], [1,1,0,0]];
      // The twelve longest verses of the edition, found in all 66 books.
      const longest = [];
      for (let b = 1; b <= 66; b++) (await loadBook(ed, b)).forEach((ch, c) => ch.forEach((t, v) => { if (t) longest.push([t.length, b, c + 1, v + 1]); }));
      longest.sort((x, y) => y[0] - x[0]);
      for (const [, b, c, v] of longest.slice(0, 12)) cases.push([b, c, v, v]);
      let slides = 0, min = 999, max = 0; const bad = [];
      for (const [b, c, v, v2] of cases) {
        const built = await FOTContent.build({ type: 'bible', edition: ed, ref: { b, c, v, c2: c, v2 } }, 'en');
        const chapter = (await loadBook(ed, b))[c - 1];
        const want = chapter.slice(v ? v - 1 : 0, v ? v2 : chapter.length).join(' ').replace(/\\s+/g, ' ').trim();
        const got = built.slides.map(s => s.body.split('\\n').map((line, i) => line.replace(/^\\d+ /, '')).join(' ')).join(' ').replace(/\\s+/g, ' ').trim();
        if (got !== want) bad.push('words differ ' + [b, c, v]);
        for (const s of built.slides) {
          slides++; stage.set({ slide: s });
          const body = q('#sweep .fot-body'), head = q('#sweep .fot-heading'), size = parseFloat(getComputedStyle(body).fontSize);
          min = Math.min(min, size); max = Math.max(max, size);
          if (body.scrollHeight - body.clientHeight > size * .2 || body.scrollWidth > body.clientWidth + 1) bad.push('clipped ' + [b, c, v]);
          if (head.offsetTop + head.offsetHeight > body.offsetTop) bad.push('heading overlaps ' + [b, c, v]);
          if (parseFloat(getComputedStyle(head).fontSize) >= size) bad.push('heading not smaller');
          if (body.textContent !== s.body) bad.push('text changed');
          if (s.numbers.length !== body.querySelectorAll('.fot-verse-no').length) bad.push('verse numbers ' + [b, c, v]);
          // A lower-third announcement moves the words up, never over them.
          stage.set({ slide: s, alert: { text: 'Potluck after the service', mode: 'fixed' } });
          if (body.getBoundingClientRect().bottom > q('#sweep .fot-alert').getBoundingClientRect().top + 1 || body.scrollHeight - body.clientHeight > parseFloat(getComputedStyle(body).fontSize) * .2) bad.push('alert covers ' + [b, c, v]);
        }
      }
      // The words must really fit on few slides, not be cut into scraps.
      const count = async (b, c, v, v2) => (await FOTContent.build({ type: 'bible', edition: ed, ref: { b, c, v, c2: c, v2 } }, 'en')).slides;
      const one = await count(43, 3, 16, 16), three = await count(43, 3, 16, 18), psalm = await count(19, 23, 0, 0);
      if (one.length !== 1 || three.length > 3 || psalm.length > 5) bad.push('too many slides ' + [one.length, three.length, psalm.length]);
      const sizeOf = s => { stage.set({ slide: s }); return parseFloat(q('#sweep .fot-body').style.fontSize) * 1.5; };
      result[ed] = { john316Px1080: sizeOf(one[0]), shortVersePx1080: sizeOf((await count(43, 11, 35, 35))[0]), psalm23Slides: psalm.length, passages: cases.length, slides, smallestPx1080: min * 1.5, largestPx1080: max * 1.5, bad: bad.slice(0, 8), badCount: bad.length };
    }
    stage.dispose(); box.remove(); return result`);
  console.log(JSON.stringify(sweep));
  for (const [edition, r] of Object.entries(sweep)) {
    assert.equal(r.badCount, 0, edition + ': ' + r.bad.join('; '));
    assert.ok(r.smallestPx1080 >= 72, edition + ' smallest letters');
  }

  // ---------- Live status follows the projector window ----------
  const status = () => run(`return [q('.fot-status').dataset.state, q('.fot-status').textContent, !q('.fot-dot').hidden]`);
  const becomes = state => run(`await until(() => q('.fot-status').dataset.state === '${state}')`);
  assert.deepEqual(await status(), ['off', 'Not Connected', false]);
  const search = words => run(`const s=q('.fot-bible-search'); s.focus(); set(s, ${JSON.stringify(words)}); await until(() => !q('.fot-search-results').hidden && q('.fot-hit')); s.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true})); await wait(400)`);
  await search('John 3:16');
  await run(`btn('Go Live').click(); await wait(1500)`);
  assert.equal((await status())[0], 'off', 'Go Live without a window is not LIVE');
  await run(`btn('Logo').click(); btn('Open Live Window').click()`); await becomes('connected');
  assert.deepEqual(await status(), ['connected', 'Connected', false]);
  await run(`btn('Go Live').click()`); await becomes('live');
  assert.deepEqual(await status(), ['live', 'LIVE', true]);
  assert.equal(await run(`return getComputedStyle(q('.fot-dot')).animationName`), 'fot-blink');
  await page.prefer('prefers-reduced-motion', 'reduce');
  assert.equal(await run(`return getComputedStyle(q('.fot-dot')).animationName`), 'none');
  await page.prefer('prefers-reduced-motion', 'no-preference');
  const target = (await browser.targets()).find(t => t.url.includes('fot-live.html'));
  const projector = await browser.attach(target.targetId);
  const picture = where => `(()=>{const m=document.querySelector('${where} .fot-main'), b=m.querySelector('.fot-body'); return [m.querySelector('.fot-heading').textContent, b.innerHTML, b.style.fontSize]})()`;
  for (const words of ['John 3:16', 'Esther 8:9', 'Psalm 23']) {
    await search(words); await run(`btn('Go Live').click(); await wait(700)`);
    const preview = await page.eval(picture('.fot-preview'));
    assert.deepEqual(await page.eval(picture('.fot-live-panel')), preview, words + ' Live');
    assert.deepEqual(await projector.eval(picture('')), preview, words + ' projector');
  }
  await search('John 3:16'); await run(`btn('Go Live').click(); await wait(500)`);
  for (const [w, h] of [[1920, 1080], [1366, 768], [1280, 720]]) {
    await projector.size(w, h); await browser.sleep(400);
    await projector.shot(path.join(out, `scripture-projector-${w}x${h}.png`));
  }
  // Navigation is off at both ends.
  await search('Psalm 23'); await run(`btn('Go Live').click(); await wait(400)`);
  const ends = () => run(`return [q('[title="Previous live slide (Page Up)"]').disabled, q('[title="Next live slide (Page Down)"]').disabled]`);
  assert.deepEqual(await ends(), [true, false]);
  await run(`const next=q('[title="Next live slide (Page Down)"]'); while (!next.disabled) { next.click(); await wait(60); }`);
  assert.deepEqual(await ends(), [false, true]);
  await run(`btn('Black Screen').click()`); await becomes('black');
  assert.deepEqual(await status(), ['black', 'Black Screen', false]);
  await run(`btn('Black Screen').click()`); await becomes('live');
  await page.shot(path.join(out, 'status-live.png'));
  // Closing the projector stops the red light.
  await projector.eval(`setTimeout(() => window.close(), 50); 1`); await becomes('off');
  assert.deepEqual(await status(), ['off', 'Not Connected', false]);

  // ---------- window sizes: nothing scrolls or is cut, Live is close to Preview ----------
  for (const [w, h] of [[1920, 1080], [1920, 960], [1600, 800], [1536, 740], [1366, 768], [1366, 650], [1280, 720], [1253, 708], [1356, 762], [1280, 600]]) {
    await page.size(w, h); await browser.sleep(500);
    const r = await run(`const width = s => { const f=q(s+' .fot-frame'); return Math.min(f.clientWidth, f.clientHeight * 16 / 9); };
      const live = q('.fot-live-panel'), edge = live.getBoundingClientRect().right - 2;
      return { ratio: width('.fot-live-panel') / width('.fot-preview'), scroll: q('#view').scrollHeight - q('#view').clientHeight + q('#view').scrollWidth - q('#view').clientWidth,
        sideways: all('.fot-panel').filter(p => p.scrollWidth > p.clientWidth + 1).length,
        over: all('.fot-live-panel button, .fot-live-panel select, .fot-live-panel input').filter(x => x.getBoundingClientRect().right > edge || (x.tagName === 'BUTTON' && x.scrollWidth > x.clientWidth + 1)).map(x => x.textContent),
        liveScroll: live.scrollHeight - live.clientHeight }`);
    console.log(`${w}x${h} live/preview ${Math.round(r.ratio * 100)}%, Live panel scrolls ${r.liveScroll}px`);
    // No page scrolling, nothing past the right edge; only a very short window may scroll inside the Live panel.
    assert.deepEqual([r.scroll, r.sideways, r.over, h >= 700 ? r.liveScroll <= 1 : true, r.ratio >= 0.6], [0, 0, [], true, true], w + 'x' + h + ' ' + JSON.stringify(r));
    await page.shot(path.join(out, `control-v182-${w}x${h}.png`));
  }
  assert.deepEqual(browser.errors, []);
  console.log('PASS Scripture sizing and Live status (file://).');
} finally {
  await browser.close();
}
