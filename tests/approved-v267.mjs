// v267 (asked for by the owner, 2027-01-01): the Administrator panel, lessons with marks and translations, the Cebuano hymnal with one
// password for each installation, and My Songs (docs/v267/README.md). approved-v267.json holds, for each file that an older release
// locks, every changed piece as [new, old]. Undo exactly those pieces and the version number: any other change still fails the tests.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const CHANGES = JSON.parse(fs.readFileSync(new URL('./approved-v267.json', import.meta.url), 'utf8'));
// Corrections published from the Administrator panel (tools/fot_admin.py) are written down in db/admin-edits.json with the text each
// one replaced. They are undone first, the newest first, so an ordinary correction never breaks or weakens a test of approved text.
const LOG = new URL('../db/admin-edits.json', import.meta.url), EDITS = fs.existsSync(LOG) ? JSON.parse(fs.readFileSync(LOG, 'utf8')) : [];
const NOW = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8').match(/be-v(\d+)/)[1];
const undo = (file, source, now, old, what) => { assert.equal(source.split(now).length, 2, `${file}: ${what} must stand there once: ${now.slice(0, 80)}`); return source.replace(now, () => old); };
export const beforeAdminEdits = (file, source) => EDITS.toReversed().reduce((text, edit) => edit.files[file] ? undo(file, text, ...edit.files[file], 'the published correction') : text, source);
// Files that only the panel adds: its record, and lessons in Tagalog or Cebuano.
export const fromPanel = file => file === 'db/admin-edits.json' || /^data\/(lessons|theology|discipleship|jesus-lessons|related-studies|bible-history-lessons|bc-ad-lessons|calendar-lessons)\.(tl|ceb)\.js$/.test(file);
export function beforeV267(file, source) {
  source = beforeAdminEdits(file, source);
  for (const [now, old] of CHANGES[file] || []) source = undo(file, source, now, old, 'the approved v267 text');
  // A correction published from the panel raises the number too, so the number of today counts as 267.
  for (const v of new Set(['267', NOW])) source = source.replaceAll('?v=' + v, '?v=266').replace(`textContent = 'v${v}'`, "textContent = 'v266'").replace(`id="fot-version">v${v}<`, 'id="fot-version">v266<');
  return source;
}
