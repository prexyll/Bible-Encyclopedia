// The Timeline corrections of v259 (owner decisions, 2026-12-30), in a real browser: lines that can be chosen one by one,
// pictures (types) drawn apart from prophecies, Isaiah and Jeremiah event by event, book popups in three languages, and
// nothing drawn on top of anything else at the edge of a phone.
// Run:  node tests/timeline-v259-browser.mjs      (from file://, offline)
import assert from 'node:assert/strict';
import { chromium, launchOptions, root, fileURL, frame } from './browser-support.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions), errors = [];
const start = async (lang, width, height, touch, today) => {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: !!touch, reducedMotion: 'reduce', offline: true }), page = await context.newPage();
  await context.addInitScript(lang => { if (location.protocol === 'file:') localStorage.setItem('be-lang', lang); }, lang);
  page.on('pageerror', e => errors.push(lang + ': ' + e)); if (today) await page.clock.setFixedTime(new Date(today));
  await page.goto(app + '#/time');
  await page.waitForFunction(() => laterReady(['timelineBooks', 'timelinePeople']) && document.querySelector('#chart .who')); await frame(page); return page;
};
const view = (page, from, to) => page.evaluate(async ([from, to]) => {
  const W = document.querySelector('#rows').clientWidth, G = W < 700 ? 58 : 92; TL.k = (W - G) / (toU(to) - toU(from)); TL.x = toU(from); TL.sel = null; document.querySelector('#rows').scrollTop = 0;
  document.querySelector('#layers input').dispatchEvent(new Event('change', { bubbles: true })); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
}, [from, to]);
const choose = async (page, act) => { await page.evaluate(act => { const b = document.createElement('button'); b.dataset.act = act; document.querySelector('#pbody').append(b); b.click(); }, act); await page.waitForTimeout(150); };

try {
  await Promise.all([
    // ---------- Every line can be chosen by itself ----------
    // The chart's "Today" follows the calendar and moves every line a little. 2027 is kept by name: there four lines end
    // together on a phone, and two of them were left out of the list because the distance to a sharp bend was misjudged.
    ...[[1366, 800, false, 0], [390, 844, true, 9], [390, 844, true, 9, '2027-06-01T12:00:00']].map(async ([width, height, touch, miss, today]) => {
      const page = await start('en', width, height, touch, today), wrong = []; let tapped = 0;
      for (const [from, to] of touch ? [[-1500, 40], [-1500, -700], [-760, -560], [-620, -430], [-30, 60], [90, 2090], [2030, 2100]] : [[-1500, 40], [-760, -430], [90, 2090]]) {
        await view(page, from, to);
        const acts = await page.evaluate(() => [...document.querySelectorAll('#chart .arc')].map(e => e.dataset.act));
        for (const act of acts) {
          // The place along this line that stands farthest from every other line; the finger lands a little beside it.
          const at = await page.evaluate(async ([act, miss]) => {
            const rows = document.querySelector('#rows').getBoundingClientRect(), all = [...document.querySelectorAll('#chart .arc')].map(g => ({ act: g.dataset.act, p: [...g.querySelectorAll('path[stroke]')].flatMap(p => { const n = p.getTotalLength(), m = p.getScreenCTM(); return [...Array(121)].map((_, i) => p.getPointAtLength(n * i / 120).matrixTransform(m)); }) }));
            const me = all.find(o => o.act === act); const rest = me && all.filter(o => o.act !== act).flatMap(o => o.p); let best = null; if (!me) return { gone: `${act} | ${TL.k} ${TL.x}` };
            for (const [i, q] of me.p.entries()) { if (q.x < rows.left + (miss ? 66 : 100) || q.x > rows.right - (miss ? 12 : 60)) continue; for (const s of miss ? [-miss, miss] : [0]) { const x = q.x, y = q.y + s, own = Math.min(...me.p.map(o => Math.hypot(o.x - x, o.y - y))), other = Math.min(1e9, ...rest.map(o => Math.hypot(o.x - x, o.y - y))), e = document.elementFromPoint(x, y); if (e?.closest('.atx,.endt') || [[-2, -2], [2, -2], [-2, 2], [2, 2]].some(([a, b]) => document.elementFromPoint(x + a, y + b)?.closest('.atx,.endt')) /* not on the edge of a name: a tap there chooses that name's line */ || !e?.closest('#chart') || e.closest('[data-act]:not(.arc)')) continue; if (other - own > (miss ? 4 : 7) && (!best || other - own > best.free)) best = { x, y, free: other - own }; } }
            return best;
          }, [act, miss]);
          if (!at) continue; assert.equal(at.gone, undefined, `${width} ${from}`); tapped++;
          if (touch) await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y);
          await frame(page); const got = await page.evaluate(() => TL.sel); if (got !== act.replace('pr:', '')) wrong.push(`${act} gave ${got}`);
          await page.waitForTimeout(260); // the view moves back until both ends are seen
          if (await page.locator('#panel').isVisible()) await page.locator('#pclose').click();
          await page.waitForFunction(() => document.querySelector('#chart').getAttribute('width') === String(document.querySelector('#rows').clientWidth)); await view(page, from, to);
        }
      }
      assert.deepEqual(wrong, [], width + ' wide'); assert.ok(tapped >= (touch ? 8 : 25), `${tapped} lines had room at ${width}`);
      // Two lines too close to tell apart: a list with both, never a guess.
      const close = await page.evaluate(() => { const box = document.querySelector('#rows').getBoundingClientRect(), a = [...document.querySelectorAll('#chart .arc')].map(g => { const p = g.querySelector('path[stroke]'), e = p.getPointAtLength(p.getTotalLength()).matrixTransform(p.getScreenCTM()); return { act: g.dataset.act, x: e.x, y: e.y }; }).filter(o => o.x > box.left + 70 && o.x < box.right - 70); for (const m of a) for (const n of a) if (m !== n && Math.abs(m.x - n.x) < 1) return { x: m.x, y: m.y - 6, ids: [m.act, n.act].map(s => s.slice(s.indexOf(':') + 1)) }; return null; });
      if (close) { if (touch) await page.touchscreen.tap(close.x, close.y); else await page.mouse.click(close.x, close.y); await frame(page); const got = await page.evaluate(() => [...document.querySelectorAll('#pbody .endl [data-act]')].map(b => b.dataset.act.slice(3))); for (const id of close.ids.flatMap(s => s.split(','))) assert.ok(got.includes(id), `${id} is in the list: ${got}`); assert.ok(await page.locator('#chart .arc.on').count() >= 1 && await page.locator('#chart .arc.dim').count() >= 1, 'the lines in the list stand out on the chart'); }
      await page.context().close();
    }),

    // ---------- Pictures are not prophecies; Daniel 12 and Revelation 12 on the chart ----------
    (async () => {
      const page = await start('en', 1366, 800); await page.locator('#crumbs [data-go="all"]').click(); await frame(page);
      const dash = id => page.evaluate(id => document.querySelector(`#chart .arc[data-act*="${id}"] path[stroke]`)?.getAttribute('stroke-dasharray'), id);
      assert.equal(await dash('furnace'), '1 5'); assert.equal(await dash('lions'), '1 5'); assert.equal(await dash('timeend'), '5 5'); assert.equal(await dash('weeks'), null);
      await choose(page, 'pr:furnace'); assert.match(await page.locator('#pbody').innerText(), /A picture \(type\)/); assert.doesNotMatch(await page.locator('#pbody').innerText(), /Partly fulfilled/);
      await choose(page, 'pr:timeend'); let text = await page.locator('#pbody').innerText();
      assert.match(text, /everlasting life\s+Still to come · Armageddon, no date set/); assert.match(text, /everlasting contempt\s+Still to come · Great White Throne, no date set/);
      await choose(page, 'pr:woman'); text = await page.locator('#pbody').innerText(); assert.match(text, /History that the vision looks back to · 4 BC/); assert.match(text, /looks back to · AD 33/);
      await page.locator('[data-cross="30"]').click(); await choose(page, 'pr:woman'); text = await page.locator('#pbody').innerText(); assert.match(text, /looks back to · AD 30/); assert.doesNotMatch(text, /AD 33/);
      await page.locator('#pclose').click(); await page.locator('#keyb').click(); assert.match(await page.locator('.tlkey').innerText(), /It is not a prophecy/);
      await page.evaluate(() => { location.hash = '#/prophecy'; }); await page.locator('[data-s="type"]').click(); assert.equal(await page.locator('.gallery > *').count(), 2);
      await page.context().close();
    })(),

    // ---------- Isaiah and Jeremiah, and the book popups, in each language ----------
    ...['en', 'tl', 'ceb'].map(async lang => {
      const page = await start(lang, 1366, 800), marks = () => page.locator('#chart [data-act^="be:"]').count();
      assert.equal(await marks(), 0, 'not before there is room'); let seen = 0;
      for (const [from, to] of [[-745, -640], [-640, -560]]) { await view(page, from, to); seen += await marks(); const off = await page.evaluate(() => TimelineBooks.marks().filter(m => { const g = document.querySelector(`#chart [data-act="be:${m.id}"]`); if (!g) return false; const W = document.querySelector('#rows').clientWidth, G = W < 700 ? 58 : 92; return Math.abs(new DOMMatrix(getComputedStyle(g).transform).e - (G + (toU(m.y) - TL.x) * TL.k)) > 1.5; }).map(m => m.id));
      assert.deepEqual(off, [], 'each event stands on its own year'); }
      assert.ok(seen >= 18, `${lang} ${seen}`);
      const wrong = await page.evaluate(() => TIMELINE_BOOKS.flatMap((b, i) => {
        TimelineBooks.open('book', i); const s = document.querySelector('#pbody').innerText, own = LANG === 'en' ? null : FOT_TRANSLATED['timeline-books.' + LANG], bad = [];
        if (!s.includes(bookName(i + 1))) bad.push('name'); if (i !== 17 && !s.includes(bookSpan(i))) bad.push('years'); if (!s.includes(bookYear(BOOK_DATES[i][1]))) bad.push('written');
        if (own && (/How the years are known|Written about|This is not its place|Approximate date|Established date|Disputed date|Bible survey|Scholars differ|Events in this book/.test(s) || !s.includes(own.books[i][0]))) bad.push('English words');
        return bad.map(x => `${BOOK_DATES[i][0]}: ${x}`);
      })); assert.deepEqual(wrong, [], lang);
      await choose(page, 'be:jer-field'); await page.locator('#pbody [data-verse] p, #pbody [data-verse] .v, #pbody [data-verse] sup').first().waitFor();
      assert.ok((await page.locator('#pbody h2').innerText()).length > 8); await page.locator('#pbody [data-act="book:23"]').click(); assert.ok(await page.locator('#pbody [data-act^="be:"]').count() >= 27);
      await page.context().close();
    }),

    // ---------- A phone, True Years, just after the Roman Republic began: nothing hidden behind the row names is drawn ----------
    (async () => {
      const page = await start('en', 390, 844); await page.locator('#layb').click(); await page.locator('#layers input[value="nations"]').check(); await page.locator('#layb').click(); await page.locator('[data-scale="true"]').click(); await page.waitForTimeout(100);
      for (const from of [-560, -524, -510, -300, -27, 100]) {
        await view(page, from, from + 1700);
        const over = await page.evaluate(() => { const b = [...document.querySelectorAll('#chart .bar > rect:first-of-type')].map(r => ({ id: r.parentNode.dataset.act, r: r.getBoundingClientRect() })); return b.flatMap((m, i) => b.slice(i + 1).filter(n => Math.min(m.r.right, n.r.right) - Math.max(m.r.left, n.r.left) > 1.5 && Math.min(m.r.bottom, n.r.bottom) - Math.max(m.r.top, n.r.top) > 1.5).map(n => m.id + ' × ' + n.id)); });
        assert.deepEqual(over, [], 'from ' + from);
      }
      // Lines that come from outside the screen enter at heights of their own.
      await page.locator('[data-scale="era"]').click(); await view(page, 2030, 2150);
      const tips = await page.evaluate(() => [...document.querySelectorAll('#chart .arc')].map(g => g.querySelector('path[stroke]').getAttribute('d').match(/^M([-\d.]+),([-\d.]+)/).slice(1).map(Number)).filter(p => p[0] < 70).map(p => Math.round(p[1])));
      assert.ok(tips.length > 5, String(tips.length)); assert.ok(new Set(tips).size >= tips.length - 1, tips.join()); await page.context().close();
    })(),
  ]);
  assert.deepEqual(errors, []);
  console.log('PASS: single lines chosen by mouse and touch, types drawn apart, Daniel 12 and Revelation 12, Isaiah and Jeremiah by event, 66 popups in three languages, no overlaps at the edge.');
} finally { await browser.close(); }
