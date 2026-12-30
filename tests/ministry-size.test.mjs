// The artwork of the ministry is saved once for all three languages, and stays inside its size limits.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {PACK} from '../tools/build-offline.mjs';

const pack = JSON.parse(fs.readFileSync(new URL(`../${PACK}`, import.meta.url), 'utf8')).files;
const total = list => list.reduce((n, f) => n + f[1], 0);
const picture = f => /\.(?:webp|png|jpe?g|svg|avif)(?:\?|$)/.test(f[0]);

test('shared artwork is not repeated for each language', () => {
  for (const [name, files] of Object.entries(pack)) if (!['art', 'coloring'].includes(name)) assert.deepEqual(files.filter(picture), [], `the part ${name} holds no picture`);
  const drawn = [...pack.art, ...pack.coloring].filter(picture);
  assert.ok(drawn.length > 100);
  assert.equal(new Set(drawn.map(f => f[0])).size, drawn.length, 'each file is listed once');
  assert.equal(new Set(drawn.map(f => f[2])).size, drawn.length, 'no picture is stored twice under two names');
  assert.deepEqual(drawn.filter(f => /[.-](?:en|tl|ceb)\.\w+(?:\?|$)/.test(f[0])), [], 'no picture is made for one language');
});
test('the artwork stays inside its limits', () => {
  assert.ok(total(pack.art) <= 10_500_000, `pictures ${total(pack.art)}`);
  assert.ok(total(pack.coloring) <= 6_000_000, `coloring sheets ${total(pack.coloring)}`);
});
