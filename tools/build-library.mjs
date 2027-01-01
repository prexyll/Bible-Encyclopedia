// Writes data/teaching-library.js: the small list the Teaching Library searches.
// It holds only titles, categories, search words and verse ranges; the teaching itself stays where it is.
// Run after changing any teaching data:  node tools/build-library.mjs   (tests check it is up to date)
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = 'data/teaching-library.js';
const DATA = ['books', 'history', 'timeline', 'places', 'terms', 'lessons', 'curriculum-lessons', 'fot-daniel-lesson', 'fot-gospel-five-things',
  'fot-gospel-roads', 'fot-gospel-three-standards', 'strongs', 'gospel-harmony', 'gospel-chronology', 'theology', 'comparative-studies',
  'passage-notes', 'discipleship', 'survey', 'bc-ad-lessons', 'bible-history-lessons', 'historical-studies', 'calendar-lessons', 'reading-plan',
  'visuals', 'atlas', 'map-study', 'map-wild', 'jesus-lessons', 'related-studies', 'topic-lessons', 'tribes', 'tribulation',
  'encyclopedia-index', 'encyclopedia-terms', 'encyclopedia-people', 'encyclopedia-places'];
const CODE = ['art', 'scenes', 'stories', 'biblestory', 'dispensations', 'trail', 'lines', 'atlas', 'tribes', 'tribulation', 'fot-content', 'fot-library'];

export function load() {
  const context = vm.createContext({ console, document: { addEventListener() {} }, addEventListener() {}, LANG: 'en' });
  const run = (code, filename) => vm.runInContext(code, context, { filename });
  const file = f => run(fs.readFileSync(path.join(ROOT, f), 'utf8'), f);
  for (const name of DATA) file(`data/${name}.js`);
  // As js/curriculum.js does: lessons 103 and up join the lesson list.
  run('Object.assign(LESSON_TOPICS, CURRICULUM_TOPICS); LESSONS.push(...CURRICULUM);', 'curriculum');
  // The verse reader and group names are the app's own, taken from js/core.js.
  const core = fs.readFileSync(path.join(ROOT, 'js/core.js'), 'utf8');
  const between = (from, to) => { const a = core.indexOf(from), b = core.indexOf(to, a); if (a < 0 || b < 0) throw Error('js/core.js changed: ' + from); return core.slice(a, b); };
  run("const EDITIONS = { KJV: 'KJV', ADB: 'ADB', BUGNA: 'BUGNA' };\n" + between('const CODES =', 'const refName =') + between('const PGROUPS', '\nconst pById')
    + '\nconst crossYear = () => 33, NOW = 2026;\n' + between('const atCross', '// End of the Cross rule.'), 'js/core.js (parts)');
  // Bisaya titles: the list at the top of js/ceb.js.
  const titles = fs.readFileSync(path.join(ROOT, 'js/ceb.js'), 'utf8').match(/const CEB_TITLES = `[\s\S]*?`;/);
  if (!titles) throw Error('js/ceb.js changed: CEB_TITLES');
  run(titles[0], 'js/ceb.js (titles)');
  for (const name of CODE) file(`js/${name}.js`);
  return run;
}

export function build() {
  const run = load();
  const library = run('FOTLibrary'), parseRef = run('parseRef'), ceb = run('typeof CEB_TITLES === "string" ? CEB_TITLES : ""');
  const bisaya = new Map(ceb.trim().split('\n').map(x => x.split('|')));
  const categories = library.CATEGORIES;
  const subs = categories.map(() => []);
  const fold = s => String(s).normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, '');
  const COMMON = new Set('that this with from what when where which will have been they them their there these those into your about over than then also does more most only some such very christ jesus'.split(' '));
  const wordsOf = (keys, title) => {
    const own = new Set(fold(title).split(/[^a-z0-9ñ]+/));
    return [...new Set(fold(keys.join(' ')).split(/[^a-z0-9ñ]+/).filter(w => w.length > 3 && !COMMON.has(w) && !own.has(w)))].join(' ');
  };
  const point = (b, c, v) => b * 1e6 + c * 1e3 + v;
  function ranges(refs = []) {
    const found = [];
    for (const item of refs) for (const text of String(item).split(';')) {
      const r = parseRef(text.trim()) || parseRef(text.split(',')[0].trim());
      if (r) found.push([point(r.b, r.c, r.v || 0), point(r.b, r.c2 || r.c, r.v ? r.v2 || r.v : 999)]);
    }
    found.sort((a, b) => a[0] - b[0]);
    const merged = [];
    for (const [a, b] of found) {
      const last = merged[merged.length - 1];
      if (last && a <= last[1] + 1) last[1] = Math.max(last[1], b); else merged.push([a, b]);
    }
    return merged.map(([a, b]) => a.toString(36) + (b > a ? '-' + (b - a).toString(36) : '')).join(' ');
  }
  const seen = new Set();
  const items = library.all().map((e, at) => {
    if (seen.has(e.id)) throw Error('Two library items are numbered ' + e.id);
    seen.add(e.id);
    if (e.cat < 0) throw Error('Unknown category for ' + e.id);
    const sub = String(e.sub);
    if (!subs[e.cat].includes(sub)) subs[e.cat].push(sub);
    const row = [e.id, e.cat, subs[e.cat].indexOf(sub), e.title, wordsOf(e.keys || [], e.title), ranges(e.refs), e.ceb || bisaya.get(e.title) || '', e.tl || ''];
    while (row.length > 4 && !row[row.length - 1]) row.pop();
    return { at, cat: e.cat, row };
  }).sort((a, b) => a.cat - b.cat || a.at - b.at).map(x => x.row);
  return '// Generated by tools/build-library.mjs from the app’s own teaching data. Do not edit by hand.\n'
    + `const FOT_LIBRARY = {"subs":${JSON.stringify(subs)},"items":[\n${items.map(x => JSON.stringify(x)).join(',\n')}\n]};\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const text = build();
  fs.writeFileSync(path.join(ROOT, OUT), text);
  console.log(`${OUT}: ${text.split('\n').length - 4} items, ${(text.length / 1024).toFixed(0)} KB`);
}
