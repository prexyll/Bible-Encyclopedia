// The final lists of the Timeline, read from the app's own files.   node tools/timeline-inventory.mjs <output folder>
// BOOKS.md, EVENTS.md, PEOPLE.md and PROPHECIES.md: every date, how it is known, and where every prophecy line ends.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { load } from './build-library.mjs';
const out = process.argv[2], run = load(), root = new URL('..', import.meta.url);
const more = f => fs.readFileSync(new URL(f, root), 'utf8');
const c = vm.createContext({}); vm.runInContext(`${more('data/timeline-books.js')};${more('data/timeline-people.js')};this.B=TIMELINE_BOOKS;this.E=TIMELINE_BOOK_EVENTS;this.P=TIMELINE_PEOPLE;`, c);
const HISTORY = run('HISTORY'), PROPHECIES = run('PROPHECIES'), DATES = run('BOOK_DATES');
const yr = y => y == null ? 'no date' : y < 0 ? `${-y} BC` : `AD ${y}`, span = (a, b) => a === b ? yr(a) : `${yr(a)} – ${yr(b)}`;
const SURE = { exact: 'established', about: 'approximate', disputed: 'disputed' }, WHAT = { story: 'the years of its story', ministry: 'the prophet’s ministry', life: 'a life', letter: 'when the letter was sent', words: 'the words and their writers', patmos: 'John on Patmos', none: 'no date in Scripture' };
const cell = s => String(s ?? '').replace(/\|/g, '/').replace(/\n/g, ' '), row = a => `| ${a.map(cell).join(' | ')} |`, table = (h, r) => [row(h), row(h.map(() => '---')), ...r.map(row)].join('\n');
const count = (l, f) => Object.entries(l.reduce((n, x) => (n[f(x)] = (n[f(x)] || 0) + 1, n), {})).map(([k, n]) => `${n} ${k}`).join(', ');
const write = (n, title, intro, body) => fs.writeFileSync(path.join(out, n), `# ${title}\n\nMade by \`node tools/timeline-inventory.mjs\` from the app’s own files. Do not edit by hand.\n\n${intro}\n\n${body}\n`);

write('BOOKS.md', 'All 66 books: where each one stands on the Timeline', `The bar stands at the years in the third column. The writing date is shown only in the popup. ${count(c.B, b => SURE[b[3]])}. Years at the Cross are given for AD 33; with the AD 30 setting they move with it.`,
  table(['No.', 'Book', 'On the chart', 'What the years are', 'How sure', 'How the years are known', 'Written (popup only)'], c.B.map((b, i) => [i + 1, DATES[i][0], b[2] === 'none' ? 'No date given' : span(b[0], b[1]), WHAT[b[2]], SURE[b[3]], b[4], 'about ' + yr(DATES[i][1])])));
const ev = [...HISTORY].sort((a, b) => a.year - b.year), told = f => c.E.filter(e => e.bk === f);
write('EVENTS.md', 'All dated events', `${HISTORY.length} events of the chart (${count(HISTORY, e => SURE[e.certainty])}), then Isaiah and Jeremiah event by event (${c.E.length}). “Foretold” means the prophet said it before it happened; the year is the year it happened.`,
  [['Isaiah', 22], ['Jeremiah', 23]].map(([n, i]) => `## ${n}: ministry ${span(c.B[i][0], c.B[i][1])} (${SURE[c.B[i][3]]})\n\n` + table(['Year', 'How sure', 'Event', 'Told or foretold', 'Scripture', 'What the date rests on'], told(i).map(e => [yr(e.y), SURE[e.c], e.t, e.f ? 'foretold' : 'told', e.r.join('; '), e.s]))).join('\n\n')
  + '\n\n## The chart\n\n' + table(['Year', 'How sure', 'Row', 'Event', 'Scripture'], ev.map(e => [span(e.year, e.end_year ?? e.year), SURE[e.certainty], e.layer, e.title, e.refs])));
write('PEOPLE.md', 'Prophets, kings and other people', `${c.P.length} people. Where Scripture gives no date, none is given.`, table(['Name', 'Row', 'Years', 'How sure', 'What the years are', 'How they are known'], c.P.map(p => [p.n, p.row, p.y ? span(p.y[0], p.y[1]) : 'no date', p.y ? SURE[p.c] : 'not dated', p.m, p.b])));
const FUT = ['Rapture', 'Tribulation', 'Armageddon / Second Coming', 'Millennium', 'Eternity'], STEP = ['Satan released', 'the last rebellion, after the 1,000 years', 'the Great White Throne'], KIND = { fulfil: 'fulfilled', part: 'partly', shadow: 'picture (shadow) of', age: 'church-age view', given: 'spoken or shown', lesson: 'lesson, no date', past: 'looks back to history', possible: 'possible, debated' };
// The same rule as js/timeline.js: these stand between the 1,000 years and Eternity.
const own = more('js/timeline.js').match(/const OWN_STEP = (\{[^}]*\}), LAST_STEP = (\{[^}]*\});/).slice(1).map(x => vm.runInNewContext(`(${x})`));
const at = q => a => a.f != null ? `${a.k === 'shadow' ? 'picture of' : 'still to come'}: ${q.id in own[0] ? STEP[own[0][q.id]] : a.f === 4 && q.id in own[1] ? STEP[own[1][q.id]] : FUT[a.f]}` : a.y != null ? `${KIND[a.k]}: ${yr(a.y)} (${SURE[a.c]})` : KIND[a.k] === 'fulfilled' ? 'today, no date' : KIND[a.k];
const NAME = { fulfilled: 'fulfilled', partly: 'partly fulfilled', future: 'still to come', type: 'a picture (type), not a prophecy' };
write('PROPHECIES.md', 'All prophecies: where every line begins and ends', `${PROPHECIES.length} entries: ${count(PROPHECIES, q => NAME[q.status])}. Nothing still to come has a year. Each step is shown with its verses and the place it points to.`,
  PROPHECIES.map(q => `## ${q.title || q.id}: ${NAME[q.status]}\n\n${q.sum}\n\nGiven: ${yr(q.given)}. Solid line to: ${q.done == null ? 'none' : yr(q.done)}.\n\n` + table(['Step', 'Scripture', 'Label', 'Points to'], q.steps.map(s => [s.t, s.r, s.w, s.at.map(at(q)).join('; ')]))).join('\n\n'));
console.log(count(PROPHECIES, q => q.status), '|', HISTORY.length, c.E.length, c.P.length);
