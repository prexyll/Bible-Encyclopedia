// The projector window (v217): the text takes the shape of the second screen and is as large as it allows;
// long text goes on more slides; nothing is clipped, lost, stretched or scrolled.
// Run from the repository folder: node tests/projector-text-browser.mjs   (needs Playwright and Chromium)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium, root, output, fileURL, serve, launchOptions } from './browser-support.mjs';

fs.mkdirSync(output, { recursive: true });
// 4:3, 16:9, 16:10 and ultrawide; low and high resolution.
const SCREENS = [[800, 600], [1024, 768], [1280, 720], [1920, 1080], [1280, 800], [1920, 1200], [2560, 1080], [3840, 2160], [3840, 1080]];
// The full Chromium build: the small headless one cannot make the projector window full screen.
const browser = await chromium.launch({ channel: 'chromium', ...launchOptions });
const errors = [];
const ok = text => console.log('PASS', text);
async function control(context, url) {
  const page = await context.newPage();
  await page.goto(url);
  await page.waitForSelector('.fot-tabs [data-tab=lesson]');
  return page;
}
async function open() {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await context.addInitScript(() => Object.defineProperty(window, 'Translator', { value: undefined }));
  context.on('page', p => { p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && errors.push(m.text())); });
  return context;
}
async function projector(context, page, size) {
  const [live] = await Promise.all([context.waitForEvent('page'), page.click('text=Open Live Window')]);
  if (size) await live.setViewportSize({ width: size[0], height: size[1] });
  await live.waitForSelector('.fot-main');
  await page.waitForFunction(() => FOTShow.connected());
  return live;
}
// What the projector window is showing now, and whether any of it is cut off.
const shown = live => live.evaluate(async () => {
  await document.fonts.ready;
  const main = document.querySelector('.fot-main'), canvas = document.querySelector('.fot-canvas'), body = main.querySelector('.fot-body');
  const css = getComputedStyle(main), px = n => n ? parseFloat(getComputedStyle(n).fontSize) : null;
  const scale = canvas.getBoundingClientRect().width / canvas.offsetWidth, box = canvas.getBoundingClientRect();
  const inside = [...main.children].filter(n => !n.matches('.fot-visual-slide,.fot-media-fill')).every(n => {
    const r = n.getBoundingClientRect();
    return r.top >= box.top + parseFloat(css.paddingTop) * scale - 2 && r.bottom <= box.bottom - parseFloat(css.paddingBottom) * scale + 2 && r.left >= box.left - 1 && r.right <= box.right + 1;
  });
  return { kind: [...main.classList].find(c => c.startsWith('fot-kind-'))?.slice(9), heading: main.querySelector('h1,h2')?.textContent || '', text: body?.textContent ?? '',
    body: px(body), title: px(main.querySelector('h1,h2')), table: px(main.querySelector('.fot-table')), scale,
    clipped: !inside || (body ? body.scrollHeight - body.clientHeight > px(body) * .2 || body.scrollWidth > body.clientWidth + 1 : false),
    scrolls: document.documentElement.scrollWidth > innerWidth + 1 || document.documentElement.scrollHeight > innerHeight + 1,
    covers: [Math.round(box.width), Math.round(box.height), innerWidth, innerHeight] };
});

try {
  const context = await open(), page = await control(context, fileURL(root) + '#/control');

  // ---------- every lesson, step, study and hymn, divided for each shape of screen ----------
  const sweep = shape => page.evaluate(async ([name, width, height, zoom, every]) => {
    await loadLater(['curriculum', 'theology', 'visuals', 'hymnal']);
    const holder = document.createElement('div');
    holder.style.cssText = 'position:fixed;left:-20000px;top:0';
    const box = document.createElement('div'); box.style.cssText = `width:${width}px;height:${height}px`; holder.append(box); document.body.append(holder);
    const screen = FOTSlides.create(box, { follow: true });
    FOTSlides.setShape(FOTSlides.shapeFor(width, height, zoom));
    const squeeze = s => String(s).replace(/[^\S\n]+/g, ' ').trim();
    const some = list => list.filter((_, i) => i % every === 0);
    const ids = [...some(LESSONS.map(l => 'lesson:' + l[0])), ...Array.from({ length: 14 }, (_, i) => 'disciple:' + (i + 1)),
      ...some(Array.from({ length: 52 }, (_, i) => 'jesus:' + (i + 1))), 'gospel:five', 'gospel:standards', 'theology:144'];
    const out = { name, decks: 0, hymns: 0, slides: 0, smallest: {}, bad: [] };
    const check = (slide, where) => {
      screen.set({ slide, zoom });
      const main = box.querySelector('.fot-main'), body = main.querySelector('.fot-body'), table = main.querySelector('.fot-table');
      if (!body && !table) return;
      out.slides++;
      const size = parseFloat(getComputedStyle(body || table).fontSize);
      if (slide.kind !== 'title') out.smallest[slide.kind] = Math.min(out.smallest[slide.kind] ?? 999, size);
      const css = getComputedStyle(main), room = main.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom);
      const tall = [...main.children].reduce((n, k) => n + k.offsetHeight, 0) + (parseFloat(css.rowGap) || 0) * (main.children.length - 1);
      if (tall > room + 1 || (body && (body.scrollHeight - body.clientHeight > size * .2 || body.scrollWidth > body.clientWidth + 1)) || (table && table.offsetWidth > main.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight) + 1))
        out.bad.push(`${where} clipped`);
      // Since v267 a bold, italic or underlined word is shown so; its marks (**, ~~, __) are never seen on a slide.
      if (body && body.textContent !== (slide.marks ? slide.body.replace(/\*\*|~~|__/g, '') : slide.body)) out.bad.push(`${where} text changed`);
      if (slide.marks && /\*\*|~~|__/.test(slide.body || '') && !body.querySelector('strong,em,u')) out.bad.push(`${where} lost its bold, italic or underlined words`);
    };
    for (const id of ids) {
      let deck;
      try { deck = await FOTContent.build({ type: 'lesson', id }, 'en', {}); } catch (e) { out.bad.push(id + ': ' + e.message); continue; }
      out.decks++;
      // Every word of every explanation is on some slide, in order, with the writer's line breaks.
      const doc = await FOTLibrary.doc(id);
      for (const section of doc.sections.flatMap(x => x.parts || [x])) {
        const source = section.rows ? section.intro : section.text;
        if (!source || section.art || section.visual) continue;
        const flat = squeeze(source).replace(/\s+/g, ' ');
        let at = 0;
        for (const part of FOTSlides.textPages(section.heading || '', source, 'A long lesson title that is also shown')) {
          if (!squeeze(source).includes(squeeze(part))) out.bad.push(`${id}: line breaks changed: ${part.slice(0, 60)}`);
          const piece = squeeze(part).replace(/\s+/g, ' '), next = flat.indexOf(piece, at);
          if (next < 0 || flat.slice(at, next).trim()) out.bad.push(`${id}: words lost or out of order before: ${part.slice(0, 60)}`);
          at = next + piece.length;
        }
        if (flat.slice(at).trim()) out.bad.push(`${id}: words lost at the end: ${flat.slice(at, at + 60)}`);
      }
      deck.slides.forEach((slide, i) => { if (slide.kind !== 'visual' && slide.kind !== 'art') check(slide, `${id} slide ${i}`); });
    }
    for (const h of some(FOT_ENGLISH_HYMNS)) {
      const deck = await FOTContent.build({ type: 'hymn', collection: 'en', number: h.number }, 'en', { hymn: () => h });
      out.hymns++;
      const words = deck.slides.slice(1).map(s => s.body).join('\n'), source = h.order.map(i => h.parts[i][1]).join('\n');
      if (words !== source) out.bad.push('hymn ' + h.number + ' words or lines differ');
      deck.slides.forEach((slide, i) => check(slide, `hymn ${h.number} slide ${i}`));
    }
    // Drawings and charts keep their own proportions on every shape.
    for (const v of FOT_VISUALS) {
      screen.set({ slide: { kind: 'visual', visual: v.id, lang: 'en' }, zoom });
      const svg = box.querySelector('.fot-visual-slide>svg'), m = svg.getScreenCTM(), r = svg.getBoundingClientRect(), outer = box.getBoundingClientRect();
      if (Math.abs(m.a - m.d) > .001) out.bad.push('drawing ' + v.id + ' stretched');
      if (r.width > outer.width + 1 || r.height > outer.height + 1) out.bad.push('drawing ' + v.id + ' too big');
    }
    screen.dispose(); holder.remove(); FOTSlides.setShape(FOTSlides.shapeFor(1280, 720));
    out.badCount = out.bad.length; out.bad = out.bad.slice(0, 8);
    return out;
  }, shape);
  for (const shape of [['16:9', 1920, 1080, 1, 1], ['4:3', 1024, 768, 1, 1], ['16:10', 1920, 1200, 1, 3], ['ultrawide 21:9', 2560, 1080, 1, 3],
    ['very wide 32:9', 3840, 1080, 1, 4], ['small 800x600', 800, 600, 1, 4], ['16:9 at A+ 140%', 1920, 1080, 1.4, 3], ['16:9 at A- 70%', 1920, 1080, .7, 4]]) {
    const r = await sweep(shape);
    console.log(JSON.stringify(r));
    assert.ok(r.smallest.table >= 34, r.name + ' table ' + r.smallest.table);
    assert.deepEqual(r.bad, [], r.name);
    assert.ok(r.smallest.text >= 54, r.name + ' teaching text ' + r.smallest.text);
    assert.ok(r.smallest.scripture >= 60, r.name + ' Scripture ' + r.smallest.scripture);
    ok(`${r.name}: ${r.decks} lessons and studies and ${r.hymns} hymns, ${r.slides} text slides, every drawing; nothing clipped, lost or stretched`);
  }

  // ---------- the real second window ----------
  const requests = [['verse', { type: 'bible', edition: 'KJV', ref: { b: 43, c: 3, v: 16, c2: 3, v2: 18 } }], ['long-passage', { type: 'bible', edition: 'KJV', ref: { b: 17, c: 8, v: 9, c2: 8, v2: 11 } }],
    ['new-believers', { type: 'lesson', id: 'disciple:2' }], ['jesus', { type: 'lesson', id: 'jesus:21' }], ['lesson', { type: 'lesson', id: 'lesson:26' }], ['hymn', { type: 'hymn', collection: 'en' }]];
  // Go Live from the Control Center itself, so it knows how to divide the text again.
  const goLive = async request => {
    await page.evaluate(async request => {
      await loadLater(['hymnal']);
      const hymn = request.type === 'hymn' ? FOT_ENGLISH_HYMNS[0] : null;
      const build = async () => (await FOTContent.build({ ...request, ...(hymn ? { number: hymn.number } : {}) }, 'en', { hymn: () => hymn })).slides;
      FOTShow.go(await build(), 0, { rebuild: build });
    }, request);
  };
  const next = page.locator('.fot-live-panel').getByRole('button', { name: '▶', exact: true });
  const back = page.locator('.fot-live-panel').getByRole('button', { name: '◀', exact: true });
  const now = () => page.evaluate(() => ({ index: FOTShow.live.index, total: FOTShow.live.deck.length, marks: !!FOTShow.live.deck[FOTShow.live.index].marks, body: FOTShow.live.deck[FOTShow.live.index].body || '', kind: FOTShow.live.deck[FOTShow.live.index].kind,
    shape: FOTSlides.shape(), words: FOTShow.live.deck.map(s => s.body || '').join('').replace(/\s/g, '') }));
  // The window shows the slide the Control Center says is Live, in the same shape.
  const settled = async live => {
    for (let tries = 0; ; tries++) {
      const want = await now();
      // A slide with marks (**, ~~, __) shows the words without them, and with at least one word bold, italic or underlined.
      const words = want.marks ? want.body.replace(/\*\*|~~|__/g, '') : want.body, marked = want.marks && words !== want.body;
      const got = await live.evaluate(() => ({ body: document.querySelector('.fot-main .fot-body')?.textContent || '', shown: !!document.querySelector('.fot-main .fot-body :is(strong, em, u)'), kind: [...document.querySelector('.fot-main').classList].find(c => c.startsWith('fot-kind-'))?.slice(9),
        width: parseFloat(document.querySelector('.fot-canvas').style.width), height: parseFloat(document.querySelector('.fot-canvas').style.height) }));
      if (got.kind === want.kind && (want.kind === 'visual' || want.kind === 'art' || got.body === words && (!marked || got.shown)) && got.width === want.shape.width && got.height === want.shape.height) return want;
      assert.ok(tries < 100, 'the window did not settle: ' + JSON.stringify({ got, want: { ...want, words: undefined } }));
      await live.waitForTimeout(100);
    }
  };
  const good = async (live, where) => {
    const s = await shown(live);
    assert.ok(!s.clipped && !s.scrolls, `${where}: clipped or scrolls ${JSON.stringify(s)}`);
    if (s.kind === 'text') assert.ok(s.body >= 54, `${where}: ${s.body}`);
    if (s.kind === 'scripture') assert.ok(s.body >= 60 && s.title >= 36, `${where}: ${s.body}`);
    return s;
  };
  const sizes = [];
  for (const size of SCREENS) {
    const live = await projector(context, page, size), name = size.join('x');
    for (const [label, request] of requests) {
      await goLive(request);
      await page.waitForTimeout(400);
      let at = await settled(live);
      const count = Math.min(at.total, ['1024x768', '1920x1080', '2560x1080'].includes(name) ? 14 : 4);
      for (let i = 0; i < count; i++) {
        at = await settled(live);
        const s = await good(live, `${name} ${label} slide ${i}`);
        if (i === 1 && (label === 'new-believers' || label === 'verse')) sizes.push([name, label, Math.round(s.body * s.scale)]);
        if (i === 1 && ['new-believers', 'hymn'].includes(label) || i === 0 && label === 'verse') await live.screenshot({ path: `${output}/projector-${label}-${name}.png` });
        if (i < count - 1) await next.click();
      }
      if (count > 1) { await back.click(); await settled(live); }
    }
    // The picture fills the screen: no bands on any shape of projector.
    const s = await shown(live);
    assert.ok(Math.abs(s.covers[0] - size[0]) <= 2 && Math.abs(s.covers[1] - size[1]) <= 2, `${name}: slide is ${s.covers}`);
    // A drawing is as large as the screen allows and keeps its proportions.
    await page.evaluate(() => FOTShow.go([{ kind: 'visual', visual: 50, lang: 'en' }], 0));
    await live.waitForSelector('.fot-visual-slide svg');
    const drawing = await live.evaluate(() => { const svg = document.querySelector('.fot-visual-slide>svg'), m = svg.getScreenCTM(); return { a: m.a, d: m.d, w: m.a * 960, h: m.d * 540 }; });
    assert.ok(Math.abs(drawing.a - drawing.d) < .001 && (Math.abs(drawing.w - size[0]) <= 2 || Math.abs(drawing.h - size[1]) <= 2), `${name}: drawing ${JSON.stringify(drawing)}`);
    await live.screenshot({ path: `${output}/projector-drawing-${name}.png` });
    // An announcement takes the bottom of the screen; the words move up and stay whole.
    await goLive(requests[2][1]); await page.waitForTimeout(400); await settled(live);
    await next.click(); await settled(live);
    await page.evaluate(() => FOTShow.setAlert('Potluck after the service'));
    await live.waitForSelector('.fot-alert:not([hidden])');
    const covered = await live.evaluate(() => { const b = document.querySelector('.fot-body'); return b.getBoundingClientRect().bottom > document.querySelector('.fot-alert').getBoundingClientRect().top + 1 || b.scrollHeight - b.clientHeight > parseFloat(getComputedStyle(b).fontSize) * .2; });
    assert.equal(covered, false, name + ': announcement covers the words');
    await page.evaluate(() => FOTShow.clearAlert());
    await live.getByRole('button', { name: 'Fullscreen' }).click();
    await live.waitForFunction(() => document.fullscreenElement);
    await page.waitForTimeout(500); await settled(live); await good(live, name + ' full screen');
    await live.close();
    ok(`window ${name}: verses, lessons, New Believers, Jesus lesson, hymn, drawing, announcement, full screen`);
  }
  console.log('letters on screen (px): ' + JSON.stringify(sizes));

  // ---------- the window moves to another screen, changes size, and A- / A+ ----------
  {
    const live = await projector(context, page, [1920, 1080]);
    await goLive(requests[2][1]); await page.waitForTimeout(400); await settled(live);
    for (let i = 0; i < 6; i++) { await next.click(); await settled(live); }
    const start = await now(), words = start.words;
    const place = s => s.words.indexOf(s.body.replace(/\s/g, ''));
    for (const size of [[1024, 768], [2560, 1080], [800, 600], [1920, 1200], [1920, 1080]]) {
      await live.setViewportSize({ width: size[0], height: size[1] });
      await page.waitForTimeout(600);
      const s = await settled(live);
      await good(live, 'resized to ' + size.join('x'));
      assert.equal(s.words, words, 'no words lost or added by dividing again');
      assert.ok(Math.abs(place(s) - place(start)) < 700, `kept the place: ${place(start)} → ${place(s)}`);
    }
    ok('moving and resizing the window: divided again at once, same words, same place');
    const letters = async () => (await shown(live)).body * (await shown(live)).scale;
    const normal = await letters(), counts = [(await now()).total];
    for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'A+', exact: true }).click();
    await page.waitForTimeout(600); await settled(live); await good(live, 'A+ 140%');
    const larger = await letters(); counts.push((await now()).total);
    assert.ok(larger > normal * 1.2 && counts[1] > counts[0], `A+ ${normal} → ${larger}, ${counts}`);
    assert.equal(await page.getByRole('button', { name: 'A+', exact: true }).isDisabled(), true);
    await live.mouse.move(10, 10);
    for (let i = 0; i < 7; i++) await live.getByRole('button', { name: 'A−' }).click();
    await page.waitForTimeout(700); await settled(live); await good(live, 'A- 70%');
    assert.ok(await letters() < normal, 'A- makes the letters smaller');
    assert.match(await page.locator('.fot-live-panel').innerText(), /70%/);
    for (let i = 0; i < 3; i++) await live.getByRole('button', { name: 'A+' }).click();
    await page.waitForTimeout(700); await settled(live);
    assert.equal(await page.evaluate(() => FOTShow.live.zoom), 1);
    assert.equal((await now()).words, words);
    // The setting is remembered, and Preview has it before a projector is opened.
    await page.getByRole('button', { name: 'A+', exact: true }).click();
    await page.reload(); await page.waitForSelector('.fot-tabs [data-tab=lesson]');
    assert.deepEqual(await page.evaluate(() => [FOTShow.live.zoom, FOTSlides.shape().width]), [1.1, 1164]);
    await page.getByRole('button', { name: 'A−', exact: true }).click();
    await page.waitForTimeout(500);
    ok(`A− / A+ in the Control Center and on the projector: ${counts[0]} slides at 100%, ${counts[1]} at 140%, nothing clipped`);
    await live.close();
  }

  // ---------- five themes: the slide keeps its size and colours ----------
  const themes = await page.evaluate(() => Object.keys(THEMES));
  assert.equal(themes.length, 5);
  const live = await projector(context, page, [1280, 720]);
  for (const theme of themes) {
    await page.evaluate(async t => { applyTheme(t, false); const d = await FOTContent.build({ type: 'lesson', id: 'disciple:2' }, 'en', {}); FOTShow.go(d.slides, 1); }, theme);
    await live.waitForSelector('.fot-kind-text');
    const s = await shown(live);
    assert.ok(!s.clipped && s.body >= 60, theme + ' ' + JSON.stringify(s));
  }
  ok('five themes: ' + themes.join(', '));
  // The operator's Preview is the same size on screen as before; it shows the slide in small.
  await page.evaluate(() => FOTSlides.setShape(FOTSlides.shapeFor(1280, 720)));
  const preview = await page.evaluate(() => { const f = document.querySelector('.fot-frame').getBoundingClientRect(); return [f.width, f.height, parseFloat(getComputedStyle(document.querySelector('.fot-tabs button')).fontSize)]; });
  // Sizes on main (v215) in a 1366×768 window: Preview 458×302, the Live Output picture 458×247, tabs 14px.
  const panel = await page.evaluate(() => [...document.querySelectorAll('.fot-frame')].map(f => Math.round(f.getBoundingClientRect().height)));
  assert.deepEqual([Math.round(preview[0]), Math.round(preview[1]), preview[2], panel[1]], [458, 302, 14, 247], 'Control Center is not enlarged or squeezed');
  ok('Preview, the Live Output picture and the Control Center lettering are the same size as on main');
  await context.close();

  // ---------- offline: the installed web app after one use ----------
  const server = await serve(root), web = await open(), start = server.url + 'index.html';
  const first = await control(web, start + '#/control');
  await first.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; });
  await first.reload(); await first.waitForSelector('.fot-tabs [data-tab=lesson]');
  const once = await projector(web, first);
  // Bible books are saved as they are first read, so the lessons are opened once while online.
  await first.evaluate(async () => { for (const id of ['jesus:1', 'disciple:2']) { const d = await FOTContent.build({ type: 'lesson', id }, 'en', {}); FOTShow.go(d.slides, 1); } });
  await once.close();
  await server.close(); errors.length = 0; await web.setOffline(true);
  await first.reload(); await first.waitForSelector('.fot-tabs [data-tab=lesson]');
  const offline = await projector(web, first, [1920, 1080]);
  for (const id of ['jesus:1', 'disciple:2']) {
    await first.evaluate(async id => { const d = await FOTContent.build({ type: 'lesson', id }, 'en', {}); FOTShow.go(d.slides, 1); }, id);
    await offline.waitForSelector('.fot-kind-text');
    const s = await shown(offline);
    assert.ok(!s.clipped && s.body >= 60, JSON.stringify(s));
    assert.ok(await offline.evaluate(() => document.fonts.check('60px "FOT Sans"')), 'the app’s own letters offline');
  }
  ok('offline: the projector window opens with the large letters');
  await web.close();

  assert.deepEqual(errors.filter(e => !/Failed to load resource/.test(e)), []);
  ok('no errors');
} finally {
  await browser.close();
}
