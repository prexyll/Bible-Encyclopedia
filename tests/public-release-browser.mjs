// The public package (tools/public_release.py) is a working app: every page opens and no file is missing. While nothing
// of the ministry is approved, there is no way into it. With some lessons approved, only those are offered.
// Run:  node tests/public-release-browser.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {chromium, launchOptions, root} from './browser-support.mjs';
import {PAGES, slowServer} from './slow-network-support.mjs';
import {leave} from './ministry-play.mjs';

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'fot-public-'));
const SOME = "{('F08','LE','en'),('F08','BA','en'),('F08','LE','tl'),('RID-01','en'),('RID-02','en'),('RID-01','tl')}";
execFileSync(process.platform === 'win32' ? 'python' : 'python3', ['-c', `import sys; sys.path.insert(0, 'tools'); import public_release as p; p.build(sys.argv[1] + '/today'); p.build(sys.argv[1] + '/some', ${SOME})`, work], {cwd: root, stdio: 'inherit'});
const browser = await chromium.launch(launchOptions);
const visit = async (folder, work) => {
  const {close, url, net} = await slowServer(folder);
  const context = await browser.newContext({viewport: {width: 390, height: 844}, serviceWorkers: 'block'}), page = await context.newPage(), wrong = [];
  page.on('pageerror', e => wrong.push(e.message));
  page.on('response', r => { if (r.status() >= 400 && !r.url().includes('/data/private/')) wrong.push(`${r.status()} ${new URL(r.url()).pathname}`); });
  const go = async hash => {
    await page.evaluate(h => { location.hash = '#/' + h; }, hash);
    await page.waitForFunction(() => { const v = document.querySelector('#view'); return !v.querySelector(':scope > .page > p.hint[role=status]') && (v.innerText.trim().length > 20 || v.querySelector('svg, canvas')); });
  };
  await page.goto(url + '#/time');
  await work(page, go, net);
  assert.deepEqual(wrong, []);
  await context.close();
  await close();
};
try {
  await visit(path.join(work, 'today'), async (page, go, net) => {
    for (const hash of PAGES) await go(hash);
    for (const hash of ['teach', 'teach/children', 'teach/children/LE/F08', 'teach/children/BA/games']) {
      await go(hash);
      const text = await page.locator('#view').innerText();
      assert.match(text, /Presentation[\s\S]*Print Studio[\s\S]*Hymnal/, hash);
      assert.doesNotMatch(text, /Children|Ages|Retry/, hash);
    }
    assert.deepEqual(net.requests.filter(x => x.startsWith('ministry')), []);
  });
  console.log(`PASS nothing approved: ${PAGES.length} pages open, and there is no way into the ministry`);
  await visit(path.join(work, 'some'), async (page, go) => {
    await go('teach');
    await page.locator('#view a[href="#/teach/children"]').click();
    await page.locator('#view .mh-age[href="#/teach/children/LE"]').click();
    await page.locator('#view .mh-lesson a[href="#/teach/children/LE/F08"]').waitFor();
    assert.equal(await page.locator('#view .mh-lesson').count(), 1, 'one approved lesson');
    await go('teach/children/LE/F08');
    await page.locator('#view [data-quiz]').first().waitFor();
    assert.doesNotMatch(await page.locator('#view').innerText(), /draft/i, 'an approved lesson carries no draft note');
    await page.locator('#view svg[data-picture]').waitFor();
    await go('teach/children/RT/R16');
    assert.equal(await page.locator('#view [data-quiz]').count(), 0, 'a lesson that is not approved does not open');
    await go('teach/children/resources');
    // Bingo and crossword are made from the approved lesson itself (v256), no longer from the general list of words: all four sheets print.
    assert.deepEqual(await page.locator('#view [data-sheet]').evaluateAll(b => b.map(x => x.dataset.sheet)), ['bingo', 'crossword', 'teaching', 'record']);
    await page.locator('#view [data-of-lesson]').selectOption('F08');
    assert.equal(await page.locator('#view [data-of-lesson] option[value]:not([value=""])').count(), 1, 'only the approved lesson can be chosen');
    for (const [sheet, least] of [['bingo', 9], ['crossword', 4], ['teaching', 4], ['record', 1]]) {
      const printed = await page.evaluate(async sheet => {
        let done; const made = new Promise(r => { done = r; });
        window.print = () => { const x = document.querySelector('#ministry-print').cloneNode(true); x.querySelector('style').remove(); done({text: x.textContent, count: {bingo: () => new Set([...x.querySelectorAll('table td')].map(c => c.textContent)).size, crossword: () => x.querySelectorAll('li b, li strong').length, teaching: () => x.querySelectorAll('.cut').length, record: () => 1}[sheet]()}); window.dispatchEvent(new Event('afterprint')); };
        document.querySelector(`#view [data-sheet=${sheet}]`).click(); return Promise.race([made, new Promise(r => { setTimeout(r, 10000); })]);
      }, sheet);
      assert.ok(printed && printed.text.includes('LE-F08') && printed.count >= least, `${sheet}: ${JSON.stringify(printed)?.slice(0, 300)}`);
      assert.doesNotMatch(printed.text, /undefined|NaN/);
    }
    // Every activity that is offered has something to play, also with little content.
    for (const [lang, hash] of [['en', 'LE/games'], ['en', 'BA/games'], ['tl', 'LE/games'], ['ceb', 'LE/games']]) {
      await page.locator(`#langs [data-lang="${lang}"]`).click();
      await go('teach');
      await go('teach/children/' + hash);
      const box = page.locator('#game-stage');
      await page.locator('#view [data-game]').first().waitFor();
      const offered = await page.locator('#view [data-game]').evaluateAll(b => b.map(x => x.dataset.game));
      assert.ok(offered.includes('trivia') && offered.includes('riddles') && !offered.includes('bingo') && !offered.includes('who') && !offered.includes('timeline'), offered.join());
      for (const game of offered) {
        await page.locator(`#view [data-game="${game}"]`).click(); await box.locator('.gs-play [data-act=start]').click();
        await page.waitForFunction(() => document.querySelector('#game-stage [data-score]') || document.querySelector('#game-stage [role=alert]')?.textContent);
        assert.ok(await box.locator('[data-score]').count(), `${game} ${hash} ${lang}: nothing to play`);
        assert.doesNotMatch(await box.innerText(), /undefined|NaN/, game);
        await leave(page);
      }
      if (lang === 'ceb') assert.match(await page.locator('#view .mh-nav').innerText(), /Lessons\s+Activities\s+Teacher resources/i, 'without approved Cebuano the page is in English');
    }
  });
  console.log('PASS some approved: only those lessons and activities, in the approved languages');
} finally { await browser.close(); fs.rmSync(work, {recursive: true, force: true}); }
