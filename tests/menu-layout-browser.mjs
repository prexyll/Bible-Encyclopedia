// Teach entries and Study group headings (owner, 2026-12-28): a 32px icon column, then the words 12-16px after it, all
// starting at one line down the left, with the arrow at the far right. The words used to float to the middle of the row.
// Run:  node tests/menu-layout-browser.mjs
import assert from 'node:assert/strict';
import {chromium, launchOptions, root, fileURL} from './browser-support.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions);
// Where the icon column, the words and the arrow of each row sit, measured inside the row.
const rows = (page, selector) => page.evaluate(s => [...document.querySelectorAll(s)].map(row => {
  const text = node => { const r = document.createRange(); r.selectNodeContents(node); return r.getBoundingClientRect(); };
  const box = row.getBoundingClientRect(), style = getComputedStyle(row), start = box.left + parseFloat(style.paddingLeft);
  const icon = parseFloat(getComputedStyle(row, '::before').width), title = row.querySelector('b'), small = row.querySelector('small'), arrow = row.querySelector('.section-link-arrow');
  const words = title ? text(title).left : text(row).left;
  return {icon, gap: Math.round(words - start - icon), words: Math.round(words - box.left), small: small ? Math.round(text(small).left - box.left) : null,
    arrow: arrow ? Math.round(box.right - parseFloat(style.paddingRight) - arrow.getBoundingClientRect().right) : null};
}), selector);
try {
  for (const [width, height] of [[1366, 768], [390, 844], [320, 568], [844, 390]]) for (const lang of ['en', 'tl', 'ceb']) {
    const context = await browser.newContext({viewport: {width, height}, hasTouch: width < 1000, isMobile: width < 700});
    await context.addInitScript(l => { try { localStorage.setItem('be-lang', l); } catch {} }, lang);
    const page = await context.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    for (const [hash, selector, count] of [['#/teach', '#view .section-links>.section-link[href="#/control"], #view .section-links>.section-link[href="#/print"], #view .section-links>.section-link[href="#/hymnal"], #view .section-links>.section-link[href="#/teach/children"]', 4], ['#/study', '.study-groups h2', 5]]) {
      await page.goto(app + hash); await page.locator(selector).first().waitFor();
      await page.waitForFunction(q => document.fonts.status === 'loaded' && [...document.querySelectorAll('link[rel=stylesheet]')].every(l => l.sheet) && getComputedStyle(document.querySelector(q), '::before').content !== 'none', selector);
      for (const theme of ['olive', 'navy', 'burgundy', 'white', 'classic']) {
        await page.evaluate(n => { document.documentElement.dataset.theme = n; }, theme);
        const seen = await rows(page, selector), where = `${lang} ${width}x${height} ${theme} ${hash} ${JSON.stringify(seen)}`;
        assert.equal(seen.length, count, where);
        for (const r of seen) {
          assert.equal(r.icon, 32, 'icon column: ' + where);
          assert.ok(r.gap >= 12 && r.gap <= 16, 'gap: ' + where);
          assert.equal(r.words, seen[0].words, 'titles start together: ' + where);
          if (r.small !== null) assert.equal(r.small, r.words, 'description under its title: ' + where);
          if (r.arrow !== null) assert.ok(Math.abs(r.arrow) <= 1, 'arrow at the right: ' + where);
        }
      }
    }
    assert.deepEqual(errors, []);
    await context.close();
    console.log(`PASS ${lang} ${width}x${height}`);
  }
} finally { await browser.close(); }
