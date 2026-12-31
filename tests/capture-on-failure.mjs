// Loaded by tests/run.mjs in front of every browser test (node --import), so that a failure that only happens now and
// then leaves a picture behind. It photographs the open pages just before they are closed, and when a test crashes
// without closing them. The runner keeps the pictures only when the test fails. The tests themselves are not changed.
import fs from 'node:fs';
import path from 'node:path';
import './error-guard.mjs'; // first: it must see every window the test opens

const dir = process.env.FAILURE_SHOTS;
if (dir) {
  const KEEP = 8, atClose = process.env.FAILURE_SHOTS_AT_CLOSE !== '0', kept = [];
  let count = 0;
  // tests/cdp-support.mjs uses these two for the tests that drive Chrome without Playwright.
  const captures = globalThis.failureCaptures = new Set();
  const keep = globalThis.keepShot = (png, url) => {
    fs.mkdirSync(dir, {recursive: true});
    const name = `${String(++count).padStart(4, '0')}.png`;
    fs.writeFileSync(path.join(dir, name), png);
    kept.push(`${name}  ${url}`);
    while (kept.length > KEEP) fs.rmSync(path.join(dir, kept.shift().split('  ')[0]), {force: true});
    fs.writeFileSync(path.join(dir, 'pages.txt'), kept.join('\n') + '\n');
  };
  const shoot = async context => {
    for (const page of context.pages()) {
      try { keep(await page.screenshot({timeout: 3000}), page.url()); } catch {
        // Gone, or stuck. Say so: pictures of the other pages alone have misled us.
        if (!page.isClosed()) { fs.mkdirSync(dir, {recursive: true}); fs.appendFileSync(path.join(dir, 'not-photographed.txt'), page.url() + '\n'); }
      }
    }
  };
  const watchContext = context => {
    if (context.watched) return context;
    context.watched = true;
    const close = context.close.bind(context);
    context.close = async (...args) => { if (atClose) await shoot(context); return close(...args); };
    return context;
  };
  const watchBrowser = browser => {
    const newContext = browser.newContext.bind(browser), newPage = browser.newPage.bind(browser), close = browser.close.bind(browser);
    const all = async () => { for (const context of browser.contexts()) await shoot(context); };
    browser.newContext = async (...args) => watchContext(await newContext(...args));
    browser.newPage = async (...args) => { const page = await newPage(...args); watchContext(page.context()); return page; };
    browser.close = async (...args) => { if (atClose) await all(); captures.delete(all); return close(...args); };
    captures.add(all);
    return browser;
  };

  let playwright = null;
  try { playwright = await import(process.env.PLAYWRIGHT_MODULE || 'playwright'); } catch { /* a test that does not use it */ }
  const chromium = playwright?.chromium || playwright?.default?.chromium;
  if (chromium) {
    const launch = chromium.launch.bind(chromium), persistent = chromium.launchPersistentContext.bind(chromium);
    chromium.launch = async (...args) => watchBrowser(await launch(...args));
    chromium.launchPersistentContext = async (...args) => {
      const context = watchContext(await persistent(...args));
      captures.add(() => shoot(context));
      return context;
    };
  }

  // A test that stops on an error without closing its browser: photograph first, then fail as before.
  process.once('uncaughtException', async error => {
    console.error(error);
    for (const capture of captures) await capture().catch(() => {});
    process.exit(1);
  });
}
