// Personal reading progress (v261): the original plan is mapped to any starting date, and marks are counted exactly.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const code = ['data/books.js', 'data/reading-plan.js', 'js/reading-calendar.js', 'js/reading-progress.js'].map(read).join('\n') + '\nthis.P = ReadingPlan; this.PLAN = READING_PLAN_52; this.assign = readingAssignment; this.dateInfo = readingDateInfo;';
// One device: its storage stays when the app is opened again on another day, version or language.
function device() {
  const saved = new Map();
  return { saved, open(day, lang = 'en') {
    const [y, m, d] = day.split('-').map(Number);
    class Today extends Date { constructor(...a) { a.length ? super(...a) : super(y, m - 1, d, 12); } static now() { return new Date(y, m - 1, d, 12).getTime(); } }
    const store = { get: (k, dflt) => { try { return JSON.parse(saved.get(k)) ?? dflt; } catch { return dflt; } }, set: (k, v) => { saved.set(k, JSON.stringify(v)); return true; } };
    const box = vm.createContext({ Date: Today, structuredClone: v => JSON.parse(JSON.stringify(v)), store, localStorage: { getItem: k => saved.get(k) ?? null }, LANG: lang, ED: () => 'KJV', bookName: (b, e = 'KJV') => box.BOOKS[b - 1][e], esc: s => s });
    vm.runInContext(code + '\nthis.BOOKS = BIBLE_BOOKS;', box); return box;
  } };
}
const plain = v => JSON.parse(JSON.stringify(v));

test('without a choice today comes from the January 1 calendar and nothing is missed', () => {
  const { P, PLAN, dateInfo } = device().open('2026-07-15'), d = P.day(P.today()), info = dateInfo(2026, 7, 15);
  assert.equal(P.started, false); assert.equal(d.week, info.week); assert.equal(d.weekday, info.weekday); assert.equal(d.kind, info.category); assert.equal(PLAN[Math.floor(d.place / 7)][d.place % 7], 'Col 1-2', 'day 196: the Epistles of week 28'); assert.equal(P.missed().length, 0);
});
// Owner, 2027-01-01: the first day is always Genesis 1-3; then History, Psalms, Poetry, Prophecy, Gospels, Epistles.
const KINDS = ['Law', 'History', 'Psalms', 'Poetry', 'Prophecy', 'Gospels', 'Epistles'];
test('the first eight days of 2027 are the readings the owner approved', () => {
  const { P } = device().open('2027-01-01'), first = P.num('2027-01-01'); P.begin('year');
  assert.deepEqual(Array.from({ length: 8 }, (_, i) => { const d = P.day(first + i); return [d.iso, d.kind, P.label(d)]; }), [
    ['2027-01-01', 'Law', 'Genesis 1–3'], ['2027-01-02', 'History', 'Joshua 1–5'], ['2027-01-03', 'Psalms', 'Psalms 1–2'], ['2027-01-04', 'Poetry', 'Job 1–2'],
    ['2027-01-05', 'Prophecy', 'Isaiah 1–6'], ['2027-01-06', 'Gospels', 'Matthew 1–2'], ['2027-01-07', 'Epistles', 'Romans 1–2'], ['2027-01-08', 'Law', 'Genesis 4–7']]);
});
// Every chapter of the 66 books once, against the chapter counts of the Bible itself.
function wholeBible(P, BOOKS, days, name) {
  const read = new Map(); for (const d of days) for (const c of d.chapters) read.set(`${d.book}:${c}`, (read.get(`${d.book}:${c}`) || 0) + 1);
  const all = BOOKS.flatMap((b, i) => b.counts.map((_, c) => `${i + 1}:${c + 1}`)); assert.equal(all.length, 1189);
  assert.deepEqual([...read.keys()].sort(), plain(all).sort(), name); assert.ok([...read.values()].every(n => n === 1), name + ': no chapter twice');
}
test('the January 1 calendar: Genesis 1-3 first, the whole Bible once, then catch-up days, in normal and leap years', () => {
  for (const year of [2025, 2026, 2027, 2028, 2029, 2030, 2032, 2033]) {
    const { P, BOOKS, dateInfo } = device().open(`${year}-06-01`); P.begin('year'); const first = P.num(`${year}-01-01`), days = [];
    for (let n = first; P.yearOf(n) === year; n++) {
      const d = P.day(n), [y, m, dd] = P.iso(n).split('-').map(Number), rule = dateInfo(y, m, dd); assert.equal(d.weekday, new Date(n * 864e5).getUTCDay());
      if (rule.extra) { assert.deepEqual([d.outside, d.chapters.length, d.state], ['extra', 0, 'none']); continue; }
      days.push(d); assert.deepEqual([d.kind, d.week, d.passed], [rule.category, rule.week, n - first]); assert.equal(d.kind, KINDS[(n - first) % 7]);
    }
    assert.equal(P.label(days[0]), 'Genesis 1–3'); assert.equal(days.length, 364); wholeBible(P, BOOKS, days, String(year));
  }
});
test('a personal plan begins with Genesis 1-3 from any date and weekday and gives the whole Bible once, over a new year and a leap day', () => {
  for (const start of ['2027-01-01', '2026-12-31', '2027-03-08', '2027-03-09', '2027-03-10', '2027-08-18', '2027-10-05', '2028-02-29', '2028-03-01']) {
    const { P, BOOKS } = device().open(start); assert.ok(P.begin('own', start));
    const first = P.num(start), days = Array.from({ length: 364 }, (_, i) => P.day(first + i));
    assert.equal(P.label(days[0]), 'Genesis 1–3', start); assert.equal(P.label(days[7]), 'Genesis 4–7', start); assert.equal(new Set(days.map(d => d.place)).size, 364, start); wholeBible(P, BOOKS, days, start);
    days.forEach((d, i) => { assert.equal(d.weekday, new Date(d.n * 864e5).getUTCDay()); assert.equal(d.kind, KINDS[i % 7]); assert.equal(d.week, Math.floor(i / 7) + 1); });
    assert.equal(P.day(first - 1).outside, 'before'); assert.equal(P.day(first + 364).outside, 'after'); assert.equal(P.totals().last, first + 363);
  }
  const { P } = device().open('2027-10-05'); P.begin('own', '2027-10-05'); assert.equal(P.iso(P.totals().last), '2028-10-02', '29 February 2028 is a day of the plan');
});
// What v263 wrote on 1 January 2027 when the reader marked Isaiah 1-6, and a personal plan begun with v263.
test('progress saved by v263 stays with the chapters that were read and never marks another reading', () => {
  const phone = device(), saved = { v: 1, mode: 'year', year: 2027, from: '2027-01-01', start: '', done: { 5: [1, 2, 3, 4, 5, 6] }, past: { 2026: { from: '2026-12-31', done: { 361: [7, 8] } } } };
  phone.saved.set('fot-reading', JSON.stringify(saved)); let { P } = phone.open('2027-01-01');
  assert.deepEqual(plain(P.state()), saved, 'nothing saved is rewritten'); assert.equal(P.totals().read, 6);
  const today = P.day(P.today()); assert.deepEqual([P.label(today), today.state, today.done.length], ['Genesis 1–3', 'today', 0], 'Genesis is not marked');
  const isaiah = P.day(P.num('2027-01-05')); assert.deepEqual([P.label(isaiah), isaiah.state], ['Isaiah 1–6', 'done']);
  P.mark(P.today(), null, true); assert.deepEqual(plain(P.state().done), { 1: [1, 2, 3], 5: [1, 2, 3, 4, 5, 6] }); assert.deepEqual(plain(P.state().past), saved.past, 'the year before stays');
  ({ P } = phone.open('2027-01-07')); assert.deepEqual(plain(P.missed().map(d => P.label(d))), ['Joshua 1–5', 'Psalms 1–2', 'Job 1–2', 'Matthew 1–2'], 'Isaiah is not missed on January 5');
  const own = device(), mine = { v: 1, mode: 'own', year: 2026, from: '2026-12-31', start: '2026-12-31', done: { 4: [1, 2], 5: [1] }, past: {} };
  own.saved.set('fot-reading', JSON.stringify(mine)); ({ P } = own.open('2027-01-01')); assert.deepEqual(plain(P.state()), mine); assert.equal(P.iso(P.totals().first), '2026-12-31', 'the starting date stays'); assert.equal(P.totals().read, 3);
  assert.equal(P.label(P.day(P.num('2026-12-31'))), 'Genesis 1–3'); assert.equal(P.day(P.num('2027-01-03')).state, 'done', 'Job 1-2 is read already'); assert.equal(P.day(P.num('2027-01-04')).state, 'part');
});
test('chapters, partly read days, whole days and the percentage are exact', () => {
  const { P } = device().open('2027-03-10'); P.begin('own', '2027-03-08'); // a Monday: Genesis 1-3
  const n = P.num('2027-03-08'); assert.equal(P.totals().all, 1189, 'the plan holds every chapter of the Bible once');
  assert.equal(P.day(n).state, 'missed'); P.mark(n, [2], true); assert.equal(P.day(n).state, 'part'); assert.deepEqual(plain(P.day(n).done), [2]);
  P.mark(n, [9], true); assert.deepEqual(plain(P.day(n).done), [2], 'a chapter of another day is refused');
  P.mark(n, null, true); assert.equal(P.day(n).state, 'done'); let t = P.totals(); assert.deepEqual([t.read, t.full, t.part, t.left, t.leftDays], [3, 1, 0, 1186, 363]);
  P.mark(n, [1], false); t = P.totals(); assert.deepEqual([t.read, t.full, t.part], [2, 0, 1]);
  assert.deepEqual(plain(P.missed().map(d => d.iso)), ['2027-03-08', '2027-03-09']); assert.equal(P.day(P.today()).state, 'today');
  for (let i = 0; i < 364; i++) P.mark(n + i, null, true);
  assert.equal(P.totals().percent, 100); P.mark(n + 363, [P.day(n + 363).chapters[0]], false); assert.ok(P.totals().percent < 100); assert.equal(P.missed().length, 0);
});
test('missed readings are counted from the personal date, and catching up leaves today alone', () => {
  const { P } = device().open('2027-07-20'); P.begin('own', '2027-07-15'); assert.equal(P.missed().length, 5);
  const today = plain(P.day(P.today())); P.mark(P.missed()[0].n, null, true); assert.equal(P.missed().length, 4); assert.deepEqual(plain(P.day(P.today())), today);
  P.begin('year', '', false); assert.equal(P.missed().length, 0, 'joining the calendar in July is not half a year behind'); P.begin('year', '', true); assert.equal(P.missed().length, 199);
});
test('a plan that begins later has no missed readings yet', () => {
  const { P } = device().open('2027-07-20'); P.begin('own', '2027-08-01'); assert.equal(P.missed().length, 0); assert.equal(P.day(P.today()).outside, 'before'); assert.equal(P.mark(P.today(), null, true), false);
  assert.equal(P.begin('own', '2027-02-30'), false); assert.equal(P.begin('own', ''), false); assert.equal(P.state().start, '2027-08-01');
});
test('another starting date, language or app opening keeps every mark; only a restart clears them', () => {
  const phone = device(); let { P } = phone.open('2027-03-10'); P.begin('own', '2027-03-08'); P.mark(P.num('2027-03-08'), null, true); P.mark(P.num('2027-03-09'), [1], true);
  const done = plain(P.state().done);
  P.begin('own', '2027-02-01'); assert.deepEqual(plain(P.state().done), done); assert.equal(P.day(P.num('2027-02-01')).state, 'done', 'Genesis 1-3 is still read');
  ({ P } = phone.open('2027-03-11', 'ceb')); assert.deepEqual(plain(P.state().done), done); P.begin('year', '', true); assert.deepEqual(plain(P.state().done), done);
  P.restart('own', '2027-03-11'); assert.equal(P.totals().read, 0); assert.equal(P.state().start, '2027-03-11');
});
test('a new year starts the January 1 calendar again and keeps the year before', () => {
  const phone = device(); let { P } = phone.open('2027-12-30'); P.begin('year', '', true); P.mark(P.num('2027-12-29'), null, true); const old = plain(P.state().done);
  ({ P } = phone.open('2028-01-02')); assert.equal(P.totals().read, 0); assert.equal(P.missed().length, 1); assert.deepEqual(plain(P.state().past[2027].done), old);
  assert.equal(P.day(P.num('2027-12-29')).state, 'done'); assert.equal(P.day(P.num('2027-12-28')).state, 'missed');
  P.mark(P.num('2027-12-28'), null, true); assert.equal(P.day(P.num('2027-12-28')).state, 'done'); assert.equal(P.totals().read, 0, 'last year is marked in last year');
  ({ P } = phone.open('2027-12-31')); assert.equal(P.totals().full, 2, 'a clock that was wrong and is set right gets its year back');
  // A personal plan goes on over New Year.
  const own = device(); ({ P } = own.open('2027-12-31')); P.begin('own', '2027-12-25'); P.mark(P.num('2027-12-25'), null, true); ({ P } = own.open('2028-01-01')); assert.equal(P.totals().full, 1); assert.equal(P.day(P.today()).passed, 7);
});
test('the days after the 364 readings are for catching up: nothing to mark, nothing missed on them, nothing counted twice', () => {
  for (const [last, extras] of [['2027-12-31', ['2027-12-31']], ['2028-12-31', ['2028-12-30', '2028-12-31']]]) {
    const { P } = device().open(last); P.begin('year', '', true);
    for (const e of extras) { const d = P.day(P.num(e)); assert.deepEqual([d.outside, d.chapters.length], ['extra', 0]); assert.equal(P.mark(d.n, null, true), false); }
    assert.equal(P.day(P.num(extras[0]) - 1).week, 52); assert.equal(P.missed().length, 364); assert.equal(P.totals().days, 364); assert.equal(P.totals().read, 0);
    assert.equal(P.next(P.num(extras[0]) - 1, 99), null, 'no next reading is invented');
  }
});
test('the next scheduled reading: the rest of the day, then the next unread day', () => {
  const { P } = device().open('2027-03-08'); P.begin('own', '2027-03-08'); const n = P.today(), to = (...a) => { const x = P.next(...a); return x && [x.d.iso, x.chapter]; };
  assert.deepEqual(plain(to(n, 1)), ['2027-03-08', 2]); assert.deepEqual(plain(to(n, 3)), ['2027-03-09', 1]); P.mark(n + 1, null, true); assert.deepEqual(plain(to(n, 3)), ['2027-03-10', 1]);
  assert.equal(to(n + 363, 99), null);
});
test('a backup brings everything back, and a wrong or damaged file changes nothing', () => {
  const a = device().open('2027-03-10').P, b = device().open('2027-04-01', 'tl').P; a.begin('own', '2027-03-08'); a.mark(a.num('2027-03-08'), null, true);
  b.restore(b.open(a.backup())); assert.deepEqual(plain(b.state()), plain(a.state()));
  for (const bad of ['', '{}', 'null', '[1]', '{"type":"reading-progress"}', '{"type":"reading-progress","data":{"v":1,"mode":"own","start":"x"}}', '{"type":"other","data":{"v":1,"mode":"year"}}']) assert.equal(b.open(bad), null, bad);
  const odd = JSON.parse(a.backup()); Object.assign(odd.data.done, { 999: [1], 2: 'x', 3: [500, '1'], '<b>': [1] }); odd.data.past = { 2026: { from: 'x', done: { 1: [1] } }, '<i>': {} };
  assert.deepEqual(plain(b.open(JSON.stringify(odd)).done), plain(a.state().done), 'only real chapters of the plan are read');
});
test('saved text that cannot be read is never an error', () => {
  const phone = device(); phone.saved.set('fot-reading', '{broken'); const { P } = phone.open('2027-03-10'); assert.equal(P.started, false); assert.equal(P.totals().read, 0);
});
test('the three files can arrive in any order (they are fetched side by side)', () => {
  const files = ['data/reading-plan.js', 'js/reading-calendar.js', 'js/reading-progress.js'];
  for (const order of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) {
    const element = () => ({ append() {}, setAttribute() {} }), box = vm.createContext({ addEventListener() {}, document: { addEventListener() {}, createElement: element, head: element(), getElementById: () => null }, localStorage: { getItem: () => null }, LANG: 'en', ED: () => 'KJV', store: { get: (k, d) => d } });
    vm.runInContext(read('data/books.js'), box); for (const i of order) vm.runInContext(read(files[i]), box, { filename: files[i] });
    assert.equal(vm.runInContext('ReadingPlan.day(ReadingPlan.num("2027-01-01")).week', box), 1, order.join());
  }
});
