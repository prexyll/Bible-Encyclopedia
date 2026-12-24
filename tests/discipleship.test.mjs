// New Believers — Growing in Christ (v205): the 14-step course and its place on Study > Lessons.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import vm from 'node:vm';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const ctx = vm.createContext({});
for (const f of ['data/lessons.js', 'data/curriculum-lessons.js', 'data/theology.js', 'data/discipleship.js']) vm.runInContext(read(f).replace(/^const /gm, 'var '), ctx);
const {DISCIPLESHIP: course, LESSONS, CURRICULUM, THEOLOGY} = ctx;

test('the course has the 14 subjects in order, each with every required part', () => {
  assert.equal(course.title, 'New Believers — Growing in Christ');
  assert.deepEqual(Array.from(course.steps, s => s.step), Array.from({length: 14}, (_, i) => i + 1));
  assert.equal(course.steps[0].title, 'Assurance of Salvation');
  assert.equal(course.steps[13].title, 'Living a Faithful Christian Life');
  for (const s of course.steps) {
    for (const k of ['objective', 'main', 'context', 'apply', 'related', 'next']) assert.ok(s[k].trim(), s.step + ' ' + k);
    assert.ok(s.duties.length && s.reuse.length, s.step + ' teaching and duties');
    assert.ok(s.duties.every(d => d.kind === 'practice' || d.refs), s.step + ' Scripture for each biblical duty');
  }
});

test('reused lessons and studies exist and none is used as the main teaching of two steps', () => {
  const lessons = new Set([...LESSONS, ...CURRICULUM].map(l => l[0])), studies = new Set(THEOLOGY.map(r => r.n)), main = [];
  for (const s of course.steps) {
    for (const [type, key] of [...s.reuse, ...s.more]) if (type !== 'page') assert.ok((type === 'lesson' ? lessons : studies).has(key), `step ${s.step}: ${type} ${key}`);
    main.push(...s.reuse.map(String));
  }
  assert.equal(new Set(main).size, main.length);
  assert.equal(LESSONS.length + CURRICULUM.length, 129);
  assert.equal(THEOLOGY.length, 285);
});

test('new believers are told that salvation is by grace and baptism does not save', () => {
  assert.match(course.intro, /free gift of God, received by grace through faith/);
  const baptism = course.steps[1].duties.find(d => d.title === 'Baptism does not save');
  assert.match(baptism.text, /not in order to be saved/);
  for (const d of course.steps.flatMap(s => s.duties)) if (/tithe|sign gifts|cannot be lost/i.test(d.text)) assert.equal(d.kind, 'view', d.title);
});

test('lessons, theology and the Gospel chronology are exactly as approved on main (v204)', () => {
  const lf = s => s.replaceAll('\r\n', '\n');
  for (const f of ['data/lessons.js', 'data/curriculum-lessons.js', 'data/theology.js', 'db/lessons.txt', 'db/curriculum.txt', 'db/theology.txt', 'data/gospel-harmony.js', 'data/gospel-chronology.js'])
    assert.equal(lf(read(f)), lf(execFileSync('git', ['show', '6d17060:' + f], {encoding: 'utf8', maxBuffer: 1e8})), f);
});

test('Lessons shows the course first, its rows answer the search filter, and the route opens it', () => {
  const study = read('js/study.js');
  assert.ok(study.indexOf('Discipleship.lessonSection()') < study.indexOf('<section id="lesson-notes">'));
  assert.match(study, /id === 'discipleship'\) return Discipleship\.open\(el, at\)/);
  assert.match(read('js/main.js'), /p\[2\] === 'discipleship' \? \['curriculum', 'visuals', 'theology', 'discipleship'\]/);
  assert.match(read('js/discipleship.js'), /data-t="\$\{esc\(\('new believers growing in christ '/);
});
