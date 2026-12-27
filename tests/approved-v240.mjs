// The owner approved fixing the Search page error (issue #15; "fix both existing application issues", 2026-12-27).
// These are the only changes to js/bible.js for it. Undo exactly them, so that everything else stays frozen.
import assert from 'node:assert/strict';
const CHANGES = {
  'js/bible.js': [
    // The same fault in the Bible reader's Compare, Plus and translation buttons (found while fixing #15).
    ["\n  viewBible.stop?.(); // one chapter at a time: an earlier redraw still loading must never write into this one", ''],
    ["let live = true; viewBible.stop = () => { live = false; };", "let live = true;"],
    ["return () => viewBible.stop(); // leaving stops the redraw running now, which a button may have started", "return () => { live = false; };"],
    ["\n  viewSearch.stop?.(); // one search at a time: an older one must never write into this page", ''],
    ["SR.range = e.target.dataset.r; viewSearch(el, [q]); }", "SR.range = e.target.dataset.r; viewSearch.stop?.(); viewSearch(el, [q]); }"],
    ["return () => viewSearch.stop(); // leaving stops the search running now, which a range button may have started", "return () => { live = false; };"],
  ],
};
export function beforeV240(file, source) {
  for (const [added, original] of CHANGES[file] || []) {
    assert.equal(source.split(added).length, 2, 'Approved v240 change altered: ' + added.slice(0, 60));
    source = source.replace(added, () => original);
  }
  return source;
}
