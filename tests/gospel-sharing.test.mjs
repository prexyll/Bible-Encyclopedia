import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const load = (f, name) => new Function(read(f) + `;return ${name}`)();
const five = load('data/fot-gospel-five-things.js', 'FOT_GOSPEL_FIVE_THINGS'), roads = load('data/fot-gospel-roads.js', 'FOT_GOSPEL_ROADS');
test('the five points, their order and all seven Gospel Roads are preserved', () => {
  assert.deepEqual(five.sections.map(s => s.title), ['Sin', 'Death', 'Judgment', 'Hell', 'Heaven', 'How to Respond to the Gospel']);
  assert.deepEqual(roads.map(r => r.id), ['romans', 'john', 'corinthians', 'acts', 'ephesians', 'isaiah', 'revelation']);
  assert.equal(roads.flatMap(r => r.steps).length, 33);
});
const standards = load('data/fot-gospel-three-standards.js', 'FOT_GOSPEL_STANDARDS');
const THREE = [['1. Be Holy', '1 Peter 1:16'], ['2. Without Shedding of Blood', 'Hebrews 9:22'], ['3. Without Faith It Is Impossible to Please God', 'Hebrews 11:6']];
test('Five Things shows the three requirements with their verses and no explanations', () => {
  assert.deepEqual(five.sinTypes.map(s => s.title.slice(0, 21)), ['A. Sins of Commission', 'B. Sins of Omission —']);
  assert.deepEqual(five.requirements.map(r => [r.title, r.refs]), [['Three Requirements of God', ''], ...THREE]);
  assert.deepEqual(five.requirements.map(r => r.explanation), ['', '', '', '']);
});
test('the complete lesson uses the three requirements as its structure and keeps the earlier references', () => {
  assert.deepEqual(standards.sections.map(s => s.title), THREE.map(t => t[0]));
  assert.deepEqual(standards.sections.map(s => s.points.length), [4, 4, 4]);
  const refs = standards.sections.flatMap(s => [s.refs, ...s.points.map(p => p.refs)]).flatMap(r => r.split('; '));
  for (const ref of ['2 Corinthians 5:21', 'Romans 3:21-28', '1 Peter 1:18-19', 'Ephesians 2:8-9', '1 Corinthians 15:1-4',
    'Psalms 145:17', 'Romans 3:10', 'Isaiah 64:6', 'James 2:10', 'Galatians 3:10', 'Romans 3:20', 'Matthew 22:37-40', 'Matthew 5:48',
    '1 Peter 1:15-16', '1 John 1:8', 'Romans 5:8', 'Philippians 3:9', 'Romans 6:23', 'Matthew 3:17']) assert.ok(refs.includes(ref), ref);
  assert.equal(refs.length, new Set(refs).size, 'a passage is shown twice');
  const text = standards.sections.flatMap(s => s.points).map(p => p.explanation).join(' ');
  assert.match(standards.intro, /not three works/); assert.match(text, /Good works do not buy salvation/); assert.match(text, /shall never perish/);
});
test('the lesson page is drawn from the exported data and not from text in page code', () => {
  const study = read('js/study.js');
  assert.match(study, /lesson\.sinTypes\.map/); assert.match(study, /lesson\.requirements\.map/); assert.match(study, /s\.points\.map/);
  assert.doesNotMatch(study, /Sin includes doing what God forbids/);
});
