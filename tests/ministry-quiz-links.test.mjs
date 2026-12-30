// Which quiz questions name no verse in the words under the answer. ministry-design-browser failed about once in 75 runs because
// it met one of them by chance (owner, 2026-12-30: name them). The list is exact: a new question without a verse fails here,
// and so does one that gets its verse, until it is taken off the list.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const load = (age, lang) => { const box = vm.createContext({FOTChildren: {add: (_, d) => { box.data = d; }}}); vm.runInContext(fs.readFileSync(new URL(`../ministry/data/quiz.${age}.${lang}.js`, import.meta.url), 'utf8'), box); return Object.entries(box.data.quiz).flatMap(([id, l]) => l.map(q => ({...q, at: `${id}-${q.id}`}))); };
const VERSE = /\[[1-3]? ?[A-Z][A-Za-z ]+ \d+(:\d+)?[^\]]*\]/;
// The question itself names the verse.
const INSIDE = {LE: [], BA: ['F02-Q01', 'F02-Q02', 'F04-Q02', 'F08-Q01', 'F13-Q04'], RT: ['F01-Q01', 'F02-Q04', 'F03-Q01', 'F04-Q01', 'F04-Q04', 'F05-Q03', 'F05-Q04', 'F05-Q05', 'F06-Q03', 'F09-Q01', 'F12-Q04', 'F13-Q01', 'F13-Q02', 'F13-Q03']};
// No verse in the question or under the answer. RT F10-Q03 asks for the verse: its answers are the verses.
const NONE = {LE: ['F04-Q01'], BA: ['F01-Q03', 'F10-Q03'], RT: ['F10-Q03', 'F13-Q05']}, TOTAL = {LE: 315, BA: 526, RT: 627};
for (const lang of ['en', 'tl', 'ceb']) test(`quiz questions without a verse under the answer are known, ${lang}`, () => {
  for (const age of ['LE', 'BA', 'RT']) {
    const all = load(age, lang), bare = all.filter(q => !VERSE.test(q.why)); assert.equal(all.length, TOTAL[age]);
    assert.deepEqual(bare.filter(q => VERSE.test(q.q)).map(q => q.at).sort(), INSIDE[age], `${age}: named in the question`);
    assert.deepEqual(bare.filter(q => !VERSE.test(q.q)).map(q => q.at).sort(), NONE[age], `${age}: named nowhere`);
  }
});
