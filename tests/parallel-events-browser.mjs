// Parallel Gospel accounts (v219): every event is named before its Scripture, the name stays on its Scripture
// slides, and no slide of Present Lesson or the projector is cut off or has to be scrolled.
// Run from the repository folder: node tests/parallel-events-browser.mjs   (needs Playwright and Chromium)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium, root, output, fileURL, serve, launchOptions } from './browser-support.mjs';

fs.mkdirSync(output, { recursive: true });
const SCREENS = [[800, 600], [1024, 768], [1280, 720], [1920, 1080], [2560, 1080]];
const LESSONS = Array.from({ length: 52 }, (_, i) => i + 1);
const browser = await chromium.launch({ channel: 'chromium', ...launchOptions });
const errors = [];
const ok = text => console.log('PASS', text);
const watch = page => { page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text())); };
async function open(size, hash) {
  const context = await browser.newContext({ viewport: { width: size[0], height: size[1] } });
  await context.addInitScript(() => Object.defineProperty(window, 'Translator', { value: undefined }));
  context.on('page', watch);
  const page = await context.newPage();
  await page.goto(fileURL(root) + hash);
  return { context, page };
}
async function lesson(page, hash) {
  await page.evaluate(hash => { location.hash = hash; }, hash);
  const n = hash.match(/jesus-(\d+)$/)?.[1];
  if (n) await page.waitForFunction(n => document.querySelector('#view h1')?.textContent.startsWith(n + '. '), n);
  await page.waitForFunction(() => { const v = [...document.querySelectorAll('#view [data-verse]')]; return document.querySelector('#view .page h1') && v.every(d => d.textContent.trim()); });
}
const counted = page => page.waitForFunction(() => /^1 \/ \d+$/.test(document.querySelector('#presentation-count')?.textContent || ''), null, { timeout: 60000 });
// Walks every slide of the open presentation.
const walk = page => page.evaluate(async () => {
  const next = document.querySelector('[data-present-next]'), paper = document.querySelector('#presentation-paper'), out = [];
  for (;;) {
    const body = paper.querySelector('.presentation-body')?.cloneNode(true);
    body?.querySelectorAll('sup').forEach(s => s.remove());
    out.push({ kind: paper.dataset.kind, over: paper.scrollHeight - paper.clientHeight, wide: paper.scrollWidth - paper.clientWidth,
      title: paper.querySelector('.presentation-topic,.presentation-centered h1')?.textContent || '',
      event: paper.querySelector('.presentation-event')?.textContent || '', labels: [...paper.querySelectorAll('.presentation-label')].map(p => p.textContent),
      size: body ? parseFloat(getComputedStyle(paper.querySelector('.presentation-body')).fontSize) : 0,
      words: body ? [...body.querySelectorAll('p')].map(p => p.textContent.trim()).join(' ') : '' });
    if (next.disabled) return out;
    next.click();
  }
});
// The lesson page itself says what the slides must hold: its headings, labels, explanations and verses.
const expected = (page, edition) => page.evaluate(async edition => {
  const clean = s => s.replace(/\s+/g, ' ').trim(), out = [];
  for (const el of document.querySelectorAll('#view .jesus-lesson > *')) {
    if (el.matches('h2')) out.push({ heading: clean(el.textContent), labels: [], passages: false });
    else if (el.matches('.jl-event')) out.at(-1).labels.push(clean(el.textContent));
    else if (el.matches('.quote')) {
      out.at(-1).passages = true;
      for (const a of el.querySelectorAll('a[data-ref]')) out.push({ text: clean((await verses(refFromData(a.dataset.ref), edition, 10000)).map(v => v.t).join(' ')), of: out.findLast(x => x.heading).heading });
    } else if (el.matches('p:not(.hint)')) out.push({ text: clean(el.textContent) });
  }
  return out;
}, edition);
function checkDeck(slides, want, where) {
  const bad = slides.map((s, i) => [s, i]).filter(([s]) => s.over > 1 || s.wide > 1).map(([s, i]) => `slide ${i + 1} is ${s.over}px too tall`);
  assert.deepEqual(bad.slice(0, 5), [], where);
  // Every word, in the lesson's order; a passage's slides carry the name of its event.
  let at = 0, joined = '';
  const spans = [];
  for (const s of slides) if (s.words) { spans.push([joined.length, s]); joined += s.words.replace(/\s+/g, ' ') + ' '; }
  for (const item of want.filter(x => x.text)) {
    const found = joined.indexOf(item.text, at);
    assert.ok(found >= 0, `${where}: words missing: ${item.text.slice(0, 60)}`);
    at = found + item.text.length;
    if (item.of) for (const [start, s] of spans) if (start >= found && start < at) assert.equal(s.event, item.of, `${where}: event name on ${s.title}`);
  }
  // The event is named, with its Gospels, before its first passage.
  const openings = slides.filter(s => s.kind === 'section');
  for (const item of want.filter(x => x.heading)) {
    const slide = openings.shift();
    assert.equal(slide?.title, item.heading, where + ': opening slide');
    assert.deepEqual(slide.labels, item.labels, where + ': ' + item.heading);
    if (item.passages) assert.ok(slides[slides.indexOf(slide) + 1], where);
  }
}
async function present(page, edition, where) {
  await page.locator('#present-launch').click();
  await counted(page);
  if (edition !== 'KJV') { await page.selectOption('[data-present-edition]', edition); await counted(page); }
  const slides = await walk(page);
  checkDeck(slides, await expected(page, edition), where);
  await page.locator('[data-present-close]').click();
  return slides;
}

try {
  // ---------- Present Lesson: all 52 lessons on each screen, and in each Bible edition ----------
  for (const [size, edition] of [...SCREENS.map(s => [s, 'KJV']), [[1280, 720], 'ADB'], [[1280, 720], 'BUGNA']]) {
    // The button is offered from 801 pixels wide; an 800-pixel window is one made narrower while presenting.
    const { context, page } = await open([Math.max(1024, size[0]), size[1]], '#/study');
    let total = 0, smallest = 999, tables = 999;
    for (const n of LESSONS) {
      const where = `Present Lesson ${n} at ${size.join('x')} ${edition}`;
      await lesson(page, '#/study/lesson/jesus-' + n);
      if (size[0] >= 1024) {
        const slides = await present(page, edition, where);
        total += slides.length; smallest = Math.min(smallest, ...slides.filter(s => s.size && s.kind !== 'table').map(s => s.size));
        tables = Math.min(tables, ...slides.filter(s => s.size && s.kind === 'table').map(s => s.size));
      } else {
        await page.setViewportSize({ width: 1024, height: size[1] });
        await page.locator('#present-launch').click(); await counted(page);
        await page.setViewportSize({ width: size[0], height: size[1] });
        await page.waitForTimeout(400);
        await page.evaluate(() => { const back = document.querySelector('[data-present-prev]'); while (!back.disabled) back.click(); });
        const slides = await walk(page);
        checkDeck(slides, await expected(page, edition), where);
        total += slides.length; smallest = Math.min(smallest, ...slides.filter(s => s.size && s.kind !== 'table').map(s => s.size));
        tables = Math.min(tables, ...slides.filter(s => s.size && s.kind === 'table').map(s => s.size));
        await page.locator('[data-present-close]').click();
      }
    }
    // Comparison tables are drawn smaller by design; a single very tall row may be made smaller still.
    assert.ok(smallest >= 42 && tables >= 22, `letters ${smallest}, tables ${tables}`);
    ok(`Present Lesson ${size.join('x')} ${edition}: 52 lessons, ${total} slides, none to scroll, Scripture and explanations ${Math.round(smallest)}px, tables ${Math.round(tables)}px or more`);
    await context.close();
  }

  // Other lessons and the Gospel events use the same fitting.
  {
    const { context, page } = await open([1280, 720], '#/study');
    let total = 0;
    for (const hash of ['#/study/theo/1', '#/study/theo/144', '#/study/lesson/1', '#/study/lesson/26', '#/study/lesson/daniel-9-seventy-weeks', '#/study/lesson/comparative/mormonism']) {
      await page.evaluate(hash => { location.hash = hash; }, hash);
      await page.locator('#present-launch').waitFor();
      await page.waitForTimeout(600);
      await page.locator('#present-launch').click(); await counted(page);
      const slides = await walk(page);
      assert.deepEqual(slides.map((s, i) => [i + 1, s.over]).filter(x => x[1] > 1), [], hash);
      total += slides.length;
      await page.locator('[data-present-close]').click();
    }
    ok(`other lessons and studies: ${total} slides, none to scroll`);
    await context.close();
  }

  // ---------- the projector: Preview, Live and the second window draw these slides ----------
  {
    const { context, page } = await open([1366, 768], '#/control');
    await page.waitForSelector('.fot-tabs [data-tab=lesson]');
    for (const lang of ['en', 'tl', 'ceb']) for (const size of SCREENS) {
      const result = await page.evaluate(async ([lang, width, height]) => {
        const holder = document.createElement('div'); holder.style.cssText = 'position:fixed;left:-20000px;top:0';
        const box = document.createElement('div'); box.style.cssText = `width:${width}px;height:${height}px`; holder.append(box); document.body.append(holder);
        const screen = FOTSlides.create(box, { follow: true });
        FOTSlides.setShape(FOTSlides.shapeFor(width, height));
        const bad = []; let total = 0, smallest = 999;
        for (let n = 1; n <= 52; n++) {
          const doc = await FOTLibrary.doc('jesus:' + n), deck = (await FOTContent.build({ type: 'lesson', id: 'jesus:' + n }, lang, {})).slides;
          let event = '', body = '';
          deck.forEach((slide, i) => {
            const where = `lesson ${n} slide ${i + 1}`;
            if (slide.kind === 'title' && i) event = slide.source;
            if (slide.kind === 'scripture' && !slide.footer) bad.push(where + ' has no event name');
            if (slide.kind === 'scripture') body += '\n' + slide.body;
            if (slide.kind === 'visual' || slide.kind === 'art') return;
            screen.set({ slide });
            const main = box.querySelector('.fot-main'), text = main.querySelector('.fot-body'), css = getComputedStyle(main);
            const tall = [...main.children].reduce((sum, k) => sum + k.offsetHeight, 0) + (parseFloat(css.rowGap) || 0) * (main.children.length - 1);
            if (tall > main.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom) + 1
              || (text && text.scrollHeight - text.clientHeight > parseFloat(getComputedStyle(text).fontSize) * .2)) bad.push(where + ' clipped');
            if (slide.kind === 'scripture') smallest = Math.min(smallest, parseFloat(getComputedStyle(text).fontSize));
            total++;
          });
          // Each section that reads Scripture has its opening slide, with the lesson's label.
          const opens = deck.filter((s, i) => i && s.kind === 'title'), sections = doc.sections.filter(s => s.event);
          if (opens.length !== sections.length) bad.push(`lesson ${n}: ${opens.length} event slides for ${sections.length} events`);
          else sections.forEach((s, i) => { if (lang === 'en' && (opens[i].heading !== s.heading || opens[i].body !== s.event.join('\n'))) bad.push(`lesson ${n}: wrong event slide ${s.heading}`); });
          // Every marker of the SQLite master reaches the projector.
          const marks = Object.values(JESUS_LESSONS[n - 1].events).flat().length, lines = sections.flatMap(s => s.event).length;
          if (!marks && lines || marks !== lines) bad.push(`lesson ${n}: ${lines} labels for ${marks} markers`);
          // Every verse, in the lesson's order.
          const ed = FOTContent.EDITION[lang], want = [];
          for (const s of doc.sections.flatMap(x => x.parts || [x])) for (const ref of s.refs) want.push(...(await verses(parseRef(ref), ed, 10000)).map(v => v.t));
          const flat = s => s.replace(/(^|\n)(\d+:)?\d+ /g, ' ').replace(/\s+/g, '');
          if (flat(body) !== flat(want.join(' '))) bad.push(`lesson ${n}: Scripture differs`);
        }
        screen.dispose(); holder.remove();
        return { bad: bad.slice(0, 8), total, smallest };
      }, [lang, ...size]);
      assert.deepEqual(result.bad, [], `projector ${lang} ${size.join('x')}`);
      assert.ok(result.smallest >= 60, 'Scripture letters ' + result.smallest);
      ok(`projector ${lang} ${size.join('x')}: 52 lessons, ${result.total} slides, nothing clipped, Scripture ${result.smallest}px or more`);
    }
    await context.close();
  }

  // ---------- Preview, Live Output and the separate window, five themes ----------
  {
    const { context, page } = await open([1366, 768], '#/control');
    await page.waitForSelector('.fot-tabs [data-tab=lesson]');
    const themes = await page.evaluate(() => Object.keys(THEMES));
    assert.equal(themes.length, 5);
    const [live] = await Promise.all([context.waitForEvent('page'), page.click('text=Open Live Window')]);
    await live.setViewportSize({ width: 1280, height: 720 });
    await page.waitForFunction(() => FOTShow.connected());
    await page.evaluate(async () => {
      const deck = (await FOTContent.build({ type: 'lesson', id: 'jesus:27' }, 'en', {})).slides;
      FOTShow.go(deck, deck.findIndex((s, i) => i && s.kind === 'title' && /Five thousand/.test(s.heading)), {});
    });
    await live.waitForFunction(() => /Five thousand/.test(document.querySelector('.fot-main h1')?.textContent || ''));
    assert.match(await live.locator('.fot-body').innerText(), /^Same Event — Matthew · Mark · Luke · John$/);
    await live.screenshot({ path: `${output}/event-projector-title.png` });
    await page.locator('.fot-live-panel').getByRole('button', { name: '▶', exact: true }).click();
    await live.waitForFunction(() => /Matthew 14:13/.test(document.querySelector('.fot-main h2')?.textContent || ''));
    assert.match(await live.locator('.fot-footer').innerText(), /Five thousand fed/);
    assert.match(await page.locator('.fot-live-panel .fot-footer').innerText(), /Five thousand fed/);
    await live.screenshot({ path: `${output}/event-projector-scripture.png` });
    await page.screenshot({ path: `${output}/event-control-center.png` });
    ok('the separate window and Live Output show the event slide, then its Scripture with the event name');
    await page.evaluate(() => { location.hash = '#/study/lesson/jesus-27'; });
    await lesson(page, '#/study/lesson/jesus-27');
    for (const theme of themes) {
      await page.evaluate(theme => applyTheme(theme, false), theme);
      // The label is readable: at least 4.5 to 1 against the page.
      const ratio = await page.locator('.jl-event').first().evaluate(el => {
        const lum = c => c.match(/[\d.]+/g).slice(0, 3).map(v => v / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
        const [a, b] = [lum(getComputedStyle(el).color), lum(getComputedStyle(document.body).backgroundColor)].sort((x, y) => y - x);
        return (a + .05) / (b + .05);
      });
      assert.ok(ratio >= 4.5, theme + ' label contrast ' + ratio);
      await page.locator('#present-launch').click(); await counted(page);
      const slides = await walk(page);
      assert.deepEqual(slides.filter(s => s.over > 1), [], theme);
      await page.evaluate(() => { const back = document.querySelector('[data-present-prev]'); while (!back.disabled) back.click(); });
      for (let i = 0; i < slides.findIndex(s => /Five thousand/.test(s.title)) + 1; i++) await page.locator('[data-present-next]').click();
      await page.screenshot({ path: `${output}/event-present-${theme}.png` });
      await page.locator('[data-present-close]').click();
    }
    ok(`five themes: ${themes.join(', ')}: label readable and no slide to scroll`);
    await context.close();
  }

  // ---------- phone, Teaching Mode and offline ----------
  {
    const { context, page } = await open([390, 844], '#/study/lesson/jesus-27');
    await lesson(page, '#/study/lesson/jesus-27');
    assert.equal(await page.locator('.jl-event').first().innerText(), 'Same Event — Matthew · Mark · Luke · John');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'phone scrolls sideways');
    await page.locator('.jl-event').first().scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${output}/event-phone.png` });
    ok('phone: the label is shown, nothing scrolls sideways');
    await context.close();
  }
  {
    const { context, page } = await open([1366, 768], '#/study/lesson/jesus-27');
    await lesson(page, '#/study/lesson/jesus-27');
    await page.locator('#teach-enter').click();
    await page.waitForFunction(() => Teaching.active);
    await page.locator('.jl-event').first().scrollIntoViewIfNeeded();
    assert.ok(await page.locator('.jl-event').first().isVisible());
    await page.screenshot({ path: `${output}/event-teaching.png` });
    ok('Teaching Mode: the label is shown under its heading');
    await context.close();
  }
  {
    const server = await serve(root);
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await context.newPage(); watch(page);
    await page.goto(server.url);
    // The app registers it only over https; here it is registered by hand.
    await page.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; });
    // Opened once online, under the service worker: it keeps the lesson scripts and the Bible books read.
    await page.reload();
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    await lesson(page, '#/study/lesson/jesus-27');
    await page.waitForTimeout(3000);
    await context.setOffline(true);
    await page.reload();
    await lesson(page, '#/study/lesson/jesus-27');
    assert.equal(await page.locator('.jl-event').first().innerText(), 'Same Event — Matthew · Mark · Luke · John');
    await present(page, 'KJV', 'offline lesson 27');
    ok('offline: lesson 27 and its presentation work from the saved copy');
    await context.close(); await server.close();
  }
  assert.deepEqual(errors, [], 'page errors');
} finally {
  await browser.close();
}
