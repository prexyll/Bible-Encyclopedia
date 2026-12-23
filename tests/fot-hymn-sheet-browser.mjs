// Hymn filters and Excel template, import and export in Hymnal and Presentation. All hymn words are made up.
// Run: node tests/fot-hymn-sheet-browser.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createRequire} from 'node:module';
import {chromium, launchOptions, serve} from './browser-support.mjs';
const require = createRequire(import.meta.url), crypto = require('../js/fot-hymn-crypto.js');
const office = require('../js/fot-office.js'), sheet = require('../js/fot-hymn-sheet.js');
const out = process.env.VERIFY_OUTPUT, temp = fs.mkdtempSync(path.join(os.tmpdir(), 'fot-sheet-'));
const records = Array.from({length: 254}, (_, i) => ({language: 'ceb', number: String(i + 1), title: 'Sulayan ' + (i + 1), raw_body: `1. PRIVATE-MARKER ${i + 1}\nikaduhang linya,\n\nCoro:\nkoro sa sulay`}));
const password = 'test-passphrase-only-123', pack = path.join(temp, 'test-package.json');
fs.writeFileSync(pack, JSON.stringify(await crypto.encrypt(records, password)));
const long = 'A very long made up lyric line that keeps going so that it has to wrap on a small screen, '.repeat(4).trim();
const hymn = (language, number, title, first) => ({language, number, title, author: 'Test', composer: '', category: 'Worship', parts: [
  ['verse', 'Verse 1', first + '\n' + long], ['chorus', 'Chorus', 'Chorus line one\nChorus line two'],
  ['verse', 'Verse 2', 'Second verse'], ['chorus', 'Chorus', 'Chorus line one\nChorus line two']].map(([kind, label, text]) => ({kind, label, text}))});
const table = sheet.rows([hymn('en', 'E901', 'Zebra English Song', 'ENGLISH-MARKER'), hymn('ceb', '901', 'Zebra Cebuano', 'CEBUANO-ADDED')]).map(r => r.map(String));
table.push(['902', 'Bad Row', 'Cebuano', '', '', '', 'Verse', '1', '1', 'first'], ['902', 'Bad Row', 'Cebuano', '', '', '', 'Verse', '1', '5', 'second']);
table.push(['E001', 'Already there', 'English', '', '', '', 'Verse', '1', '1', 'x']);
const upload = path.join(temp, 'hymns.xlsx');
fs.writeFileSync(upload, await office.workbook([{name: 'Hymns', widths: [12], rows: table}]));
const readExport = async file => { const bytes = fs.readFileSync(file); return sheet.check(sheet.table(await office.readSheet({name: 'x.xlsx', size: bytes.length, arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length)}))); };

const server = await serve(process.cwd()), browser = await chromium.launch(launchOptions), passed = [];
try {
  for (const [name, width, height] of [['desktop', 1440, 900], ['portrait', 390, 844], ['landscape', 844, 390]]) {
    const context = await browser.newContext({viewport: {width, height}, isMobile: name !== 'desktop', hasTouch: name !== 'desktop', acceptDownloads: true});
    const page = await context.newPage(), errors = [], logs = [];
    page.on('pageerror', e => errors.push(e.message)); page.on('console', m => logs.push(m.text()));
    let answer = false; const questions = [];
    page.on('dialog', d => { questions.push(d.message()); return answer ? d.accept() : d.dismiss(); });
    const go = async hash => { await page.evaluate(h => { location.hash = h; }, hash); await page.locator(hash === '#/control' ? '.fot-cc' : '.fot-hymnal').waitFor(); };
    const shot = async n => { if (out) await page.screenshot({path: `${out}/${name}-${n}.png`}); };
    const button = label => page.getByRole('button', {name: label, exact: true});
    const count = () => page.locator('.fot-hymn-count').textContent();
    const results = () => page.locator('.fot-library-body .fot-result').allTextContents();
    const fits = async (selector, what) => assert.ok(await page.evaluate(s => { const b = document.querySelector(s); return b.scrollWidth - b.clientWidth; }, selector) <= 1, `${what} is too wide on ${name}`);
    const download = async (action, fileName) => {
      const [d] = await Promise.all([page.waitForEvent('download'), action()]);
      assert.equal(d.suggestedFilename(), fileName);
      const to = path.join(temp, `${name}-${fileName}`); await d.saveAs(to); return to;
    };
    const tools = async () => { if (!await page.locator('.fot-sheet-dialog').evaluate(d => d.open)) await button('Excel Tools').click(); };
    const closeTools = () => button('Close Excel Tools').click();
    const exportAs = async choice => { await tools(); await button('Export Hymns to Excel (.xlsx)').click(); await page.getByLabel('Hymns to export').selectOption(choice); };

    await page.goto(server.url + 'index.html#/hymnal'); await page.locator('.fot-hymnal').waitFor();
    // Three filters; All is the default and shows English while Cebuano is locked.
    assert.deepEqual(await page.locator('.fot-hymn-tabs button').allTextContents(), ['All Hymns', 'English', 'Cebuano / Bisaya']);
    assert.equal(await page.locator('.fot-hymn-tabs [aria-selected=true]').textContent(), 'All Hymns');
    assert.equal(await count(), '292 hymns');
    await tools();
    assert.equal(await button('Close Excel Tools').isVisible(), true);
    await fits('.fot-sheet-dialog', 'Excel Tools'); await shot('popup');
    assert.equal((await readExport(await download(() => button('Download Excel Template (.xlsx)').click(), 'fot-hymn-template.xlsx'))).ready.length, 2);
    // Export while locked holds no Cebuano and asks nothing.
    await exportAs('en'); assert.equal(await page.locator('[aria-label="Hymns to export"] option').nth(1).isDisabled(), true);
    const english = await readExport(await download(() => button('Export').click(), 'fot-hymns-english.xlsx'));
    assert.equal(english.ready.length, 292, JSON.stringify(english.errors.slice(0, 3).map(e => [e.item.row, e.messages])));
    await closeTools(); assert.equal(await page.locator('.fot-sheet-dialog').isVisible(), false);

    await page.getByRole('tab', {name: 'Cebuano / Bisaya'}).click();
    await page.getByLabel('Choose encrypted Cebuano hymnal').setInputFiles(pack);
    await page.getByLabel('Cebuano hymnal password').fill(password);
    await button('Unlock Cebuano').click(); await page.locator('.fot-hymn-row').first().waitFor();
    assert.equal(await count(), '254 hymns');
    await page.getByRole('tab', {name: 'All Hymns'}).click(); assert.equal(await count(), '546 hymns', 'English is not replaced');

    // Import: preview, counts, correction, confirm.
    await tools();
    await page.getByLabel('Choose a hymn Excel file').setInputFiles(upload);
    await page.locator('.fot-sheet-count').waitFor();
    assert.equal(await page.locator('.fot-sheet-count').textContent(), 'hymns.xlsx: 2 hymns ready to import · 1 skipped · 1 row with errors');
    assert.equal(await count(), '546 hymns', 'nothing added before confirming');
    await fits('.fot-sheet-dialog', 'import preview'); await shot('review');
    await page.getByLabel(/^Row \d+ Line Number$/).fill('2'); await button('Check again').click();
    assert.match(await page.locator('.fot-sheet-count').textContent(), /3 hymns ready to import · 1 skipped · 0 rows with errors/);
    await button('Import 3 hymns').click();
    assert.equal(await count(), '549 hymns');

    const search = page.locator('.fot-hymn-tools input[type=search]');
    const found = async (q, tab) => { await page.getByRole('tab', {name: tab}).click(); await search.fill(q); return count(); };
    assert.equal(await found('zebra', 'All Hymns'), '2 hymns');
    assert.equal(await found('zebra', 'English'), '1 hymn');
    assert.equal(await found('zebra', 'Cebuano / Bisaya'), '1 hymn');
    assert.equal(await found('5', 'All Hymns'), '2 hymns');
    assert.equal(await found('E5', 'All Hymns'), '1 hymn');
    for (const tab of ['All Hymns', 'English', 'Cebuano / Bisaya']) await found('', tab);
    assert.equal(await count(), '256 hymns', 'switching filters keeps the collection');

    // The reader keeps every line, and the repeated chorus, in order.
    await search.fill('901'); await page.locator('.fot-hymn-row').click();
    const parts = await page.locator('.fot-hymn-part p').allTextContents();
    assert.deepEqual(parts, ['CEBUANO-ADDED\n' + long, 'Chorus line one\nChorus line two', 'Second verse', 'Chorus line one\nChorus line two']);
    await fits('.fot-hymnal', 'long lyrics');
    await button('Back to hymn list').click(); await search.fill('');

    // Presentation: the same three filters and the same hymns.
    await go('#/control'); await page.getByRole('tab', {name: 'Hymnal'}).click();
    const filters = page.getByRole('group', {name: 'Hymn collection'}), find = page.locator('.fot-library-body input[type=search]');
    const filter = async label => { await filters.getByRole('button', {name: label}).click(); assert.equal(await filters.locator('[aria-pressed=true]').textContent(), label); };
    assert.equal(await filters.locator('[aria-pressed=true]').textContent(), 'All Hymns');
    await find.fill('zebra'); assert.deepEqual(await results(), ['E901 · Zebra English Song', '901 · Zebra Cebuano']);
    await filter('English'); await find.fill('zebra'); assert.deepEqual(await results(), ['E901 · Zebra English Song']);
    await filter('Cebuano / Bisaya'); await find.fill('cebuano-added'); assert.deepEqual(await results(), ['901 · Zebra Cebuano']);
    await filter('All Hymns'); await find.fill('PRIVATE-MARKER 7'); assert.match((await results())[0], /^7 · Sulayan 7$/);
    for (const [title, marker] of [['901 · Zebra Cebuano', 'CEBUANO-ADDED'], ['E901 · Zebra English Song', 'ENGLISH-MARKER']]) {
      await find.fill(title.slice(title.indexOf('·') + 2));
      await page.locator('.fot-library-body .fot-result', {hasText: title}).click();
      await page.locator('[title="Next preview slide"]').or(page.getByRole('button', {name: 'Next preview slide'})).first().click();
      const body = await page.locator('.fot-preview .fot-body').textContent();
      assert.ok(body.startsWith(marker + '\n'), 'line breaks in Preview: ' + body.slice(0, 40));
      await button('Go Live').click();
      assert.equal(await page.locator('.fot-live-panel .fot-body').textContent(), body, 'Live shows the same lines');
    }
    await button('Add to Schedule').click();
    await fits('.fot-library-body', 'Presentation hymn list'); await shot('control');
    // Arrow and page keys do not move slides behind the popup.
    await tools(); const shown = await page.locator('.fot-live-panel .fot-count').textContent();
    await page.keyboard.press('PageDown'); await page.keyboard.press('ArrowRight');
    assert.equal(await page.locator('.fot-live-panel .fot-count').textContent(), shown);
    await fits('.fot-sheet-dialog', 'Presentation popup'); await shot('control-popup'); await closeTools();

    // Export from Presentation: Cebuano only after a clear yes.
    await exportAs('ceb');
    await button('Export').click(); await page.getByText('Export cancelled. No file was made.').first().waitFor();
    assert.match(questions.at(-1), /NOT encrypted.*256/s);
    answer = true;
    await exportAs('ceb');
    const ceb = await readExport(await download(() => button('Export').click(), 'fot-hymns-cebuano-PRIVATE.xlsx'));
    assert.equal(ceb.ready.length, 256); assert.deepEqual(ceb.ready.find(h => h.number === '901').parts.map(p => p.kind), ['verse', 'chorus', 'verse', 'chorus']);
    await exportAs('all');
    const all = await readExport(await download(() => button('Export').click(), 'fot-hymns-all-PRIVATE.xlsx'));
    assert.equal(all.ready.length, 549); assert.equal(all.errors.length, 0);
    await closeTools(); const asked = questions.length; await exportAs('en'); await download(() => button('Export').click(), 'fot-hymns-english.xlsx');
    assert.equal(questions.length, asked, 'English alone needs no warning');

    const stored = await page.evaluate(async () => JSON.stringify({...localStorage}) + JSON.stringify({...sessionStorage}) + location.href + FOTShow.exportText() + JSON.stringify(await (globalThis.caches?.keys() || [])));
    assert.doesNotMatch(stored + logs.join(), /PRIVATE-MARKER|CEBUANO-ADDED|Sulayan|Zebra Cebuano/);
    await closeTools(); await button('Lock / Clear Imported Hymns').click();
    assert.equal(await page.evaluate(() => FOTHymnVault.holding), false);
    await filter('All Hymns'); assert.equal((await results()).some(x => /Sulayan|Zebra/.test(x)), false);
    assert.doesNotMatch(await page.locator('.fot-live-panel .fot-main').innerText(), /CEBUANO|PRIVATE/);
    await page.reload(); await page.locator('.fot-cc').waitFor();
    assert.equal(await page.evaluate(() => FOTHymnVault.holding), false, 'reload clears everything');

    // Opened from the file itself with no network.
    const offline = await browser.newContext({viewport: {width, height}, offline: true, acceptDownloads: true}), alone = await offline.newPage();
    alone.on('pageerror', e => errors.push(e.message));
    await alone.goto('file:///' + path.resolve('index.html').replaceAll('\\', '/') + '#/hymnal'); await alone.locator('.fot-hymnal').waitFor();
    await alone.getByRole('button', {name: 'Excel Tools'}).click();
    const [made] = await Promise.all([alone.waitForEvent('download'), alone.getByRole('button', {name: 'Download Excel Template (.xlsx)'}).click()]);
    assert.equal(made.suggestedFilename(), 'fot-hymn-template.xlsx');
    await alone.getByLabel('Choose a hymn Excel file').setInputFiles(upload);
    await alone.getByRole('button', {name: 'Import 2 hymns'}).click();
    assert.equal(await alone.locator('.fot-hymn-count').textContent(), '294 hymns');
    await offline.close();
    assert.deepEqual(errors, []); passed.push(name); await context.close();
  }
} finally { await browser.close(); await server.close(); fs.rmSync(temp, {recursive: true, force: true}); }
console.log('PASS ' + passed.join(', '));
