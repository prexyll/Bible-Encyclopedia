// The six menus (owner, 2026-12-27): Home, Bible, Timeline, Study, Teach, About. Nothing in the header lies over
// anything else, every menu and section page answers a tap, and Back stays on the right, in all three languages.
// The old header drew the menu over the search box and language buttons on a sideways phone.
// Run:  node tests/navigation-browser.mjs
import assert from 'node:assert/strict';
import {chromium, launchOptions, root, fileURL} from './browser-support.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions);
const SIZES = [[320, 568], [390, 844], [568, 320], [667, 375], [844, 390], [768, 1024], [1024, 768], [1920, 1080]];
const MENUS = ['home', 'bible', 'time', 'study', 'teach', 'about'];
const SECTIONS = {bible: ['bible', 'links', 'survey', 'gospel', 'reading'], time: ['time', 'prophecy', 'story', 'dispensations', 'end', 'map']};
const faults = () => {
  const shown = [...document.querySelectorAll('#top a, #top button, #top input')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && !e.closest('[hidden]'); });
  const name = e => e.id || e.textContent.trim().slice(0, 20), out = [];
  shown.forEach((a, i) => {
    const r = a.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push('off screen: ' + name(a));
    if (hit && !a.contains(hit)) out.push('covered: ' + name(a));
    for (const b of shown.slice(i + 1)) {
      const s = b.getBoundingClientRect();
      if (Math.min(r.right, s.right) - Math.max(r.left, s.left) > 1 && Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top) > 1) out.push(`overlap: ${name(a)} / ${name(b)}`);
    }
  });
  const back = document.querySelector('#back');
  if (!back.hidden) {
    const r = back.getBoundingClientRect();
    if (shown.some(x => x !== back && !x.closest('#nav') && x.getBoundingClientRect().left >= r.right - 1 && Math.abs(x.getBoundingClientRect().top - r.top) < 20)) out.push('Back is not on the right');
  }
  return out;
};
try {
  for (const lang of ['en', 'tl', 'ceb']) for (const [width, height] of SIZES) {
    const touch = width <= 1024, label = `${lang} ${width}x${height}`;
    const context = await browser.newContext({viewport: {width, height}, hasTouch: touch, isMobile: touch && Math.min(width, height) < 700, reducedMotion: 'reduce'});
    await context.addInitScript(l => { try { localStorage.setItem('be-lang', l); } catch {} }, lang);
    const page = await context.newPage(), press = s => touch ? page.locator(s).tap() : page.locator(s).click();
    const at = async hash => { await page.waitForFunction(h => location.hash === h || location.hash.startsWith(h + '/'), hash); };
    const clean = async where => assert.deepEqual(await page.evaluate(faults), [], `${label} ${where}`);
    await page.goto(app + '#/about'); await page.locator('#view h1').waitFor();
    for (const menu of MENUS) {
      await press(`#nav a[data-to="${menu}"]`); await at('#/' + menu);
      await page.locator(`#nav a[data-to="${menu}"][aria-current="page"]`).waitFor();
      if (SECTIONS[menu]) await page.locator('#subtoggle').waitFor();
      await clean(menu);
    }
    for (const [menu, pages] of Object.entries(SECTIONS)) for (const to of pages) {
      await press(`#nav a[data-to="${menu}"]`); await at('#/' + menu);
      await press('#subtoggle'); await clean(menu + ' list open');
      await press(`#sublist a[href="#/${to}"]`); await at('#/' + to);
      await page.locator(`#nav a[data-to="${menu}"][aria-current="page"]`).waitFor();
    }
    for (const to of ['control', 'print', 'hymnal']) {
      await press('#nav a[data-to="teach"]'); await at('#/teach');
      await press(`#view a[href="#/${to}"]`); await at('#/' + to); await clean(to);
    }
    await press('#back'); await at('#/teach');
    await press('#theme-toggle');
    for (const theme of ['olive', 'navy', 'burgundy', 'white', 'classic']) {
      const choice = page.locator(`[data-theme-choice="${theme}"]`);
      await choice.scrollIntoViewIfNeeded(); await (touch ? choice.tap() : choice.click());
      assert.equal(await page.locator('html').getAttribute('data-theme'), theme, label);
      if (await page.locator('#theme-menu').isHidden()) await press('#theme-toggle');
    }
    await context.close();
    console.log('PASS ' + label);
  }
} finally { await browser.close(); }
