// Fails a browser test when any page raised an uncaught error or an unhandled promise rejection, whether or not the
// test was listening, in every window and every page it opened. It also keeps the console errors for the failure
// folder. Loaded by tests/browser-support.mjs and by tests/run.mjs (through capture-on-failure.mjs).
// An error a test causes on purpose is named first:  expectPageError(/on purpose/)
import fs from 'node:fs';
import path from 'node:path';

const state = globalThis.pageErrorGuard ||= {errors: [], expected: [], console: [], hooked: false};

export const expectPageError = pattern => state.expected.push(pattern);
export const recordPageError = (text, where = '') => state.errors.push({text: String(text), where});
globalThis.recordPageError = recordPageError; // tests/cdp-support.mjs drives Chrome without Playwright

const watchContext = context => {
  if (context.pageErrorsWatched) return context;
  context.pageErrorsWatched = true;
  // 'weberror' covers every page of the window, the ones opened later included.
  context.on('weberror', e => recordPageError(e.error()?.stack || e.error()?.message || e.error(), e.page()?.url()));
  // Anything the Content Security Policy stops is a fault too: a page of the app must never need what the policy forbids (v267).
  context.on('console', m => { if (m.type() === 'error' && /Content Security Policy/.test(m.text())) recordPageError(m.text(), m.page()?.url()); if (m.type() === 'error' || m.type() === 'warning') state.console.push(`${m.type()}  ${m.text().slice(0, 300)}`); if (state.console.length > 200) state.console.shift(); });
  return context;
};
const watchBrowser = browser => {
  const newContext = browser.newContext.bind(browser), newPage = browser.newPage.bind(browser);
  browser.newContext = async (...args) => watchContext(await newContext(...args));
  browser.newPage = async (...args) => { const page = await newPage(...args); watchContext(page.context()); return page; };
  return browser;
};

if (!state.hooked) {
  state.hooked = true;
  let playwright = null;
  try { playwright = await import(process.env.PLAYWRIGHT_MODULE || 'playwright'); } catch { /* a test that does not use it */ }
  const chromium = playwright?.chromium || playwright?.default?.chromium;
  if (chromium) {
    const launch = chromium.launch.bind(chromium), persistent = chromium.launchPersistentContext.bind(chromium);
    chromium.launch = async (...args) => watchBrowser(await launch(...args));
    // A page can exist before we are listening here: it has not loaded the app yet, so nothing is missed.
    chromium.launchPersistentContext = async (...args) => watchContext(await persistent(...args));
  }

  process.on('exit', () => {
    const bad = state.errors.filter(e => !state.expected.some(r => r.test(e.text)));
    const dir = process.env.FAILURE_SHOTS; // tests/run.mjs keeps this folder when the test fails
    if (dir && (bad.length || state.console.length)) {
      try {
        fs.mkdirSync(dir, {recursive: true});
        fs.writeFileSync(path.join(dir, 'page-log.txt'), [...bad.map(e => `UNCAUGHT  ${e.where}\n${e.text}`), ...state.console].join('\n') + '\n');
      } catch { /* the log is a help, not a result */ }
    }
    if (!bad.length) return;
    const seen = [...new Set(bad.map(e => e.text.split('\n').slice(0, 3).join(' | ')))];
    console.error(`FAIL: ${bad.length} uncaught page error${bad.length === 1 ? '' : 's'} in this test:\n  ${seen.slice(0, 10).join('\n  ')}`);
    process.exitCode = 1;
  });
}
