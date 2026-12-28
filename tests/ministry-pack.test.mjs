import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildPack, PACK} from '../tools/build-offline.mjs';

const read = f => fs.readFileSync(f, 'utf8').replaceAll('\r\n', '\n');
test('ministry/pack.json is current (run node tools/build-offline.mjs)', () => assert.equal(read(PACK), buildPack()));
test('the standard offline download holds nothing of the ministry, and the pack holds every lesson file', () => {
  assert.doesNotMatch(read('offline-manifest.json'), /ministry\//);
  const pack = JSON.parse(read(PACK)), listed = new Set(Object.values(pack.files).flat().map(f => f[0].split('?')[0]));
  for (const file of fs.readdirSync('ministry/data')) assert.ok(listed.has('ministry/data/' + file), file);
});
