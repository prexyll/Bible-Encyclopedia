// The Seven Feasts lesson and the Timeline people in Tagalog and Cebuano: whole, marked as drafts, with the book names of
// the language; the English page loads none of it; changing the language changes the open page; without the file the
// English stands and nothing breaks.
// Run:  node tests/translations-browser.mjs      (from file://, offline)
import assert from 'node:assert/strict';
import { chromium, launchOptions, root, fileURL } from './browser-support.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions), LESSON = '#/study/lesson/seven-feasts';
const SAY = {
  tl: { title: /Ang Pitong Kapistahan ng Israel/, draft: /Burador na salin — sinusuri pa/, ref: 'Levitico 23:5', person: 'Jeremias', who: /Binalaan niya ang Juda/, sure: /Tinatayang mga petsa/, exact: /Tiyak na mga petsa/, none: /walang petsang ibinibigay ang Biblia/ },
  ceb: { title: /Ang Pito ka Fiesta sa Israel/, draft: /Draft nga hubad — susihon pa/, ref: 'Levitico 23:5', person: 'Jeremias', who: /Gipasidan-an niya ang Juda/, sure: /Banabana nga mga petsa/, exact: /Tino nga mga petsa/, none: /walay petsa nga gihatag ang Biblia/ },
};
const start = async (lang, { block, size = [390, 844] } = {}) => {
  const context = await browser.newContext({ viewport: { width: size[0], height: size[1] }, reducedMotion: 'reduce' }), page = await context.newPage();
  page.bad = []; page.got = [];
  page.on('pageerror', e => page.bad.push(String(e))); page.on('request', r => page.got.push(r.url()));
  await page.route(/^https?:/, r => r.abort()); if (block) await page.route(block, r => r.abort());
  await context.addInitScript(l => { if (location.protocol === 'file:' && !localStorage.getItem('be-lang')) localStorage.setItem('be-lang', l); }, lang);
  return page;
};
const text = (page, at) => page.locator(at).innerText();
const person = async (page, id) => {
  await page.locator('#chart .who').first().waitFor({ state: 'attached' });
  await page.evaluate(id => TimelinePeople.panel(id), id); await page.locator('#panel').waitFor(); return text(page, '#pbody');
};
try {
  await Promise.all([
    ...Object.entries(SAY).map(async ([lang, want]) => {
      const page = await start(lang); await page.goto(app + LESSON); await page.locator('.page h1').waitFor();
      assert.match(await text(page, '.page h1'), want.title); assert.match(await text(page, '.page .draft'), want.draft);
      const refs = await page.locator('.page p a.ref').allTextContents(); assert.ok(refs.includes(want.ref), refs.slice(0, 8).join()); assert.ok(!refs.some(r => /^(Leviticus|Exodus \d+:\d+ |John|Matthew|Revelation)/.test(r)), 'English book names');
      assert.equal(await page.locator('.page .hint', { hasText: /English pa|nasa English/i }).count(), 0, 'not called English');
      assert.equal(await page.locator('.page .quote').count(), await page.evaluate(() => TOPIC_LESSONS.find(x => x.slug === 'seven-feasts').blocks.filter(b => b[0] === 'passage').flatMap(b => b[2].split('|')).length), 'every passage');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sideways');
      await page.goto(app + '#/study/lesson'); await page.locator('a.rowb[href$="seven-feasts"]').waitFor(); assert.match(await text(page, 'a.rowb[href$="seven-feasts"]'), want.title);
      await page.goto(app + '#/time'); const said = await person(page, 'jeremiah');
      for (const w of ['person', 'who', 'sure', 'draft']) assert.match(said, new RegExp(want[w]), `${lang} ${w}`);
      assert.match(await person(page, 'haggai'), want.exact); assert.match(await person(page, 'joel'), want.none);
      // Every person and king opens with its own words, with no English left in it.
      const wrong = await page.evaluate(() => TIMELINE_PEOPLE.filter(x => { TimelinePeople.panel(x.id); const s = document.querySelector('#pbody').textContent, own = FOT_TRANSLATED['timeline-people.' + LANG].people[x.id]; return !s.includes(own[0]) || !s.includes(own[1]) || s.includes(x.t) || !document.querySelector('#pbody .draft'); }).map(x => x.id));
      assert.deepEqual(wrong, []);
      // On the chart an approximate date is marked; an established one is not.
      await page.locator('#pclose').click(); await page.locator('#panel').waitFor({ state: 'hidden' });
      await page.waitForFunction(() => { // scroll until the row of people is in view and drawn whole
        const all = document.querySelectorAll('#chart .who'), r = document.querySelector('#rows'); if (all.length > 5) return true;
        if (all[0]) r.scrollTop += all[0].getBoundingClientRect().top - r.getBoundingClientRect().top - 60; return false;
      }, null, { polling: 200, timeout: 15000 });
      const names = await page.evaluate(() => [...document.querySelectorAll('#chart .who')].map(g => g.getAttribute('aria-label'))); assert.ok(names.some(n => /, mga (AD )?\d+/.test(n)), names.join('; '));
      // Another language, on the open page.
      const other = lang === 'tl' ? 'ceb' : 'tl'; await page.goto(app + LESSON); await page.locator('.page h1').waitFor(); await page.locator('#langs button', { hasText: other.toUpperCase() }).click();
      await page.locator('.page h1', { hasText: SAY[other].title }).waitFor(); await page.locator('#langs button', { hasText: 'EN' }).click(); await page.locator('.page h1', { hasText: 'The Seven Feasts of Israel' }).waitFor();
      assert.equal(await page.locator('.page .draft').count(), 0); assert.deepEqual(page.bad, []); await page.context().close();
    }),
    (async () => {
      const page = await start('en', { size: [1366, 800] }); await page.goto(app + LESSON); await page.locator('.page h1').waitFor(); await page.goto(app + '#/time');
      const said = await person(page, 'jeremiah'); assert.match(said, /about 627–585 BC · Approximate dates/); assert.match(await person(page, 'ezekiel'), /593–571 BC · Established dates/); assert.match(await person(page, 'moses'), /Approximate dates; writers differ/); assert.match(await person(page, 'joel'), /Unknown: the Bible gives no date/);
      assert.equal(await page.locator('#pbody .draft').count(), 0); assert.deepEqual(page.got.filter(u => /\.(tl|ceb)\.js/.test(u)), [], 'English loads no translation'); assert.deepEqual(page.bad, []); await page.context().close();
    })(),
    (async () => { // The file could not be loaded: the English stands, and says so.
      const page = await start('ceb', { block: /data\/(topic-lessons|timeline-people)\.ceb\.js/ }); await page.goto(app + LESSON); await page.locator('.page h1').waitFor();
      assert.match(await text(page, '.page h1'), /The Seven Feasts of Israel/); assert.ok(await page.locator('.page .hint').count()); await page.goto(app + '#/time'); assert.match(await person(page, 'jeremiah'), /Jeremiah[\s\S]*He warned Judah/); assert.deepEqual(page.bad, []); await page.context().close();
    })(),
  ]);
  console.log('Translations: Seven Feasts and 127 Timeline people in Tagalog and Cebuano, marked as drafts, loaded only in their language; English stands when a file is missing: OK');
} finally { await browser.close(); }
