import test from 'node:test';
import {relabel} from './approved-labels.mjs';
import {beforeAdminEdits} from './approved-v267.mjs'; // corrections published from the Administrator panel are undone first
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
const read = f => beforeAdminEdits(f, fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const notes = vm.runInNewContext(read('data/passage-notes.js') + ';JSON.stringify(PASSAGE_NOTES)');
const NOTES = JSON.parse(notes), approved = NOTES.filter(n => n.sources?.length);
const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).split('\n').filter(Boolean);
test('the 66 enriched notes, the 4 owner-approved notes and all earlier notes keep their IDs', () => {
  assert.equal(NOTES.length, 232); assert.equal(approved.length, 70); assert.equal(new Set(NOTES.map(n => n.id)).size, 232);
  const before = JSON.parse(vm.runInNewContext(relabel(execFileSync('git', ['show', 'b27f945:data/passage-notes.js'], { encoding: 'utf8', maxBuffer: 1e8 })) + ';JSON.stringify(PASSAGE_NOTES)'));
  assert.deepEqual(NOTES.slice(0, 228), before);
  assert.deepEqual(NOTES.slice(228).map(n => n.id), ['divorce-remarriage', 'capital-punishment', 'three-days-three-nights', 'kingdom-heaven-kingdom-god']);
  for (const n of NOTES.slice(228)) assert.match(n.explanation, /[Oo]ther (Bible-believing |Bible )?(Christians|teachers)/, n.id + ' names the other view');
});
test('the Bible reader and Lessons read the same records; no page asks for a file', () => {
  const page = read('js/bible-notes.js'), core = read('js/core.js');
  assert.match(core, /bibleNotes: \['js\/bible-notes\.js'\]/); assert.match(core, /const noteUrl = n => '#\/study\/lesson\/bible-notes\/' \+ n\.id/);
  assert.ok(read('index.html').split('<template id="later">')[1].includes('js/bible-notes.js')); assert.match(read('sw.js'), /'bible-notes'/);
  for (const n of approved) assert.ok(!page.includes(n.explanation.slice(0, 40)), 'no second copy of ' + n.id);
  assert.doesNotMatch(page, /type="file"|indexedDB|localStorage|fetch\(/);
  const study = read('js/study.js');
  assert.doesNotMatch(study, /\['notes',|#\/study\/notes/, 'no Bible Notes page or menu entry beside Lessons');
  assert.match(study, /tab === 'notes'\) \{ location\.replace\('#\/study\/lesson\/bible-notes'\)/, 'old links open Lessons');
  for (const f of git('ls-files', 'js', 'index.html', 'sw.js')) assert.doesNotMatch(read(f), /PrivateNotes|private-notes|Private-Bible-Notes/, f);
});
test('private notes files never enter the repository', () => {
  assert.match(read('.gitignore'), /\*Private-Bible-Notes\*/);
  const files = git('ls-files', '--cached', '--others', '--exclude-standard');
  assert.deepEqual(files.filter(f => /private-bible-notes|\.pdf$|\.sqlite$/i.test(f)), []);
  for (const f of files.filter(f => f.endsWith('.json') && fs.existsSync(new URL('../' + f, import.meta.url)))) assert.doesNotMatch(read(f).slice(0, 200), /fot-private-notes/, f);
});
test('book groups hold every note once, subjects only link, and no note text changed since v197', () => {
  const page = read('js/bible-notes.js'), box = { PASSAGE_NOTES: NOTES };
  const groups = vm.runInNewContext(page.match(/const PARTS = (\[.*\]);/)[1]);
  // Every one of the 66 books is in exactly one group.
  for (let book = 1; book <= 66; book++) assert.equal(groups.filter(g => book >= g[2] && book <= g[3]).length, 1, 'book ' + book);
  const subjects = vm.runInNewContext(page.match(/const SUBJECTS = Object\.entries\((\{[\s\S]*?\})\)\.map/)[1].replace(/^/, '(') + ')', box);
  const linked = Object.values(subjects).flatMap(ids => ids.split(' ')), ids = new Set(approved.map(n => n.id));
  assert.deepEqual(linked.filter(id => !ids.has(id)), [], 'a subject names only approved notes');
  assert.deepEqual([...ids].filter(id => !linked.includes(id)), [], 'every note has a subject');
  for (const [name, list] of Object.entries(subjects)) assert.equal(new Set(list.split(' ')).size, list.split(' ').length, name);
  for (const file of ['data/passage-notes.js', 'db/passage-notes.json'])
    assert.equal(read(file).replace(/\r\n/g, '\n'), execFileSync('git', ['show', '9aef5ce:' + file], { encoding: 'utf8', maxBuffer: 1e8 }).replace(/\r\n/g, '\n'), file);
});
