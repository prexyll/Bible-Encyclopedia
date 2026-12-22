// Strong's Dictionary page from file://: current verse, occurrence list, KJV and KJV+, highlighting.
// Run: node tests/strongs-verses-browser.mjs   (needs Chrome; screenshots go to screenshots/)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { launch, REPO } from './cdp-support.mjs';

const out = path.join(REPO, 'screenshots');
fs.mkdirSync(out, { recursive: true });
const browser = await launch({ width: 1366, height: 768 });
const page = browser.page;
try {
  const run = code => page.eval(`(async()=>{
    const q = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const until = async fn => { for (let i = 0; i < 150; i++) { if (fn()) return; await wait(100); } throw Error('timed out: ' + fn); };
    const rows = () => all('.wv-list li'), filled = () => rows().length && rows().every(li => li.lastChild.textContent) && q('.wv-current p').textContent;
    ${code}})()`);
  const open = async n => { await page.goto('#/words/' + n); await run(`await until(filled)`); };
  const state = () => run(`return { current: q('.wv-current h3').textContent, mode: all('.wv-modes [aria-pressed=true]').map(b => b.textContent), rows: rows().length,
    unmarked: rows().filter(li => !li.querySelector('.sn-hit')).length, links: q('.wv-list').querySelectorAll('a.sn').length, total: q('.wv-list').previousElementSibling.querySelector('h2').textContent }`);

  // Hebrew and Greek; one verse, many verses, and words the KJV translates in different ways.
  for (const n of ['H5', 'G3', 'H14', 'G37', 'H430', 'G26', 'H853']) {
    await open(n);
    const s = await state();
    assert.deepEqual(s.mode, ['KJV+', 'KJV+'], n + ' KJV+ by default');
    assert.equal(s.unmarked, 0, n + ' every occurrence is marked in KJV+');
    assert.ok(s.links >= s.rows, n + ' Strong numbers stay clickable');
    // Every marked word carries this number.
    assert.equal(await run(`return all('.sn-hit').every(a => a.dataset.s.split(',').includes('${n}'))`), true, n);
    await run(`all('.wv-modes button[data-mode=kjv]').forEach(b => b.click()); await wait(800)`);
    assert.equal(await run(`return q('.wv-list').querySelectorAll('a.sn, sub').length`), 0, n + ' plain KJV has no numbers');
    assert.ok(await run(`return rows().every(li => li.querySelector('mark.sn-hit') || li.querySelector('.hint'))`), n + ' KJV marks or explains');
    console.log(n, s.total, '- shown', s.rows);
  }

  // Selecting an occurrence changes the current verse only.
  await open('G26');
  await run(`all('.wv-modes button[data-mode=plus]').forEach(b => b.click()); await wait(500)`);
  const before = await state();
  await run(`rows()[3].querySelector('.wv-pick').click(); await wait(500)`);
  const after = await state();
  assert.notEqual(after.current, before.current);
  assert.equal(after.current, await run(`return rows()[3].querySelector('.wv-pick').textContent`));
  assert.equal(after.rows, before.rows);
  assert.equal(await run(`return rows()[3].getAttribute('aria-current')`), 'true');
  // Each switch is independent.
  await run(`q('.wv-current button[data-mode=kjv]').click(); await wait(500)`);
  assert.deepEqual((await state()).mode, ['KJV', 'KJV+']);
  await page.shot(path.join(out, 'strongs-G26.png'));
  // A number inside a verse opens the dictionary panel; the page keeps its entry, list and selection.
  await run(`rows()[0].querySelector('a.sn').click(); await until(() => !q('#panel').hidden)`);
  assert.equal((await state()).current, after.current);
  // To the Bible and back with the app's Back button.
  await run(`document.querySelector('#panel').hidden = true; q('.wv-current h3 a').click(); await until(() => !q('#panel').hidden); document.querySelector('#panel').hidden = true; location.hash = q('.wv-current h3 a').getAttribute('href'); await until(() => location.hash.startsWith('#/bible/')); await wait(500); q('#back').click(); await until(() => location.hash === '#/words/G26'); await until(filled)`);
  const back = await state();
  assert.deepEqual([back.current, back.mode], [after.current, ['KJV', 'KJV+']], 'Back returns to the same place');
  // Show more and Show all reach every verse.
  await run(`all('button').find(b => b.textContent === 'Show more').click(); await wait(300)`);
  assert.equal((await state()).rows, 60);
  await run(`all('button').find(b => b.textContent.startsWith('Show all')).click(); await until(filled)`);
  const full = await state();
  assert.equal(full.rows, Number(full.total.split(' ')[0].replace(/,/g, '')));
  assert.equal(full.unmarked, 0);

  // H1: 1,061 verses, all four editions, the two sections independent.
  await page.size(1366, 768);
  await open('H1');
  const h1 = await state();
  assert.equal(h1.total, '1,061 verses with this word');
  assert.deepEqual(await run(`return [...all('.wv-modes')[0].children].map(b => b.textContent)`), ['KJV', 'KJV+', 'Tagalog', 'Cebuano']);
  assert.equal(await run(`return performance.getEntriesByType('resource').some(e => /bible\\/(ADB|BUGNA)/.test(e.name))`), false, 'other editions wait until chosen');
  assert.equal(await run(`return [...document.scripts].some(s => /bible\\/(ADB|BUGNA)/.test(s.src)) || !!(window.bibleCache && Object.keys(bibleCache).some(k => /ADB|BUGNA/.test(k)))`), false);
  await run(`all('button').find(b => b.textContent.startsWith('Show all')).click(); await until(filled)`);
  const references = () => run(`return rows().map(li => li.querySelector('.wv-pick').textContent).join('|')`);
  const list = await references();
  assert.equal(list.split('|').length, 1061);
  for (const [mode, edition] of [['adb', 'ADB'], ['bugna', 'BUGNA']]) {
    await run(`all('.wv-modes')[1].querySelector('[data-mode=${mode}]').click(); await until(() => rows().every(li => li.lastChild.className === 'wv-${mode}' && li.lastChild.textContent))`);
    assert.equal(await references(), list, edition + ' keeps the references');
    assert.equal(await run(`return q('.wv-list').querySelectorAll('.sn-hit, a.sn, mark, sub').length`), 0, edition + ' claims no alignment');
    assert.equal(await run(`return rows()[0].lastChild.textContent === (await loadBook('${edition}', 1))[rows()[0].querySelector('.wv-pick').textContent.match(/(\\d+):/)[1] - 1][rows()[0].querySelector('.wv-pick').textContent.match(/:(\\d+)/)[1] - 1]`), true, edition + ' shows the edition text unchanged');
    assert.equal(await run(`return q('.wv-current p').className`), 'wv-plus plus', 'the current verse keeps its own choice');
  }
  const ref = (await state()).current;
  await run(`q('.wv-current [data-mode=bugna]').click(); await until(() => q('.wv-current p').className === 'wv-bugna')`);
  assert.equal((await state()).current, ref);
  await run(`all('.wv-modes')[1].querySelector('[data-mode=plus]').click(); await until(() => rows().every(li => li.lastChild.querySelector('.sn-hit')))`);
  await run(`q('.wv-current [data-mode=kjv]').click(); await until(() => q('.wv-current p').className === 'wv-kjv')`);
  assert.equal((await state()).current, ref);
  await page.shot(path.join(out, 'strongs-H1.png'));
  await run(`q('.wv-current [data-mode=adb]').click(); await wait(600)`);
  await page.shot(path.join(out, 'strongs-H1-tagalog.png'));
  // Greek too.
  await open('G26');
  await run(`q('.wv-current [data-mode=adb]').click(); await until(() => q('.wv-current p').className === 'wv-adb' && q('.wv-current p').textContent)`);
  assert.equal(await run(`return q('.wv-current p').querySelectorAll('mark, sub, a').length`), 0);
  assert.equal(await run(`return performance.getEntriesByType('resource').map(e => e.name).filter(n => !/^(file|data|blob):/.test(n)).length`), 0, 'nothing from the network');

  // John 21:15: the other word for "love" is not marked.
  await open('G25');
  await run(`all('button').find(b => b.textContent.startsWith('Show all')).click(); await until(filled)`);
  const marked = await run(`return [...rows().find(li => li.querySelector('.wv-pick').textContent === 'John 21:15').querySelectorAll('.sn-hit')].map(x => x.firstChild.textContent).join(' | ')`);
  assert.match(marked, /lovest/); assert.doesNotMatch(marked, /I love/);

  await page.size(390, 844, true);
  await open('H430');
  assert.equal(await run(`const v = q('#view'); return v.scrollWidth - v.clientWidth`), 0, 'no sideways scroll on a phone');
  await run(`q('.wv-current [data-mode=bugna]').click(); await wait(600); q('.wv-current').scrollIntoView()`);
  assert.equal(await run(`const v = q('#view'); return v.scrollWidth - v.clientWidth`), 0, 'four buttons fit a phone');
  await page.shot(path.join(out, 'strongs-H430-phone.png'));
  assert.deepEqual(browser.errors, []);
  console.log('PASS Strong\'s current verse and occurrences (file://).');
} finally {
  await browser.close();
}
