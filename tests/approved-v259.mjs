// Owner decisions 2026-12-30, "Proceed with the Timeline corrections for v259": waiting for owner approval to publish.
// tests/approved-v259.json holds each new piece of a file that an older release locks, with the piece of v258 it replaced.
// Undo exactly them, so that everything else stays frozen. Any other change to these files still fails the locks.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const CHANGES = JSON.parse(fs.readFileSync(new URL('./approved-v259.json', import.meta.url), 'utf8'));
export const V259_FILES = ['data/timeline-books.js', 'data/timeline-books.tl.js', 'data/timeline-books.ceb.js', 'js/timeline-books.js'];
export function beforeV259(file, source) {
  for (const [added, original] of CHANGES[file] || []) {
    assert.equal(source.split(added).length, 2, file + ': approved v259 change altered: ' + added.slice(0, 60));
    source = source.replace(added, () => original);
  }
  return source;
}
