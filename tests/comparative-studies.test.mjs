import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const load = (f, name) => new Function(read(f) + `;return ${name}`)();
const D = load('data/comparative-studies.js', 'FOT_COMPARATIVE');
const slugs = ['mormonism', 'jehovahs-witnesses', 'iglesia-ni-cristo', 'kingdom-of-jesus-christ', 'mcgi-ang-dating-daan', 'seventh-day-adventist', 'oneness-pentecostalism', 'pentecostal-charismatic', 'born-again-evangelical', 'communism-marxism', 'freemasonry', 'knights-of-columbus', 'islam', 'atheism-agnosticism'];
test('all fourteen studies are present in order, each with nine sections', () => {
  assert.deepEqual(D.studies.map(s => s.slug), slugs);
  assert.deepEqual(D.sections, ['Founder and History', 'Salvation', 'Worship Style', 'Major Doctrinal Errors', 'Miracle Practices', 'Music and Biblical Worship', 'Beliefs About God and Jesus Christ', 'Biblical Evaluation', 'How to Share the Gospel']);
  assert.equal(D.comparisonSection, 4); assert.equal(D.studies.flatMap(s => s.comparison).length, 94);
  for (const s of D.studies) for (let n = 1; n <= 9; n++) assert.ok(n === D.comparisonSection ? s.comparison.length >= 6 : s.points.filter(p => p.section === n).length >= 2, `${s.slug} section ${n}`);
});
test('categories separate religions, movements, ideologies, fraternal organizations and worldviews', () => {
  const count = Object.fromEntries(D.categories.map(c => [c.id, D.studies.filter(s => s.category === c.id).length]));
  assert.deepEqual(count, { organizations: 5, movements: 4, ideologies: 1, fraternal: 2, worldviews: 2 });
  assert.deepEqual(D.categories.map(c => c.title), ['Religious Organizations', 'Christian Movements and Denominations', 'Ideologies', 'Fraternal Organizations', 'World Religions and Worldviews']);
  for (const s of D.studies) assert.doesNotMatch(s.classification, /\bcult\b/i, s.slug);
});
const PARTS = ['teaching', 'used', 'clarifies', 'divide', 'conclusion'];
const comparisons = [...D.traditions.flatMap(t => t.doctrines.map(d => [t, d])), ...D.studies.flatMap(s => (s.doctrines || []).map(d => [s, d]))];
test('every doctrinal comparison has the five parts in order, with sources and a two-part conclusion', () => {
  assert.equal(D.traditions.map(t => t.slug).join(), 'roman-catholicism');
  assert.equal(D.traditions[0].doctrines.length, 21);
  // Every study has comparisons except the Knights of Columbus, which links to the Roman Catholic ones.
  assert.deepEqual(D.studies.filter(s => s.doctrines).map(s => s.slug), slugs.filter(s => s !== 'knights-of-columbus'));
  // These rest on an authority that is not the Bible, so their supporting part lists no verse.
  const ownAuthority = ['lds-godhead', 'islam-god', 'islam-jesus', 'islam-cross', 'islam-scripture', 'islam-salvation', 'atheism-knowledge', 'atheism-ethics', 'marx-religion', 'mason-god', 'mason-oath', 'islam-judgment', 'islam-prayer', 'kojc-god'];
  assert.deepEqual(comparisons.filter(([, d]) => d.parts.some(p => p.part === 'used' && !p.refs.length)).map(([, d]) => d.slug).sort(), ownAuthority.sort());
  for (const [owner, d] of comparisons) {
    assert.deepEqual([...new Set(d.parts.map(p => p.part))], PARTS, d.slug);
    for (const p of d.parts) {
      if (p.part === 'clarifies' || p.part === 'used' && !ownAuthority.includes(d.slug)) assert.ok(p.refs.length, `${d.slug}: ${p.heading} has no Scripture`);
      if (p.part === 'teaching' || p.part === 'used') assert.ok(p.sources.some(n => ['official', 'primary'].includes(owner.sources[n - 1].kind)), `${d.slug}: ${p.heading} has no official source`);
      for (const n of p.sources) assert.ok(owner.sources[n - 1], `${d.slug}: source ${n}`);
    }
    assert.deepEqual([...new Set(d.parts.filter(p => p.part === 'conclusion').map(p => p.basis))], ['scripture', 'baptist'], d.slug);
  }
});
test('every Scripture reference exists in the KJV data', () => {
  const books = load('data/books.js', 'BIBLE_BOOKS'), at = new Map(books.map(b => [b.KJV, b]));
  let n = 0;
  for (const p of [...D.shared, ...D.studies.flatMap(s => [...s.points, ...s.comparison]), ...comparisons.flatMap(([, d]) => d.parts)]) for (const r of p.refs) {
    const m = r.match(/^(.+) (\d+):(\d+)(?:-(\d+))?$/); assert.ok(m && at.has(m[1]), r);
    assert.ok(+(m[4] || m[3]) <= at.get(m[1]).counts[m[2] - 1], r); n++;
  }
  assert.ok(n > 600, String(n));
});
test('official teachings and allegations are always attributed to a listed source', () => {
  for (const s of D.studies) {
    for (const p of [...s.points, ...s.comparison]) {
      if (['official', 'allegation'].includes(p.basis) && p.heading) assert.ok(p.sources.length, `${s.slug}: ${p.heading}`);
      for (const n of p.sources) assert.ok(s.sources[n - 1], `${s.slug} source ${n}`);
    }
    for (const x of s.sources) assert.ok(x.title && x.publisher && x.published && (!x.url || x.url.startsWith('https://')), s.slug);
  }
  // A source that has no link was not opened, and the page says so.
  for (const s of D.studies) for (const x of s.sources) assert.ok(['opened', 'excerpt', 'not-opened'].includes(x.check) && (x.url || x.check === 'not-opened'), `${s.slug}: ${x.title}`);
  const legal = D.studies.flatMap(s => s.points.filter(p => p.basis === 'allegation').map(p => s.slug));
  assert.deepEqual(legal, ['kingdom-of-jesus-christ']);
});
test('every related study link opens an existing page with the same title', () => {
  const lessons = load('data/lessons.js', 'LESSONS'), theology = load('data/theology.js', 'THEOLOGY'), history = load('data/historical-studies.js', 'FOT_HISTORICAL_STUDIES'), stories = read('js/stories.js'), terms = read('data/terms.js');
  for (const s of D.studies) for (const l of s.links) {
    const title = { lesson: () => lessons.find(x => String(x[0]) === l.target)?.[1], theology: () => theology.find(x => String(x.n) === l.target)?.t, term: () => terms.includes(l.label) && l.label,
      story: () => stories.includes(`{ id: '${l.target}'`) && stories.includes(l.label) && l.label }[l.kind] || (() => history.find(x => String(x.id) === l.target)?.title);
    assert.equal(title(), l.label, `${s.slug} ${l.kind} ${l.target}`);
  }
});
test('the short lessons lead to the matching full study', () => {
  const map = new Function('return ' + read('js/main.js').match(/const FULL_STUDY = (\{[^}]+\})/)[1])();
  for (const [id, slug] of Object.entries(map)) assert.ok(D.studies.find(s => s.slug === slug).links.some(l => l.kind === 'lesson' && l.target === id), `${id} ${slug}`);
});
test('Study entry, lazy loading, offline cache, teaching and presentation are connected', () => {
  const study = read('js/study.js');
  assert.match(study.match(/const STUDY = .*/)[0], /\['comparative', 'Comparative Religion and Doctrinal Studies'\]/); // its own Study category
  assert.doesNotMatch(study, /lesson-comparative|comparativeLessonRows/); // not repeated inside Lessons
  assert.match(study, /tab === 'comparative'\) return viewComparative\(el, \[id, at\]\)/);
  assert.match(study, /tab === 'lesson' && id === 'comparative'\) return viewComparative\(el, \[at, sub\]\)/); // older direct links
  for (const f of ['js/teaching.js', 'js/presentation.js']) {
    const rx = eval(read(f).match(/\/\^#\\\/study\\\/\(\?:lesson\\\/\)\?comparative.*?\[\^\/\]\+\//)[0]);
    for (const s of slugs) assert.ok(rx.test('#/study/lesson/comparative/' + s) && rx.test('#/study/comparative/' + s), s);
    for (const c of D.categories) assert.ok(!rx.test('#/study/lesson/comparative/' + c.id) && !rx.test('#/study/comparative/' + c.id), c.id);
  }
  assert.match(read('js/core.js'), /comparative: \['data\/comparative-studies\.js', 'js\/comparative-studies\.js'\]/);
  const later = read('index.html').match(/<template id="later">([\s\S]*?)<\/template>/)[1];
  for (const f of ['data/comparative-studies.js', 'js/comparative-studies.js']) assert.ok(later.includes(f));
  for (const f of ['js/teaching.js', 'js/presentation.js']) assert.match(read(f), /const isLesson[^\n]*comparative/);
});
