// Run: node --test tests/data.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const { SCENES, PROPHECIES, HISTORY } = new Function(read('data/history.js') + read('js/art.js') + read('js/scenes.js') + ';return {SCENES,PROPHECIES,HISTORY}')();

test('every prophecy has a drawing with one part for each step', () => {
  for (const p of PROPHECIES) {
    assert.ok(SCENES[p.id], `no drawing: ${p.id}`);
    const svg = SCENES[p.id]();
    const parts = [...svg.matchAll(/data-p="(\d+)"/g)].map(m => +m[1]).sort((a, b) => a - b);
    assert.deepEqual(parts, p.steps.map((_, i) => i + 1), p.id);
    assert.ok(!/NaN|undefined|\[object/.test(svg), `bad value in drawing ${p.id}: ${svg.match(/.{60}(NaN|undefined|\[object).{20}/)?.[0]}`);
  }
  assert.equal(Object.keys(SCENES).length, PROPHECIES.length);
});
test('future prophecies never carry a fulfilment year', () => {
  for (const p of PROPHECIES) if (['future', 'type'].includes(p.status)) assert.equal(p.done, null, p.id);
});
test('history has no year 0 and every event has a source', () => {
  for (const e of HISTORY) { assert.notEqual(e.year, 0); assert.ok(e.source, e.id); }
});
