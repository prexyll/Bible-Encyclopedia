// Children and Youth Ministry: the fourth entry under Teach. Nothing of it is on the first page; each lesson file is
// loaded only when opened; quotations, verses and quiz work in the three languages; a lesson that cannot load says so.
// Run:  node tests/children-browser.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium, launchOptions, root, fileURL} from './browser-support.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions), shots = 'work/test-results/children';
fs.mkdirSync(shots, {recursive: true});
const LESSONS = [['LE', 'F08'], ['BA', 'F09'], ['RT', 'F10']];
const written = fs.readdirSync('ministry/data');
try {
  for (const [width, height, name] of [[1366, 768, 'computer'], [390, 844, 'phone'], [844, 390, 'landscape']]) for (const lang of ['en', 'tl', 'ceb']) {
    const context = await browser.newContext({viewport: {width, height}, hasTouch: width < 1000, isMobile: width < 700});
    await context.addInitScript(l => { try { localStorage.setItem('be-lang', l); } catch {} }, lang);
    const page = await context.newPage(), errors = [], asked = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('request', r => { if (r.url().includes('/ministry/')) asked.push(r.url().split('/ministry/')[1].split('?')[0]); });
    const wide = () => page.evaluate(() => { const v = document.querySelector('#view'); return v.scrollWidth - v.clientWidth; });
    await page.goto(app + '#/time'); await page.waitForTimeout(800);
    await page.goto(app + '#/teach');
    const entries = page.locator('#view .section-link');
    await entries.nth(3).waitFor();
    assert.equal(await entries.count(), 4);
    assert.equal(await entries.nth(3).getAttribute('href'), '#/teach/children');
    assert.deepEqual(asked, [], 'nothing of the ministry before it is opened');
    if (lang === 'en') await page.screenshot({path: `${shots}/teach-${name}.png`});
    await entries.nth(3).click();
    await page.locator('#view a[href="#/teach/children/LE"]').waitFor();
    assert.deepEqual(asked, ['view.js', 'data/course.js']);
    for (const [age, id] of LESSONS) {
      await page.goto(app + '#/teach/children/' + age);
      const link = page.locator(`#view a[href="#/teach/children/${age}/${id}"]`);
      await link.waitFor();
      assert.equal(await page.locator('#view .section-link').count(), written.filter(f => f.startsWith(`${age}-`) && f.endsWith('.en.js')).length + 1, 'exactly the written lessons open, and the activities');
      await link.click();
      await page.locator('#view [data-quiz]').first().waitFor();
      await page.waitForFunction(() => [...document.querySelectorAll('#view [data-verse]')].every(d => d.querySelector('.vs')));
      const where = `${age}-${id} ${lang} ${name}`;
      assert.equal(await page.locator('#view article').getAttribute('lang'), {en: 'en', tl: 'fil', ceb: 'ceb'}[lang], where);
      assert.match(await page.locator('#view [role=note]').innerText(), /Draft|Burador/, where);
      assert.ok(!(await page.locator('#view article').innerText()).includes('[' ), 'every verse mark became a link: ' + where);
      assert.ok(await page.locator('#view article a.ref').count() >= 5, where);
      assert.ok(await wide() <= 1, 'nothing runs off the side: ' + where);
      assert.equal(asked.filter(f => f.startsWith(`data/${age}-${id}.`)).join(), `data/${age}-${id}.${lang}.js`, 'only this lesson in this language');
      if (lang === 'en' || name === 'computer') await page.screenshot({path: `${shots}/${age}-${lang}-${name}.png`});
      // A wrong choice shows the right one and why; the right choice says so.
      const box = page.locator('#view [data-quiz="0"]');
      const right = await page.evaluate(k => FOTChildren && k, `${age}-${id}`) && JSON.parse(fs.readFileSync(`ministry/data/${age}-${id}.${lang}.js`, 'utf8').split(`FOTChildren.add("${age}-${id}.${lang}",`)[1].trim().slice(0, -2)).quiz[0].correct;
      await box.locator(`[data-choice="${right === 0 ? 1 : 0}"]`).click();
      assert.match(await box.locator('[role=status]').innerText(), /Not yet|Hindi pa|Dili pa/, where);
      assert.equal(await box.locator(`[data-choice="${right}"].main`).count(), 1, where);
      assert.match(await box.locator(`[data-choice="${right}"]`).innerText(), /^✓ /, where);
      assert.match(await box.locator(`[data-choice="${right === 0 ? 1 : 0}"]`).innerText(), /^✗ /, where);
      await box.locator(`[data-choice="${right}"]`).click();
      assert.deepEqual((await box.locator('[data-choice]').allInnerTexts()).filter(x => /^[✓✗]/.test(x)).length, 1, 'one mark after the right choice: ' + where);
      assert.match(await box.locator('[role=status]').innerText(), /Correct|Tama|Husto/, where);
      await page.locator('#view details summary').click();
      assert.ok(await page.locator('#view details li').count() >= 5, where);
      assert.ok(await wide() <= 1, 'teacher guide: ' + where);
    }
    await page.locator('#back').click();
    await page.locator(`#view a[href="#/teach/children/RT/F10"]`).waitFor();
    // Activities: each engine plays a full round from the lessons' own questions and verses.
    await page.goto(app + '#/teach/children/BA/games');
    // A Bible book that does not load is said, and the next try works.
    await page.evaluate(() => { window.realBook = window.loadBook; window.loadBook = () => Promise.reject(new Error('offline')); });
    await page.locator('#ministry-games [data-game="verse"]').click();
    await page.locator('#ministry-games [role=alert]:not(:empty)').waitFor();
    await page.evaluate(() => { window.loadBook = window.realBook; });
    for (const [game, teams] of [['trivia', 1], ['truefalse', 2], ['verse', 1]]) {
      const where = `${game} ${lang} ${name}`;
      await page.locator(`#ministry-games input[value="${teams}"]`).check();
      await page.locator(`#ministry-games [data-game="${game}"]`).click();
      for (let n = 0; n < 10; n++) {
        await page.locator('#ministry-games [data-pick="0"]').click();
        await page.locator('#ministry-games [data-pick="1"]').click(); // a second choice is not counted
        assert.equal(await page.locator('#ministry-games [data-pick].main').count(), 1, where);
        assert.match(await page.locator('#ministry-games [data-pick].main').innerText(), /^✓ /, where);
        if (!n) {
          assert.ok(await wide() <= 1, 'nothing runs off the side: ' + where);
          assert.ok(!(await page.locator('#ministry-games').innerText()).includes('['), where);
          if (lang === 'en' || name === 'phone') await page.screenshot({path: `${shots}/${game}-${lang}-${name}.png`});
        }
        await page.locator('#ministry-games [data-next]').click();
      }
      const total = (await page.locator('#ministry-games [role=status] strong').innerText()).match(/\d+(?=( ·|$))/g).reduce((a, b) => a + +b, 0);
      assert.ok(total >= 0 && total <= 10, `${where}: ${total} of 10`);
      await page.locator('#ministry-games [data-menu]').click();
    }
    // A lesson file that does not come says so and can be tried again.
    if (lang === 'en') {
      await page.goto(app + '#/time'); await page.reload(); await page.goto(app + '#/teach/children');
      await page.locator('#view a[href="#/teach/children/LE"]').waitFor();
      await page.evaluate(() => { window.realFetch = fetchScript; window.fetchScript = src => src.includes('ministry/data/LE-F08') ? Promise.reject(new Error(src)) : window.realFetch(src); location.hash = '#/teach/children/LE/F08'; });
      await page.locator('#view [role=alert]').waitFor();
      await page.evaluate(() => { window.fetchScript = window.realFetch; });
      await page.getByRole('button', {name: 'Retry'}).click();
      await page.locator('#view [data-quiz]').first().waitFor();
    }
    assert.deepEqual(errors, []);
    await context.close();
    console.log(`PASS ${lang} ${name}`);
  }
} finally { await browser.close(); }
