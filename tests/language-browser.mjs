// The controls, buttons, labels and menus in Tagalog and Cebuano (owner, v241). Scripture stays as each Bible has
// it, English stays English, and changing the language back and forth leaves nothing behind.
// Run:  node tests/language-browser.mjs
import assert from 'node:assert/strict';
import {chromium, launchOptions, root, fileURL, chooseLanguage} from './browser-support.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions);
const EXPECT = {
  tl: {buttons: ['Salaysay', 'Mapa', 'Pantay', 'Tunay', 'Krus AD 33', 'Hanay', 'Gabay', 'I-reset'],
    zoom: 'Liitan ang tanaw', era: 'Paglalang · Mga Patriarka', layer: 'Di-nakikitang mundo', filter: ['Lahat', 'Mesiyas'], links: 'Ipakita ang lahat ng aklat'},
  ceb: {buttons: ['Istorya', 'Mapa', 'Parehas', 'Tinuod', 'Krus AD 33', 'Laray', 'Giya', 'I-reset'],
    zoom: 'Gamyi ang panan-aw', era: 'Paglalang · Mga Patriarka', layer: 'Dili makita nga kalibotan', filter: ['Tanan', 'Mesiyas'], links: 'Ipakita ang tanang basahon'}
};
const ENGLISH = ['Bible story', 'Map', 'Even eras', 'True years', 'Cross AD 33', 'Layers', 'Legend', 'Reset'];

try {
  const context = await browser.newContext({viewport: {width: 1366, height: 800}, reducedMotion: 'reduce', offline: true});
  await context.addInitScript(() => { try { localStorage.setItem('be-new', '0'); } catch {} });
  const page = await context.newPage();
  await page.goto(app + '#/time');
  const bar = () => page.locator('.tools').evaluate(t => ['.btn.main', '#mapb', '[data-scale="era"]', '[data-scale="true"]', '[data-cross="33"]', '#layb', '#keyb', '#zr'].map(s => t.querySelector(s).textContent));
  const speak = lang => chooseLanguage(page, lang);
  const go = hash => page.evaluate(h => { location.hash = h; }, hash);
  const has = (selector, text) => page.locator(selector, {hasText: text}).first().waitFor({state: 'attached', timeout: 5000});
  await page.locator('#chart .chap').first().waitFor({state: 'attached'});
  assert.deepEqual(await bar(), ENGLISH);
  // The link numbers are added after the words, in two steps, when their two large files arrive. Until both are in, the page is
  // marked with data-wait: wait for the end of it before each comparison (v267: read too early, 6 links instead of 21).
  const LINKS = '#text:not([data-wait]) #v16 .xn';
  const englishVerse = await (async () => { await go('#/bible/43/3'); await page.locator(LINKS).waitFor(); return page.locator('#v16').textContent(); })();

  for (const lang of ['tl', 'ceb', 'tl']) {
    const e = EXPECT[lang], say = m => `${m} (${lang})`;
    await go('#/time');
    await speak(lang);
    await has('#layb', e.buttons[5]);
    assert.deepEqual(await bar(), e.buttons, say('Timeline toolbar'));
    assert.equal(await page.locator('#zo').getAttribute('aria-label'), e.zoom, say('zoom button name'));
    await has('#chart, #head', e.era);
    await has('#layers label', e.layer);
    await go('#/prophecy');
    for (const word of e.filter) await has('.filters button', word);
    await go('#/links');
    await has('#view button, #view .btn', e.links);
    await go('#/bible/43/3');
    await page.locator('#v16').waitFor();
    assert.notEqual(await page.locator('#v16').textContent(), englishVerse, say('the verse is that language’s own Bible'));
  }
  // Back to English: every label is English again, the header's too, and the verse is as before.
  await go('#/time');
  await speak('en');
  await has('#layb', 'Layers');
  assert.deepEqual(await bar(), ENGLISH);
  assert.equal(await page.locator('#zo').getAttribute('aria-label'), 'Zoom out');
  assert.equal(await page.locator('#theme-toggle').getAttribute('title'), 'Color theme');
  assert.equal(await page.locator('#langs').getAttribute('aria-label'), 'Language');
  await go('#/bible/43/3');
  await page.locator(LINKS).waitFor();
  assert.equal(await page.locator('#v16').textContent(), englishVerse, 'the English verse is unchanged');
  await context.close();
  // No toolbar button is pushed off a phone's screen by the Legend button or by longer words, upright or sideways.
  for (const [width, height] of [[360, 780], [390, 780], [667, 375], [740, 360], [844, 390]]) {
    for (const lang of ['en', 'tl', 'ceb']) {
      const phone = await browser.newContext({viewport: {width, height}, isMobile: true, hasTouch: true, reducedMotion: 'reduce', offline: true});
      await phone.addInitScript(l => { try { localStorage.setItem('be-lang', l); localStorage.setItem('be-new', '0'); } catch {} }, lang);
      const small = await phone.newPage();
      await small.goto(app + '#/time');
      await small.locator('#chart .chap').first().waitFor({state: 'attached'});
      if (lang !== 'en') await small.locator('#zr', {hasText: 'I-reset'}).waitFor();
      await small.evaluate(() => document.fonts.ready);
      await small.waitForTimeout(400);
      const off = await small.evaluate(() => [...document.querySelectorAll('.tlbar .btn, .tlbar .seg button')].filter(b => { const r = b.getBoundingClientRect(); return !r.width || r.right > innerWidth + 1 || r.left < -1; }).map(b => b.id || b.textContent));
      assert.deepEqual(off, [], `${width}x${height} ${lang}: toolbar buttons off the screen`);
      assert.ok(await small.locator('.tlbar .crumbs').evaluate(c => c.getBoundingClientRect().width >= 35), `${width}x${height} ${lang}: the “All time” link is squeezed away`);
      await phone.close();
    }
  }
  console.log('PASS: the interface speaks Tagalog and Cebuano, Scripture is left as each Bible has it, and English returns whole.');
} finally {
  await browser.close();
}
