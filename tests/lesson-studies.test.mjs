import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = f => fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const fake = 'const document={addEventListener(){}},localStorage={getItem(){return null}},navigator={language:"en"},PROPHECIES=[],TERMS=[];';
const app = new Function(fake + ['data/books.js','js/core.js','js/lesson-view.js'].map(read).join('\n').replace(/const lessonRefs = .*\n/,'') + '\n' +
  ['data/lessons.js','data/curriculum-lessons.js','data/fot-gospel-five-things.js','data/fot-gospel-roads.js','data/fot-gospel-three-standards.js','data/lesson-studies.js','js/studies.js'].map(read).join('\n') +
  ';return {parseRef,LessonStudy,LESSON_STUDIES,LESSONS:LESSONS.concat(CURRICULUM),five:FOT_GOSPEL_FIVE_THINGS,roads:FOT_GOSPEL_ROADS,standards:FOT_GOSPEL_STANDARDS};')();
const roles = Object.keys(app.LessonStudy.ROLES), split = s => s.split(';').map(x => x.trim()).filter(Boolean);

test('every studied lesson explains every reference, in order', () => {
  let count = 0;
  for (const [key, s] of Object.entries(app.LESSON_STUDIES)) {
    assert.ok(s.q && s.s && s.c && app.parseRef(s.f[0]) && s.f[1], key);
    if (key.startsWith('gospel:')) continue;
    const lesson = app.LESSONS.find(l => l[0] === +key);
    assert.ok(lesson, key);
    assert.equal(s.p.length, lesson[8].length, key);
    lesson[8].forEach((p, i) => { assert.equal(s.p[i].length, p[2].length, key + ' ' + p[0]); });
    for (const n of s.p.flat()) { assert.ok(roles.includes(n[0]) && n[1].length >= 80, key); count++; }
    const html = app.LessonStudy.intro(s) + app.LessonStudy.lessonPoints(s, lesson) + app.LessonStudy.outro(s);
    assert.equal(html.split('class="ls-note"').length - 1, s.p.flat().length, key);
    assert.doesNotMatch(html, /https?:\/\//);
  }
  assert.ok(count > 100);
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
