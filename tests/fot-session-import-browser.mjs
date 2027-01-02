// An activated Cebuano hymnal is shared by Hymnal and Presentation and opens by itself, and Word/Excel slides go
// Import → Preview → Schedule → Live. All hymn words here are made up. Run: node tests/fot-session-import-browser.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createRequire} from 'node:module';
import {chromium, launchOptions, serve} from './browser-support.mjs';
import {lockedHymnal, activate, keptWords} from './hymnal-support.mjs';
const require = createRequire(import.meta.url), office = require('../js/fot-office.js');
const {BACKGROUNDS} = require('../js/fot-slides.js');
const out = process.env.VERIFY_OUTPUT, temp = fs.mkdtempSync(path.join(os.tmpdir(), 'fot-session-'));
const hymnal = await lockedHymnal();
fs.writeFileSync(path.join(temp, 'broken.docx'), 'not an office file');
const server = await serve(process.cwd()), browser = await chromium.launch(launchOptions), passed = [];
try {
  for (const [name, width, height] of [['desktop', 1440, 900], ['portrait', 390, 844], ['landscape', 844, 390]]) {
    const context = await browser.newContext({viewport: {width, height}, isMobile: name !== 'desktop', hasTouch: name !== 'desktop', acceptDownloads: true});
    await hymnal.serveTo(context);
    const page = await context.newPage(), errors = [], logs = [], urls = [];
    page.on('pageerror', e => errors.push(e.message)); page.on('console', m => logs.push(m.text()));
    context.on('request', r => urls.push(r.url()));
    const go = async hash => { await page.evaluate(h => { location.hash = h; }, hash); await page.locator(hash === '#/control' ? '.fot-cc' : '.fot-hymnal').waitFor(); };
    const shot = async n => { if (out) await page.screenshot({path: `${out}/${name}-${n}.png`}); };
    const unlocked = () => page.evaluate(() => FOTHymnVault.unlocked);
    const preview = () => page.locator('.fot-preview .fot-main').innerText();
    const live = () => page.locator('.fot-live-panel .fot-main').innerText();
    const fits = async what => assert.ok(await page.evaluate(() => { const b = document.querySelector('.fot-library-body'); return b.scrollWidth - b.clientWidth; }) <= 1, `${what} is too wide on ${name}`);
    const hymnTab = async () => { await page.getByRole('tab', {name: 'Hymnal'}).click(); await page.getByLabel('Content language').selectOption('ceb'); };

    await page.goto(server.url + 'index.html#/hymnal'); await page.locator('.fot-hymnal').waitFor();
    page.on('dialog', d => d.accept());
    await activate(page, hymnal);
    // Hymnal → Presentation: no second password, same words and line breaks.
    await go('#/control'); assert.ok(await unlocked(), 'kept when moving to Presentation'); await hymnTab();
    assert.equal(await page.locator('.fot-library input[type=password], .fot-library textarea').count(), 0, 'no password is asked for in Presentation');
    await page.locator('.fot-library-body .fot-result', {hasText: '1 · Sulayan 1'}).first().click();
    await page.locator('.fot-preview .fot-body').waitFor({state: 'attached'}).catch(() => {});
    await page.getByRole('button', {name: 'Next preview slide'}).or(page.locator('[title="Next preview slide"]')).first().click();
    assert.equal(await page.locator('.fot-preview .fot-body').textContent(), '1. PRIVATE-MARKER 1\nikaduhang linya,', 'original line breaks');
    await page.getByRole('button', {name: 'Add to Schedule'}).click();
    await page.getByRole('button', {name: 'Go Live'}).click(); assert.match(await live(), /PRIVATE-MARKER 1/);
    await shot('hymn');
    // Hiding the window keeps them (owner, 2026-12-23).
    await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', {configurable: true, get: () => 'hidden'}); document.dispatchEvent(new Event('visibilitychange')); delete document.visibilityState; });
    assert.ok(await unlocked(), 'kept when the window is hidden');
    // Presentation → Hymnal and back.
    await go('#/hymnal'); assert.ok(await unlocked(), 'kept when returning to Hymnal');
    assert.equal(await page.locator('.fot-hymn-row').first().isVisible(), true);
    await go('#/control'); await hymnTab(); assert.match(await live(), /PRIVATE-MARKER 1/, 'the Live slide stays while moving between pages');
    // Nothing private in storage, the address, the log, the export or the browser cache.
    const stored = await page.evaluate(async () => FOTShow.exportText()) + await keptWords(page);
    assert.doesNotMatch(stored + logs.join() + urls.join(), /PRIVATE-MARKER|Sulayan/);
    assert.match(stored, /Cebuano hymn #1/);
    // Reopening the app asks for nothing: the scheduled hymn shows again.
    await page.reload(); await page.locator('.fot-cc').waitFor(); await page.waitForFunction(() => FOTHymnVault.unlocked);
    await page.locator('.fot-item').first().click(); await page.waitForFunction(() => document.querySelector('.fot-preview .fot-main')?.innerText.includes('Sulayan 1'));
    await page.getByRole('button', {name: 'Go Live'}).click();
    // Giving the activation up on the Hymnal page clears the private slide from Live too.
    await go('#/hymnal'); await page.getByRole('tab', {name: 'Bisaya (Cebuano)'}).click(); await page.getByText('This device is activated').click(); await page.getByRole('button', {name: 'Remove the activation from this device'}).click();
    await page.waitForFunction(() => !FOTHymnVault.unlocked);
    await go('#/control'); assert.doesNotMatch(await live(), /PRIVATE|Sulayan/);
    assert.match(await page.locator('.fot-item').first().innerText(), /Cebuano hymn #1 \(locked\)/);
    await page.locator('.fot-item').first().click(); await page.getByText('Activate the Cebuano hymnal in Hymnal to show this hymn.').waitFor();
    // The saved reference works again after a new activation.
    await page.reload(); await page.locator('.fot-cc').waitFor(); assert.equal(await unlocked(), false);
    await hymnTab(); await page.getByRole('button', {name: 'Open Hymnal to activate'}).click(); await page.locator('.fot-hymnal').waitFor();
    await activate(page, hymnal); await go('#/control'); await page.locator('.fot-item').first().click();
    await page.waitForFunction(() => document.querySelector('.fot-preview .fot-main')?.innerText.includes('Sulayan 1'));

    // Word and Excel: the reader is not loaded until it is asked for.
    await page.evaluate(() => { localStorage.clear(); }); await page.reload(); await page.locator('.fot-cc').waitFor();
    await page.getByLabel('Content language').selectOption('en');
    await page.getByRole('tab', {name: 'Text'}).click();
    assert.equal(await page.evaluate(() => typeof FOTOffice), 'undefined', 'reader loaded only on use');
    const files = {};
    for (const [label, key] of [['Download Word Template (.docx)', 'docx'], ['Download Excel Template (.xlsx)', 'xlsx']]) {
      const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', {name: label}).click()]);
      assert.equal(download.suggestedFilename(), 'fot-slides-template.' + key);
      files[key] = path.join(temp, `${name}.${key}`); await download.saveAs(files[key]);
    }
    await fits('Text tab'); await shot('text');
    for (const [key, chooser, title] of [['docx', 'Choose a Word file', 'Welcome'], ['xlsx', 'Choose an Excel file', 'Welcome']]) {
      const before = await live();
      await page.getByLabel(chooser).setInputFiles(files[key]);
      await page.getByText(new RegExp(`2 slides from ${name}\\.${key}`)).waitFor();
      assert.match(await preview(), new RegExp(title)); assert.match(await preview(), /Replace these words with your own\./);
      assert.equal(await live(), before, 'import changes only Preview');
      await page.getByRole('button', {name: 'Add to Schedule'}).click();
      await page.getByRole('button', {name: 'Go Live'}).click(); assert.match(await live(), /Welcome/);
      await shot(key);
    }
    assert.equal(await page.locator('.fot-preview .fot-main').evaluate(x => x.textContent.includes('Welcome')), true);
    await page.getByLabel('Choose a Word file').setInputFiles(path.join(temp, 'broken.docx'));
    await page.getByText(/Import failed: .*(damaged|not a real)/).waitFor();
    // A saved schedule shows the imported slides again after reopening.
    await page.reload(); await page.locator('.fot-cc').waitFor();
    assert.equal(await page.locator('.fot-schedule-list li:not(.fot-empty)').count(), 2);
    await page.locator('.fot-item').nth(1).click(); await page.waitForFunction(() => document.querySelector('.fot-preview .fot-main')?.innerText.includes('Welcome'));

    // Opened from the file itself with no network.
    const offline = await browser.newContext({viewport: {width, height}, offline: true}), alone = await offline.newPage();
    alone.on('pageerror', e => errors.push(e.message));
    await alone.goto('file:///' + path.resolve('index.html').replaceAll('\\', '/') + '#/control'); await alone.locator('.fot-cc').waitFor();
    await alone.getByRole('tab', {name: 'Text'}).click();
    const [made] = await Promise.all([alone.waitForEvent('download'), alone.getByRole('button', {name: 'Download Word Template (.docx)'}).click()]);
    assert.equal(made.suggestedFilename(), 'fot-slides-template.docx');
    for (const [chooser, key] of [['Choose a Word file', 'docx'], ['Choose an Excel file', 'xlsx']]) {
      await alone.getByLabel(chooser).setInputFiles(files[key]);
      await alone.getByText(new RegExp(`2 slides from ${name}\\.${key}`)).waitFor();
    }
    await offline.close();
    assert.deepEqual(errors, []); passed.push(name); await context.close();
  }
} finally { await browser.close(); await server.close(); fs.rmSync(temp, {recursive: true, force: true}); }
console.log('PASS ' + passed.join(', '));
