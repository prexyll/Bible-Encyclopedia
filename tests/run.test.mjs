import test from 'node:test';
import assert from 'node:assert/strict';
import {ALONE, AREAS, SPEED} from './test-areas.mjs';
import fs from 'node:fs';
import {browserTests, select, versionOnly, levelTests, LEVELS, QUICK} from './run.mjs';

const every = browserTests();

test('every browser test belongs to a feature, so a Targeted Check cannot forget it', () => {
  const listed = new Set(Object.values(AREAS).flatMap(a => a.tests));
  assert.deepEqual(every.filter(t => !listed.has(t)), []);
});

test('no list names a test that does not exist', () => {
  for (const name of [...Object.values(AREAS).flatMap(a => a.tests), ...QUICK, ...ALONE]) assert.ok(every.includes(name), name);
});

test('a change selects its own feature', () => {
  const print = select(['js/print-studio.js', 'css/print-studio.css']);
  assert.equal(print.full, false);
  assert.deepEqual(print.tests, ['offline-browser', 'print-sections-browser', 'print-studio-browser', 'startup-browser']);
  assert.ok(select(['js/fot-hymnal-app.js']).tests.includes('fot-hymnal-browser'));
  assert.ok(select(['data/prophecy.js', 'js/prophecy.js']).tests.includes('prophecy-lines-browser'));
  assert.deepEqual(select(['tests/baptism-browser.mjs']).tests, ['baptism-browser']);
});

test('a shared or unknown file runs everything; documents run no browser test', () => {
  for (const file of ['js/core.js', 'index.html', 'css/app.css', 'js/something-new.js', 'data/something-new.js', 'tests/browser-support.mjs'])
    assert.equal(select([file]).full, true, file);
  const docs = select(['PLAN.md', 'tools/fot_master.py', 'offline-manifest.json']);
  assert.deepEqual([docs.full, docs.tests], [false, []]);
});

test('a change of version number alone is ignored; any other change is not', () => {
  const moved = '--- a/sw.js\n+++ b/sw.js\n-const V = "be-v238";\n+const V = "be-v239";\n-<link href="a.css?v=238">\n+<link href="a.css?v=239">';
  assert.equal(versionOnly(moved), true);
  assert.equal(versionOnly(moved + '\n+const extra = 1;'), false);
  assert.equal(versionOnly('-let limit = 5;\n+let limit = 6;'), false);
  assert.equal(versionOnly(''), false);
});

test('the low-end and stress levels have tests, kept out of the Full Regression', () => {
  for (const level of LEVELS) {
    assert.ok(levelTests(level).length, level);
    assert.deepEqual(levelTests(level).filter(t => every.includes(t)), []);
  }
});

// A test that goes on after a click or a key press failed has checked nothing (this happened to the prophecy zoom).
test('no browser test swallows a failed action', () => {
  const action = /\.(click|dblclick|tap|fill|press|type|check|uncheck|selectOption|hover|dragTo|setInputFiles|goto|goBack)\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)\s*\.catch\b/;
  const silent = /\?\.(click|focus|submit)\(\)|\?\.dispatchEvent\(/; // does nothing when the thing is not there
  const bad = [];
  for (const file of fs.readdirSync(new URL('.', import.meta.url)).filter(f => f.endsWith('.mjs') && !f.endsWith('.test.mjs')))
    fs.readFileSync(new URL(file, import.meta.url), 'utf8').split('\n').forEach((line, i) => { if (action.test(line) || silent.test(line)) bad.push(`${file}:${i + 1}`); });
  assert.deepEqual(bad, []);
});
