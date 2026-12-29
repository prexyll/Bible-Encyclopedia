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
    assert.deepEqual(await page.locator('#view [data-sheet]').evaluateAll(b => b.map(x => x.dataset.sheet)), ['teaching', 'record']);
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
