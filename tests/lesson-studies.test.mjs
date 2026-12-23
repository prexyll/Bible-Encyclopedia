import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = f => fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const fake = 'const document={addEventListener(){}},localStorage={getItem(){return null}},navigator={language:"en"},PROPHECIES=[],TERMS=[];';
const app = new Function(fake + ['data/books.js','js/core.js','js/lesson-view.js'].map(read).join('\n').replace(/const lessonRefs = .*\n/,'') + '\n' +
  ['data/lessons.js','data/curriculum-lessons.js','data/fot-gospel-five-things.js','data/fot-gospel-roads.js','data/fot-gospel-three-standards.js','data/lesson-studies.js','js/studies.js'].map(read).join('\n') +
  ';return {parseRef,LessonStudy,LESSON_STUDIES,LESSONS:LESSONS.concat(CURRICULUM),five:FOT_GOSPEL_FIVE_THINGS,roads:FOT_GOSPEL_ROADS,standards:FOT_GOSPEL_STANDARDS};')();
const split = s => s.split(';').map(x => x.trim()).filter(Boolean);
const roles = ['primary', 'support', 'history', 'cross', 'illustration', 'disputed'];
const check = n => n === 0 || (roles.includes(n[0]) && n[1].length > 0);

test('every studied lesson keeps its own points, with optional verse notes', () => {
  let count = 0;
  for (const [key, s] of Object.entries(app.LESSON_STUDIES)) {
    assert.deepEqual(Object.keys(s), ['p'], key);
    if (key.startsWith('gospel:')) continue;
    const lesson = app.LESSONS.find(l => l[0] === +key);
    assert.ok(lesson, key);
    assert.equal(s.p.length, lesson[8].length, key);
    lesson[8].forEach((p, i) => { assert.equal(s.p[i].length, p[2].length, key + ' ' + p[0]); });
    assert.ok(s.p.flat(1).every(check), key);
    const noted = s.p.flat(1).filter(Boolean);
    count += noted.length;
    const html = app.LessonStudy.lessonPoints(s, lesson);
    assert.equal(html.split('class="ls-note"').length - 1, noted.length, key);
    assert.equal(html.split('class="quote"').length - 1, s.p.flat(1).length, key);
    assert.doesNotMatch(html, /https?:\/\/|ls-block|Primary evidence/);
  }
  assert.ok(count > 100);
});

test('How to Be Saved ties repentance to faith, not works', () => {
  const lesson = app.LESSONS.find(l => l[0] === 6), i = lesson[8].findIndex(p => p[2].includes('Acts 20:21'));
  assert.ok(i >= 0);
  assert.match(app.LESSON_STUDIES[6].p[i][lesson[8][i][2].indexOf('Acts 20:21')][1], /not a work that earns salvation/);
});

test('Gospel Sharing studies match their page sections', () => {
  const pages = { 'gospel:five': [...app.five.sinTypes, ...app.five.requirements, ...app.five.sections.filter(x => x.title !== 'Sin')], 'gospel:standards': app.standards.sections };
  for (const r of app.roads) pages['gospel:' + r.id] = r.steps;
  for (const [key, sections] of Object.entries(pages)) {
    const s = app.LESSON_STUDIES[key];
    assert.ok(s, key);
    for (const x of sections.filter(x => x.refs)) assert.equal(s.p[x.title]?.length, split(x.refs).length, key + ' ' + x.title);
  }
});

test('students are never shown editor notes', () => {
  assert.doesNotMatch(JSON.stringify([app.five, app.standards, app.roads]), /The notes (warn|distinguish)|requires? editorial/);
});
