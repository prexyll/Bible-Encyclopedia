// v265 (approved by the owner, 2027-01-01; review branch, not released): the Tribulation chart as Bible Drawing 71, the
// event order that follows it and the records that say it (docs/revelation-chronology). tests/approved-v265.json holds
// each new piece of a file that an older release locks, with the piece of v264 it replaced. Undo exactly them and the
// version number, so that everything else stays frozen.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const CHANGES = JSON.parse(fs.readFileSync(new URL('./approved-v265.json', import.meta.url), 'utf8'));
export function beforeV265(file, source) {
  source = source.replaceAll('?v=265', '?v=264').replace("textContent = 'v265'", "textContent = 'v264'").replace('id="fot-version">v265<', 'id="fot-version">v264<');
  for (const [added, original] of CHANGES[file] || []) {
    assert.equal(source.split(added).length, 2, file + ': approved v265 change altered: ' + added.slice(0, 60));
    source = source.replace(added, () => original);
  }
  return source;
}
