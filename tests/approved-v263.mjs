// v263 (requested by the owner, 2026-12-31; not yet approved for release): search totals with Show more and Show fewer,
// Timeline names, legend, Tagalog and Cebuano words and the new-reader hint, the Home buttons, and history loaded later
// (docs/v263/README.md). tests/approved-v263.json holds each new piece of a file that an older release locks, with the
// piece of v262 it replaced. Undo exactly them and the version number, so that everything else stays frozen.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const CHANGES = JSON.parse(fs.readFileSync(new URL('./approved-v263.json', import.meta.url), 'utf8'));
export function beforeV263(file, source) {
  source = source.replaceAll('?v=263', '?v=262').replace("textContent = 'v263'", "textContent = 'v262'").replace('id="fot-version">v263<', 'id="fot-version">v262<');
  for (const [added, original] of CHANGES[file] || []) {
    assert.equal(source.split(added).length, 2, file + ': approved v263 change altered: ' + added.slice(0, 60));
    source = source.replace(added, () => original);
  }
  return source;
}
