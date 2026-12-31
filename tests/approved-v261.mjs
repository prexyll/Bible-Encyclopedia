// v261 (approved by the owner, 2026-12-31): daily Bible reading with progress, and full language names; v262: one choice in the language list is enough (docs/v261/README.md).
// tests/approved-v261.json holds each new piece of a file that an older release locks, with the piece of v260 it replaced.
// Undo exactly them, so that everything else stays frozen. Any other change to these files still fails the locks.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const CHANGES = JSON.parse(fs.readFileSync(new URL('./approved-v261.json', import.meta.url), 'utf8'));
export function beforeV261(file, source) {
  for (const [added, original] of CHANGES[file] || []) {
    assert.equal(source.split(added).length, 2, file + ': approved v261 change altered: ' + added.slice(0, 60));
    source = source.replace(added, () => original);
  }
  return source;
}
