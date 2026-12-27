// The owner approved fixing the Search page error (issue #15; "fix both existing application issues", 2026-12-27).
// These are the only changes to js/bible.js for it. Undo exactly them, so that everything else stays frozen.
import assert from 'node:assert/strict';
const CHANGES = {
  'js/bible.js': [
    // Low-end devices and slow internet (owner, 2026-12-27): search asks for a few books at a time and stops when left.
    ["    // A few books at a time: a search that is left stops asking, so the next page does not wait behind all 66.\n    const books = async edition => {\n      const got = new Array(ids.length); let next = 0;\n      await Promise.all(Array.from({ length: 8 }, async () => {\n        for (let i; live && (i = next++) < ids.length;) got[i] = await loadBook(edition, ids[i]).then(value => ({ status: 'fulfilled', value }), reason => ({ status: 'rejected', reason }));\n      }));\n      return got;\n    };\n", ''],
    ["let bs = await books(ed), used = ed;", "let bs = await Promise.allSettled(ids.map(i => loadBook(ed, i))), used = ed;"],
    ["bs = await books('KJV');", "bs = await Promise.allSettled(ids.map(i => loadBook('KJV', i)));"],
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
