// The test system checks itself: a test that does not listen for errors must still fail on one (tests/error-guard.mjs).
// Run:  node tests/error-guard-browser.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fot-guard-'));
const support = pathToFileURL(path.join(process.cwd(), 'tests', 'browser-support.mjs')).href;
// A small test that opens a page, lets `script` run in it and ends without looking at it.
const run = (name, script, before = '') => {
  const file = path.join(dir, name + '.mjs'), shots = path.join(dir, name);
  fs.writeFileSync(file, `import {chromium, launchOptions, expectPageError} from ${JSON.stringify(support)};
${before}
const browser = await chromium.launch(launchOptions), context = await browser.newContext(), page = await context.newPage();
const other = await context.newPage(); // a second page that nobody listens to
await other.setContent('<script>${script}</' + 'script>');
await other.waitForTimeout(400);
await browser.close();
console.log('the test itself finished');
`);
  const env = {...process.env, FAILURE_SHOTS: shots};
  const r = spawnSync(process.execPath, [file], {cwd: process.cwd(), encoding: 'utf8', env, timeout: 120000});
  return {code: r.status, out: r.stdout + r.stderr, shots};
};

try {
  const fine = run('fine', 'document.title = 1');
  assert.equal(fine.code, 0, fine.out);
  for (const [name, script, text] of [
    ['uncaught', 'setTimeout(() => { throw new Error("thrown late"); }, 50)', /thrown late/],
    ['rejection', 'setTimeout(() => Promise.reject(new Error("nobody caught this")), 50)', /nobody caught this/],
  ]) {
    const r = run(name, script);
    assert.equal(r.code, 1, name + ' must fail the test:\n' + r.out);
    assert.match(r.out, /the test itself finished/);
    assert.match(r.out, /FAIL: 1 uncaught page error/);
    assert.match(r.out, text);
    assert.match(fs.readFileSync(path.join(r.shots, 'page-log.txt'), 'utf8'), text);
  }
  const named = run('expected', 'setTimeout(() => { throw new Error("on purpose"); }, 50)', 'expectPageError(/on purpose/);');
  assert.equal(named.code, 0, named.out);
} finally {
  fs.rmSync(dir, {recursive: true, force: true});
}
console.log('PASS error guard: uncaught errors and rejections fail a test that never listened; a named one does not');
