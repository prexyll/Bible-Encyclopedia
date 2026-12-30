// Owner request "FOT — Next Development Update" (2026-12-29), waiting for owner approval: the prophets, kings and icons of
// the Timeline, and one Back instead of two on the connection pages. tests/approved-v257.json holds each new piece of
// js/timeline.js and js/bible.js with the piece it replaced. Undo exactly them, so that everything else stays frozen.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const CHANGES = JSON.parse(fs.readFileSync(new URL('./approved-v257.json', import.meta.url), 'utf8'));
export function beforeV257(file, source) {
  for (const [added, original] of CHANGES[file] || []) {
    assert.equal(source.split(added).length, 2, 'Approved v257 change altered: ' + added.slice(0, 60));
    source = source.replace(added, () => original);
  }
  return source;
}
