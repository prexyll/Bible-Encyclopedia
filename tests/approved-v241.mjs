// Owner request "FOT v241 — Usability and Consistency Improvements" (2026-12-27), waiting for owner approval.
// The only changes to the protected files js/bible.js, js/timeline.js, js/prophecy.js and js/biblestory.js. Undo exactly them, newest first,
// so that everything else stays frozen. Each new piece must appear exactly once.
import assert from 'node:assert/strict';
const CHANGES = {
  'js/prophecy.js': [
    // Chronology: the prophecy pages and the end-times chart follow the choice (Daniel's Seventy Weeks keeps AD 33).
    ['<em>${esc(prophecyWords(p, s.w))}</em>', '<em>${esc(s.w)}</em>'],
    ["<p class=\"lead\">${esc(prophecyWords(p, p.sum))}</p>${timesOf(p)}${p.id === 'weeks' && crossYear() === 30 ? '<p class=\"note\">This count of the weeks is worked out with the Cross in AD 33.</p>' : ''}", '<p class="lead">${esc(p.sum)}</p>${timesOf(p)}'],
    ['const card = ([title, saved, , pid], i) => {\n    const when = bothYears(saved);\n', 'const card = ([title, when, , pid], i) => {\n'],
    ['<p class="meta">${esc(bothYears(when))}</p>${refList(refs)', '<p class="meta">${esc(when)}</p>${refList(refs)'],
  ],
  'js/biblestory.js': [
    // Chronology: the story parts follow the choice, "The church begins" (part 14) included.
    ["`${h.a < 0 && h.b < 0 ? fy(astro(h.a)).replace(' BC', '') : fy(astro(storyYear(h.a)))} to ${h.b === 2026 ? 'today' : fy(astro(storyYear(h.b)))}`", "`${h.a < 0 && h.b < 0 ? fy(astro(h.a)).replace(' BC', '') : fy(astro(h.a))} to ${h.b === 2026 ? 'today' : h.b === 33 ? fy(crossYear()) : fy(astro(h.b))}`"],
    ["y === 'cross' ? crossYear() : y === 'baptism' ? atCross(29) : astro(y)", "y === 'cross' ? crossYear() : y === 'baptism' ? crossYear() - 4 : astro(y)"],
  ],
  'js/bible.js': [
    // Chronology: the year shown beside a history event in Search follows the Cross AD 33 / AD 30 choice.
    ['${esc(e.title)}, ${fy(astro(histYear(e)))}', '${esc(e.title)}, ${fy(astro(e.year))}'],
  ],
  'js/timeline.js': [
    // Chronology: one rule in js/core.js for every date that hangs on the year of the Cross.
    ['const evYear = e => astro(histYear(e));', "const evYear = e => { const c = crossYear(); if (c === 30) { if (e.id === 'cross' || e.id === 'pentecost') return 30; if (e.id === 'baptism') return 26; } return astro(e.year); };"],
    ['[s[1], s[2]].map(storyYear);', "[s[1], s[2]].map(y => y === 33 ? crossYear() : y === 29 ? evYear(HISTORY.find(e => e.id === 'baptism')) : y);"],
    ["n: i + 1, a: p(astro(storyYear(h.a))), b: p(astro(storyYear(h.b))) }))", "n: i + 1, a: p(astro(h.a)), b: p(astro(h.b)) }))"],
    ['const a = p(astro(storyYear(s0))), b = i === 65 ? p(PHASES[FUT][1]) - 4 : Math.max(p(astro(storyYear(s1))), a + 5)', 'const a = p(astro(s0)), b = i === 65 ? p(PHASES[FUT][1]) - 4 : Math.max(p(astro(s1)), a + 5)'],
    ['a < 0 && b < 0 ? -a : fy(astro(storyYear(a)))} to ${fy(astro(storyYear(b)))}', 'a < 0 && b < 0 ? -a : fy(astro(a))} to ${fy(astro(b))}'],
    ["${p.given != null ? 'about ' + fy(astro(prophecyYear(p, p.given))) : 'see steps'}", "${p.given != null ? 'about ' + fy(astro(p.given)) : 'see steps'}"],
    ["${p.status === 'partly' ? ' in part' : ''}: ${fy(astro(prophecyYear(p, p.done)))}", "${p.status === 'partly' ? ' in part' : ''}: ${fy(astro(p.done))}"],
    ['<p>${linkify(crossGaps(I.d))}</p>', '<p>${linkify(I.d)}</p>'],
    ['<p>${esc(crossGaps(e.text))}</p>${(f => f.length', '<p>${esc(e.text)}</p>${(f => f.length'],
  ],
};
export function beforeV241(file, source) {
  for (const [added, original] of CHANGES[file] || []) {
    assert.equal(source.split(added).length, 2, 'Approved v241 change altered: ' + added.slice(0, 60));
    source = source.replace(added, () => original);
  }
  return source;
}
