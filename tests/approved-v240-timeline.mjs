// The owner approved fixing the Timeline page error (issue #11; "fix both existing application issues", 2026-12-27).
// These are the only changes to js/timeline.js for it: leaving the page cancels what is still to come. No drawing,
// colour, position or zoom code changed. Undo exactly them, so that everything else stays frozen.
import assert from 'node:assert/strict';
const CHANGES = {
  'js/timeline.js': [
    ["  const waits = new Set(); // delayed moves still to come; leaving the page cancels them\n  const later = (fn, ms) => { const id = setTimeout(() => { waits.delete(id); fn(); }, ms); waits.add(id); };\n",
     ""],
    ["    if (!chart.isConnected || !W) return; // el is the app's own page holder and stays; the chart goes with this page",
     "    if (!el.isConnected || !W) return;"],
    ["    if (n >= 0) later(() => { const s = SEGS[STEP1 + n], over = Math.min(X(s[2]) - (W - 44), X(s[1]) - G); if (over > 0) fly(TL.k, TL.x + over / TL.k, 260); }, 120);",
     "    if (n >= 0) setTimeout(() => { if (!el.isConnected) return; const s = SEGS[STEP1 + n], over = Math.min(X(s[2]) - (W - 44), X(s[1]) - G); if (over > 0) fly(TL.k, TL.x + over / TL.k, 260); }, 120);"],
    ["  if (TL.goto) { const g = TL.goto; TL.goto = null; later(() => { act(g); const m = g.match(/^(ev|book):(.+)/); if (m) center(m[1] === 'ev' ? evYear(HISTORY.find(h => h.id === m[2])) : astro(BOOK_STORY[m[2]][0])); }, 50); }\n  // The hidden scroll bar still sends one scroll event after the page is gone. Heard, it reads 0 and throws the view to the start.\n  return () => { hbar.onscroll = null; waits.forEach(clearTimeout); ro.disconnect(); cancelAnimationFrame(raf); cancelAnimationFrame(anim); document.removeEventListener('panelclosed', unsel); $('#panel').onclick = null; };",
     "  if (TL.goto) { const g = TL.goto; TL.goto = null; setTimeout(() => { act(g); const m = g.match(/^(ev|book):(.+)/); if (m) center(m[1] === 'ev' ? evYear(HISTORY.find(h => h.id === m[2])) : astro(BOOK_STORY[m[2]][0])); }, 50); }\n  return () => { ro.disconnect(); cancelAnimationFrame(raf); cancelAnimationFrame(anim); document.removeEventListener('panelclosed', unsel); $('#panel').onclick = null; };"],
  ],
};
export function beforeV240Timeline(file, source) {
  for (const [added, original] of CHANGES[file] || []) {
    assert.equal(source.split(added).length, 2, 'Approved v240 change altered: ' + added.slice(0, 60));
    source = source.replace(added, () => original);
  }
  return source;
}
