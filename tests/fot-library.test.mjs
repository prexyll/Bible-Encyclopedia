// The Teaching Library: its index matches the data, every item builds, and search finds by title, category and verse.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { build, load } from '../tools/build-library.mjs';

const read = f => fs.readFileSync(f, 'utf8');
const index = vm.runInNewContext(read('data/teaching-library.js') + ';FOT_LIBRARY');

test('the library index is up to date with the teaching data', () => {
  assert.equal(read('data/teaching-library.js').replaceAll('\r\n', '\n'), build(), 'run: node tools/build-library.mjs');
});

test('every item has a known kind, a category and a unique number', () => {
  const run = load(), library = run('FOTLibrary');
  const ids = index.items.map(x => x[0]);
  assert.equal(new Set(ids).size, ids.length);
  for (const [id, cat, sub, title] of index.items) {
    assert.ok(library.KINDS[library.kindOf(id)], 'kind of ' + id);
    assert.ok(library.CATEGORIES[cat] && index.subs[cat][sub] && title, 'listing of ' + id);
  }
  // Numbers kept by saved schedules.
  for (const id of ['lesson:1', 'theology:1', 'daniel', 'gospel:five', 'gospel:standards']) assert.ok(ids.includes(id), id);
  for (const kind of library.kinds()) assert.ok(ids.some(id => library.kindOf(id) === kind), 'no items of kind ' + kind);
});

test('search by title, topic, category and Scripture reference', () => {
  const run = load(), library = run('FOTLibrary');
  const find = (q, more) => library.search(index, { q, ...more }).map(x => x.id);
  assert.equal(find('why we can trust')[0], 'lesson:1');
  assert.ok(find('tabernacle lampstand').includes('lesson:129'), 'words from the sections');
  assert.ok(find('john 3:16').length > 5, 'by verse');
  assert.ok(find('Daniel 9:25').includes('prophecy:weeks'));
  assert.ok(find('Ang Kapitoan ka Semana').includes('prophecy:weeks'), 'by the Bisaya title');
  const maps = library.search(index, { cat: library.CATEGORIES.indexOf('Bible Maps') });
  assert.ok(maps.length > 100 && maps.every(x => /^(map|wild):/.test(x.id)));
  assert.equal(find('zzzzz').length, 0);
});

test('every item builds into sections with something to show', () => {
  // The same data the app loads when an item is chosen; the drawing functions need the app's own helpers.
  const run = load();
  for (const f of ['data/curriculum-lessons.js']) assert.ok(fs.existsSync(f));
  run(read('js/curriculum.js').match(/const SATAN_STEPS[\s\S]*?\];/)?.[0] || 'const SATAN_STEPS = [];');
  run(read('js/curriculum.js').match(/function tabernacleDiagram\(\) \{[\s\S]*?\n\}/)[0]);
  run(read('js/calendar.js'));
  run(read('js/calendar-tools.js').match(/const FOTCalendarTools = \(\(\) => \{[\s\S]*?\n\}\)\(\);/)[0]);
  run(read('js/timeline.js').match(/const ERA_ART[\s\S]*?\n\];/)?.[0] || read('js/timeline.js').match(/const ERA_ART = [\s\S]*?\}\)\(\);/)[0]);
  run(read('js/map.js').match(/const mercY = .*;/)[0]);
  run(read('js/fot-library-art.js'));
  const library = run('FOTLibrary');
  const problems = [];
  for (const [id] of index.items) {
    try {
      const doc = library.find(id).make();
      doc.sections.push(...library.extras(id));
      const shown = doc.sections.flatMap(s => s.parts ? s.parts.map(p => ({ ...p, heading: p.heading || s.heading })) : [s])
        .filter(s => s.text || s.rows || s.art || s.visual || s.refs?.length);
      if (!doc.title || !shown.length) problems.push(id + ': empty');
      for (const s of shown) {
        if (s.art && (!s.art.startsWith('<svg') || /NaN|undefined/.test(s.art))) problems.push(`${id}: bad drawing in ${s.heading}`);
        if (/\bundefined\b|\[object|NaN/.test(`${s.heading} ${s.text} ${(s.rows || []).flat().join(' ')}`)) problems.push(`${id}: bad words in ${s.heading}`);
      }
    } catch (error) { problems.push(id + ': ' + error.message); }
  }
  assert.deepEqual(problems.slice(0, 20), [], `${problems.length} problems`);
});

test('all 52 Jesus Ministry lessons are listed, searchable and complete', () => {
  const run = load(), library = run('FOTLibrary');
  run(read('js/map.js').match(/const mercY = .*;/)[0]);
  run(read('js/fot-library-art.js'));
  const lessons = run('JESUS_LESSONS'), periods = run('GOSPEL_CHRONOLOGY').periods, parseRef = run('parseRef');
  const ids = Array.from(lessons, x => 'jesus:' + x.n), find = q => library.search(index, { q }).map(x => x.id);
  assert.equal(lessons.length, 52);
  assert.equal(lessons.flatMap(x => x.records).length, 320, 'every chronology record stays in one lesson');
  assert.deepEqual(Array.from(index.items.filter(x => x[0].startsWith('jesus:')), x => x[0]), ids, 'listed once each, in order');
  // By title, subject, Scripture reference and historical period.
  assert.equal(find('Sermon on the Mount')[0], 'jesus:21');
  assert.deepEqual(ids.filter(id => !find('jesus life and ministry').includes(id)), []);
  assert.deepEqual(ids.filter(id => !find('jesus lesson').includes(id)), []);
  assert.ok(find('Matthew 5:3').includes('jesus:21'), 'by verse');
  assert.ok(find('John 1:14').includes('jesus:1'));
  assert.ok(find('good samaritan').includes('jesus:34'), 'by subject');
  let at = 0;
  for (const period of periods) {
    const mine = ids.slice(at, at += period.groups.length), found = find(period.t.replace(/^\d+\.\s*/, ''));
    assert.deepEqual(mine.filter(id => !found.includes(id)), [], 'by period ' + period.t);
    const sub = index.subs[library.CATEGORIES.indexOf('Life of Christ')].indexOf(period.t);
    const filtered = Array.from(library.search(index, { cat: library.CATEGORIES.indexOf('Life of Christ'), sub }), x => x.id);
    assert.deepEqual(filtered.filter(id => id.startsWith('jesus:')), mine, 'period filter ' + period.t);
  }
  // Nothing of a lesson is dropped on the way to the slides.
  const flat = text => text.replace(/\*\*/g, '');
  let maps = 0; const drawings = new Set();
  for (const lesson of lessons) {
    const parts = library.find('jesus:' + lesson.n).make().sections.flatMap(s => s.parts || [s]);
    const words = parts.map(p => p.text).join('\n'), refs = parts.flatMap(p => p.refs);
    for (const [kind, , body] of lesson.blocks) {
      if (kind === 'text') assert.ok(words.includes(flat(body)), `lesson ${lesson.n}: text missing: ${body.slice(0, 50)}`);
      if (kind === 'list') for (const x of JSON.parse(body)) assert.ok(words.includes(flat(x)), `lesson ${lesson.n}: list line missing`);
      if (kind === 'table') for (const cell of JSON.parse(body).slice(1).flat()) assert.ok(words.includes(flat(cell)), `lesson ${lesson.n}: table cell missing: ${cell}`);
      if (kind === 'passage') for (const ref of body.split('|')) {
        assert.ok(refs.includes(ref.trim()), `lesson ${lesson.n}: passage missing: ${ref}`);
        assert.ok(parseRef(ref)?.b && parseRef(ref).c, `lesson ${lesson.n}: cannot read ${ref}`);
      }
    }
    const wanted = lesson.blocks.filter(b => b[0] === 'map').length;
    assert.equal(parts.filter(p => p.art).length, wanted, `lesson ${lesson.n}: every map of the lesson is drawn`);
    maps += wanted;
    for (const p of parts) if (p.visual) drawings.add(`${lesson.n}:${p.visual}`);
  }
  assert.equal(maps, 55);
  // Each Life of Christ drawing sits with the lesson that reads the most of its verses.
  assert.deepEqual([...drawings].sort((a, b) => parseInt(a) - parseInt(b)), ['1:38', '3:39', '6:40', '20:41', '24:43', '25:42', '43:44', '48:45', '50:46', '51:46', '52:47']);
});
