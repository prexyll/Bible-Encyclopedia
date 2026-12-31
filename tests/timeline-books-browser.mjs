// Every one of the 66 Bible books opens when it is tapped on the Timeline itself, in three languages, on the first visit and
// again after lessons, the Bible Survey and a Bible chapter were visited (owner request 2026-12-30).
// Regression (v255): once lessons 103 to 129 had loaded, 43 books opened nothing.
// Run:  node tests/timeline-books-browser.mjs      (from file://, offline)
import assert from 'node:assert/strict';
import { chromium, launchOptions, root, fileURL, frame } from './browser-support.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions);
try {
  // ---------- All 66 books, tapped on the chart itself, before and after visiting lessons in the same visit ----------
  await Promise.all(['en', 'tl', 'ceb'].map(async lang => {
    const context = await browser.newContext({ viewport: { width: 1366, height: 800 }, reducedMotion: 'reduce', offline: true }), page = await context.newPage(), bad = [];
    await context.addInitScript(lang => { if (location.protocol === 'file:') localStorage.setItem('be-lang', lang); }, lang);
    page.on('pageerror', e => bad.push(String(e)));
    await page.goto(app + '#/time'); await page.locator('#chart .who').first().waitFor({ state: 'attached' });
    const tapAll = async when => {
      await page.locator('#crumbs [data-go="all"]').click(); await page.locator('#rows').evaluate(r => { r.scrollTop = 0; }); await frame(page); await frame(page);
      const wrong = [];
      for (let i = 0; i < 66; i++) {
        // On a wide screen a popup makes the chart narrower, so its rows change when it opens and closes: wait until they stand still.
        const at = await page.evaluate(async i => {
          const mark = () => document.querySelector(`#chart [data-act="book:${i}"]`), rows = document.querySelector('#rows');
          // Under a heavy load Chromium can stop giving a page animation frames (docs/v263/README.md). Say so; do not hang.
          const next = () => new Promise((done, fail) => { const t = setTimeout(() => fail(new Error('Chromium stopped giving this page animation frames (book ' + i + ')')), 30000); requestAnimationFrame(() => { clearTimeout(t); done(); }); });
          const still = async () => { let was, same = 0; for (let n = 0; same < 4 && n < 120; n++) { await next(); const now = mark().getBoundingClientRect(), key = [now.x, now.y, innerWidth - rows.clientWidth].join(); same = key === was ? same + 1 : 0; was = key; } };
          await still(); rows.scrollTop += mark().getBoundingClientRect().top - rows.getBoundingClientRect().top - rows.clientHeight / 2; await still();
          const m = mark(), b = m.getBoundingClientRect();
          for (const f of [.5, .2, .8, .1, .9]) for (const g of [.5, .3, .7]) { const x = b.x + b.width * f, y = b.y + b.height * g; if (document.elementFromPoint(x, y)?.closest('[data-act]') === m) return [x, y]; }
          return null;
        }, i);
        if (!at) { wrong.push(i + ' cannot be tapped'); continue; }
        await page.mouse.click(...at); await page.locator('#panel').waitFor();
        const got = await page.evaluate(i => ({ title: document.querySelector('#pbody h2')?.textContent || '', names: [BOOK_DATES[i][0], bookName(i + 1)], read: !!document.querySelector(`#pbody a[href^="#/bible/"], #pbody [data-act^="read:"]`) }), i);
        if (!got.names.some(n => got.title.includes(n)) || !got.read) wrong.push(i + ' ' + JSON.stringify(got));
        await page.locator('#pclose').click();
      }
      assert.deepEqual(wrong, [], `${lang}, ${when}`);
    };
    await tapAll('first visit');
    for (const place of ['#/study/lesson/12', '#/study/lesson/90', '#/study/lesson/110', '#/study/lesson/129', '#/study/lesson/seven-feasts', '#/survey/1', '#/bible/MAT/5']) {
      await page.evaluate(h => { location.hash = h; }, place); await page.waitForTimeout(350);
    }
    assert.equal(await page.evaluate(() => laterReady(['curriculum'])), true, 'the later lessons have loaded');
    await page.evaluate(() => { location.hash = '#/time'; }); await page.locator('#chart .who').first().waitFor({ state: 'attached' });
    await tapAll('after lessons'); assert.deepEqual(bad, []); await context.close();
  }));
  console.log('PASS: all 66 books open from the Timeline, first and after visiting lessons, in English, Tagalog and Cebuano.');
} finally { await browser.close(); }
