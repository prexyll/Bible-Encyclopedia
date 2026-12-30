// Owner approval 2026-12-30: v260, first page and automatic updates made lighter (docs/v260/AUDIT-AND-PLAN.md, Phase 1).
// tests/approved-v260.json holds each new piece of a file that an older release locks, with the piece of v259 it replaced.
// Undo exactly them, so that everything else stays frozen. Any other change to these files still fails the locks.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const CHANGES = JSON.parse(fs.readFileSync(new URL('./approved-v260.json', import.meta.url), 'utf8'));
export function beforeV260(file, source) {
  for (const [added, original] of CHANGES[file] || []) {
    assert.equal(source.split(added).length, 2, file + ': approved v260 change altered: ' + added.slice(0, 60));
    source = source.replace(added, () => original);
  }
  return source;
}
