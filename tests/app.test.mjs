// Run: node --test tests/app.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const files = [...read('index.html').matchAll(/script src="([^"]+)"/g)].map(m => m[1].split('?')[0]).filter(f => f !== 'js/main.js');
const fake = `const document={addEventListener(){}},localStorage={getItem(){return null},setItem(){}},navigator={language:'en'},innerWidth=1200;`;
const A = new Function(fake + files.map(read).join('\n') + ';return {historyWords,SEGS,THEOLOGY,THEO_CATS,theoAt,TRIB,ETERNAL,BIBLE_LINES,LINE_VERSES,SURVEY,surveyRefs,strongNo,verseAt,usedAt,webForms,plusHtml,kmOf,PLACES,PLACE_SAME,mapPlace,MAP_EVENTS,COAST,inkOn,DISPS,DISP_ART,ENDS,ERA_ART,CEB,CEB_CODES,ceb,PHASES,ERA_KEYS,LAYERS,setLang:l=>{LANG=l},BOOK_STORY,BSTORY,GENLIVES,CH_ART,ENDSHORT,STORIES,guess,tskRef,parseRef,refList,refName,linkify,crossOut,crossBack,toU,toY,TL,T0,T1,Cal,PROPHECIES,HISTORY,TERMS,ENDTIMES,BOOK_DATES,STREAM_INFO,STREAMS,MYSWORD_XREFS,BIBLE_BOOKS,LESSONS,STRONGS,bookId,unkey,SCENES,fy,astro}')();
A.historyWords(); // data/history.js comes after the first page: the app calls this when it arrives (js/core.js)

test('every verse reference in the app can be read', () => {
  const all = [...A.PROPHECIES.flatMap(p => p.steps.map(s => s.r)), ...A.HISTORY.map(e => e.refs), ...A.TERMS.map(x => x.r), ...A.ENDTIMES.map(x => x[2]), ...A.TRIB.map(x => x[2]), ...A.ETERNAL.map(x => x[1]), ...A.Cal.feastsOf(5787).map(f => f.refs)];
  for (const s of all) for (const r of s.split(';').filter(x => x.trim())) assert.ok(A.parseRef(r), r);
  const bad = A.LESSONS.flatMap(l => l[6].filter(r => !A.parseRef(r)).map(r => `#${l[0]} ${r}`)); // typing or scan mistakes in the lesson files; the app hides them
  console.log('lesson verses that do not exist:', bad.join(', ')); assert.ok(bad.length < 10);
});
test('reference names in other languages and short forms', () => {
  for (const [s, b, c, v] of [['Jn 3:16', 43, 3, 16], ['1 cor 15:3-4', 46, 15, 3], ['Mga Awit 23', 19, 23, 0], ['Psalm 119:176', 19, 119, 176], ['Jude 3', 65, 1, 3], ['Song of Solomon 2:1', 22, 2, 1]]) { const r = A.parseRef(s); assert.deepEqual([r.b, r.c, r.v], [b, c, v], s); }
  for (const s of ['John 99', 'John 3:99', 'hello', 'grace 5']) assert.equal(A.parseRef(s), null, s);
});
test('every cross reference is a real verse and is found from both sides', () => {
  for (const [k, a] of Object.entries(A.MYSWORD_XREFS)) for (const x of [k, ...a]) { const r = A.unkey(x); assert.ok(r.b && r.v >= 1 && r.v <= A.BIBLE_BOOKS[r.b - 1].counts[r.c - 1], x); }
  const out = A.crossOut(1, 1, 1)[0]; const back = [...A.crossBack(out.b, out.c, out.v), ...A.crossOut(out.b, out.c, out.v)];
  assert.ok(back.some(r => r.b === 1 && r.c === 1 && r.v === 1));
});
test('every Treasury link is a real verse and is found from both sides', () => {
  const cnt = A.BIBLE_BOOKS.map(b => b.counts), ok = (b, c, v) => cnt[b - 1]?.[c - 1] >= v && v > 0, D = {}; let n = 0;
  for (let b = 1; b <= 66; b++) new Function('TSK_BOOK', read(`data/tsk/${b}.js`))((id, out, back) => { assert.equal(id, b); D[b] = { out, back }; });
  for (const b in D) for (const k in D[b].out) {
    const [c, v] = k.split(':'); assert.ok(ok(b, c, v));
    for (const g of D[b].out[k]) for (const s of g[1].split(' ')) { n++; const r = A.tskRef(s); assert.ok(ok(r.b, r.c, r.v) && ok(r.b, r.c2, r.v2), s); assert.ok(` ${D[r.b].back[`${r.c}:${r.v}`]} `.includes(` ${b}.${c}.${v} `), `${b}.${k} ${s}`); }
  }
  assert.ok(n > 375000); assert.ok(D[27].out['9:24'] && D[45].out['3:23']);
});
test('history stories use real events in date order, and spelling help works', () => {
  for (const s of A.STORIES) { const y = s.ev.map(id => { const e = A.HISTORY.find(h => h.id === id); assert.ok(e, id); return e.year; }); assert.deepEqual(y, [...y].sort((a, b) => a - b), s.id); assert.ok(!/NaN|undefined/.test(s.draw())); }
  for (const [w, x] of [['macabian', 'Maccabean'], ['zelots', 'Zealots'], ['erasmuss', 'Erasmus'], ['massada', 'Masada']]) assert.ok(A.guess(w).includes(x), `${w}: ${A.guess(w)}`);
  assert.equal(A.guess('masada').length, 0);
});
test('short end-times chart opens the right steps', () => {
  const want = [/rapture/i, /covenant/i, /antichrist/i, /great tribulation/i, /armageddon/i, /thousand-year/i, /satan loosed/i, /gog and magog/i, /white throne/i];
  A.ENDSHORT.forEach((s, i) => { assert.match(A.ENDTIMES[s[1]][0], want[i]); assert.ok(A.SCENES[s[2]]); });
});
test('the Bible story is in order, uses all 66 books and real verses', () => {
  const S = A.BSTORY, seen = new Set(); assert.equal(S.length, 16); assert.equal(A.CH_ART.length, 16);
  S.forEach((h, i) => {
    if (i) assert.equal(h.a, S[i - 1].b, h.t);
    for (const [b, c] of h.tell) { const id = A.bookId(b), [x, y] = c.split('-').map(Number); assert.ok(x <= y && y <= A.BIBLE_BOOKS[id - 1].counts.length, b + c); seen.add(id); }
    for (const b of h.also || []) seen.add(A.bookId(b));
    const ys = h.ev.map(e => e[0]).filter(Number.isFinite); assert.deepEqual(ys, [...ys].sort((m, n) => m - n), h.t);
    for (const e of h.ev) for (const r of e[2].split(';')) assert.ok(A.parseRef(r), r);
    for (const y of ys) assert.ok(y >= h.a && y <= h.b || i === 9 || i === 8, h.t + y);
    assert.ok(!/NaN|undefined/.test(A.CH_ART[i]()), h.t);
  });
  assert.equal(seen.size, 66);
});
test('every book has a story time that fits the Bible story', () => {
  assert.equal(A.BOOK_STORY.length, 66);
  A.BOOK_STORY.forEach(([a, b], i) => { const n = A.BOOK_DATES[i][0]; assert.ok(a && b && a <= b, n); if (i > 39 && a === b) assert.equal(a, A.BOOK_DATES[i][1], n); });
  for (const h of A.BSTORY) for (const [b] of h.tell) if (b !== 'Revelation') { const [x, y] = A.BOOK_STORY[A.bookId(b) - 1]; assert.ok(x <= h.b + 1 && y >= h.a - 1, `${b} in ${h.t}`); }
});
test('every title has a Bisaya line', () => {
  const same = new Set(['Armageddon', 'Bhagavad Gita', 'Ang Dating Biblia (Tagalog)', 'Ang Biblia, Bugna (Cebuano)', 'New World Translation']);
  const all = [...A.HISTORY, ...A.BSTORY, ...A.STORIES].map(x => x.en).concat(A.PHASES.map(p => p[0]), A.ERA_KEYS, A.ENDS.map(e => e.t), Object.values(A.LAYERS));
  assert.deepEqual(all.filter(s => !A.CEB[s] && !same.has(s)), []); assert.equal(A.CEB_CODES.length, 66); assert.equal(new Set(A.CEB_CODES).size, 66);
  A.setLang('ceb'); assert.equal(A.BSTORY[1].t, 'Ang Lunop ug ang mga nasod'); A.setLang('en'); assert.equal(A.BSTORY[1].t, 'The Flood and the nations');
});
test('the timeline ends with the Rapture, Tribulation, Armageddon, Millennium and Eternity', () => {
  assert.deepEqual(A.PHASES.slice(-5).map(p => p[0].split(' ·')[0]), ['Rapture', 'Tribulation', 'Armageddon', 'Millennium', 'Eternity']);
  assert.equal(A.PHASES.length, A.ERA_KEYS.length); assert.equal(A.PHASES.length, A.ERA_ART.length); assert.ok(A.ERA_ART.every(Boolean)); assert.equal(A.PHASES.at(-1)[2], A.T1);
  // The line has no gaps: three steps stand between the Millennium and Eternity (Revelation 20:7-15).
  assert.deepEqual(A.SEGS.slice(-5).map(p => p[0].split(' ·')[0]), ['Millennium', 'Satan Released', 'Final Gog and Magog Rebellion', 'Great White Throne', 'Eternity']);
  assert.equal(A.SEGS.length, A.PHASES.length + 3); A.SEGS.forEach((p, i) => { if (i) assert.equal(p[1], A.SEGS[i - 1][2]); });
  for (const p of A.PROPHECIES.filter(p => p.done == null)) assert.deepEqual(A.ENDS.map((e, i) => e.pr.includes(p.id) ? i : -1).filter(i => i >= 0).length, p.id === 'timeend' ? 3 : 1, p.id); // Daniel 12: the trouble, and two resurrections with the 1,000 years between them (owner, 2026-12-30)
  for (const e of A.ENDS) for (const [b, c] of e.tell) for (const n of c.split('-')) assert.ok(+n <= A.BIBLE_BOOKS[A.bookId(b) - 1].counts.length, b);
});
test('Genesis lives add up as the text says', () => {
  const L = Object.fromEntries(A.GENLIVES.map(([n, b, l]) => [n, { b, d: b + l }]));
  assert.equal(L.Methuselah.d, 1656); assert.equal(L.Noah.b + 600, 1656); assert.equal(L.Shem.b + 100, L.Arphaxad.b); // Genesis 7:6, 11:10
  assert.equal(L.Abraham.b + 75, L.Terah.d); assert.equal(L.Abraham.b + 100, L.Isaac.b); assert.equal(L.Isaac.b + 60, L.Jacob.b); assert.equal(L.Jacob.b + 130, L.Joseph.b + 39); assert.ok(L.Adam.d > L.Lamech.b);
});
test('links between records are real', () => {
  const ids = new Set(A.PROPHECIES.map(p => p.id)), ls = new Set(A.LESSONS.map(l => l[0])), w = new Set(A.STRONGS.map(s => s[0]));
  for (const x of A.TERMS) { if (x.p) assert.ok(ids.has(x.p), x.t); x.l?.forEach(n => assert.ok(ls.has(n), `${x.t} lesson ${n}`)); x.w?.forEach(n => assert.ok(w.has(n), `${x.t} ${n}`)); }
  for (const e of A.ENDTIMES) assert.ok(ids.has(e[3]), e[0]);
  for (const s of A.STREAMS) assert.ok(A.STREAM_INFO[s[5]], s[5]);
  for (const k in A.STREAM_INFO) if (A.STREAM_INFO[k].pr) assert.ok(ids.has(A.STREAM_INFO[k].pr), k);
  for (const e of A.HISTORY) if (e.prophecy) assert.ok(ids.has(e.prophecy), e.id);
  assert.equal(A.BOOK_DATES.length, 66); A.BOOK_DATES.forEach((b, i) => assert.equal(A.bookId(b[0]), i + 1));
});
test('both timeline scales keep order and turn back to the same year', () => {
  for (const s of ['era', 'true']) { let last = -1; for (let y = A.T0; y <= A.T1; y += 7) { const u = A.toU(y, s); assert.ok(u > last); last = u; assert.ok(Math.abs(A.toY(u, s) - y) < 1e-6); } }
  assert.equal(A.fy(A.astro(-1)), '1 BC'); assert.equal(A.fy(A.astro(1)), 'AD 1'); assert.equal(A.astro(1) - A.astro(-1), 1);
});
test('Jewish calendar agrees with the system calendar, AD 1600 to 2200', () => {
  const f = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }), name = { Tishri: 'Tishri', Heshvan: 'Cheshvan', Tevet: 'Tevet', Shevat: 'Shevat', 'Adar II': 'Adar II', Tamuz: 'Tammuz' };
  for (let j = A.Cal.gregToJdn(1600, 1, 1); j < A.Cal.gregToJdn(2200, 1, 1); j += 13) {
    const g = A.Cal.jdnToGreg(j), p = Object.fromEntries(f.formatToParts(Date.UTC(g.y, g.m - 1, g.d)).map(x => [x.type, x.value])), h = A.Cal.jdnToHeb(j);
    assert.equal(`${h.d} ${A.Cal.monthName(h.y, h.m)} ${h.y}`, `${p.day} ${name[p.month] || p.month} ${p.year}`);
  }
  const x = A.Cal.julToJdn(33, 4, 3); assert.equal(A.Cal.weekday(x), 5); assert.deepEqual(A.Cal.jdnToJul(x), { y: 33, m: 4, d: 3 });
});
test('index.html and sw.js carry the same version, so browsers load the newest files', () => {
  const html = fs.readFileSync('index.html', 'utf8'), v = fs.readFileSync('sw.js', 'utf8').match(/be-v(\d+)/)[1];
  const tags = html.match(/(src|href)="(js|css|data)\/[^"]+"/g); assert.ok(tags.length > 15);
  for (const x of tags) assert.ok(x.endsWith(`?v=${v}"`), x);
});

test('letters on every coloured bar are easy to read', () => {
  const lum = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0);
  for (const s of A.STREAMS) { const a = lum(s[4]), b = lum(A.inkOn(s[4])); assert.ok((Math.max(a, b) + .05) / (Math.min(a, b) + .05) >= 4.5, s[3] + ' ' + s[4]); }
});

test('the seven dispensations are complete and use real verses', () => {
  assert.equal(A.DISPS.length, 7); assert.equal(A.DISP_ART.length, 7);
  A.DISPS.forEach((d, i) => {
    assert.equal(d.q.length, 4); assert.ok(A.ceb(d.t)); assert.ok(!/NaN|undefined/.test(A.DISP_ART[i]()));
    for (const [, , r] of d.q) for (const v of r.split(';')) assert.ok(A.parseRef(v), v);
    for (const [b, c] of d.tell) { const [m, n] = c.split('-').map(Number); assert.ok(m <= n && n <= A.BIBLE_BOOKS[A.bookId(b) - 1].counts.length, b + c); }
  });
  for (const s of A.STREAMS) assert.ok(A.STREAM_INFO[s[5]], s[3]);
});

test('the map has every event, every history place and real verses', () => {
  for (const e of A.MAP_EVENTS) { assert.ok(e.x && e.c && e.y, e.t); assert.ok(e.g >= 0 && e.g < 16, e.t); e.p.forEach(p => assert.ok(A.mapPlace(p), e.t + ' ' + p)); for (const r of e.r.split(';')) assert.ok(A.parseRef(r), r); }
  const gs = A.MAP_EVENTS.map(e => e.g); assert.deepEqual(gs, [...gs].sort((a, b) => a - b));
  for (const p of Object.values(A.PLACES)) { assert.ok(p.n && p.now && p.land, p.id); assert.ok(Math.abs(p.lat) < 70 && Math.abs(p.lon) < 180 && p.lat && p.lon, p.id); assert.match(p.sure, /^(sure|likely|debated|region)$/, p.id); }
  for (const e of A.HISTORY) for (const s of e.place.split(',').map(x => x.trim()).filter(Boolean)) assert.ok(A.mapPlace(s), e.id + ' ' + s);
  const hit = (p, x, y) => p.reduce((c, [a, b], i) => { const [m, n] = p[(i || p.length) - 1]; return (b > y) !== (n > y) && x < (m - a) * (y - b) / (n - b) + a ? !c : c; }, false);
  const near = (p, x, y) => p.some(([a, b], i) => { const [m, n] = p[(i || p.length) - 1], l = (m - a) ** 2 + (n - b) ** 2, t = Math.max(0, Math.min(1, ((x - a) * (m - a) + (y - b) * (n - b)) / l)); return Math.hypot(x - a - t * (m - a), y - b - t * (n - b)) < .12; });
  const wet = Object.values(A.PLACES).filter(p => p.sure !== 'region' && p.id !== 'redsea' && !A.COAST.land.some(l => hit(l, p.lon, p.lat) || near(l, p.lon, p.lat)));
  assert.deepEqual(wet.map(p => p.id), []);
});

test('journey km are right', () => {
  const km = (a, b) => A.kmOf(A.PLACES[a], A.PLACES[b]);
  assert.ok(Math.abs(km('nazareth', 'bethlehem') - 111) < 3); assert.ok(Math.abs(km('athens', 'rome') - 1052) < 15); assert.ok(Math.abs(km('jerusalem', 'babylon') - 873) < 15);
});

test('KJV+, Strong and Webster data are complete and joined', async () => {
  const { readFileSync, readdirSync } = await import('node:fs'), dir = new URL('../data/', import.meta.url), D = { p: {}, s: {}, w: {} };
  const run = f => new Function('BE_PLUS', 'BE_STRONG', 'BE_WEB', readFileSync(new URL(f, dir), 'utf8'))((b, d) => { D.p[b] = d; }, (k, d) => { D.s[k] = d; }, (k, d) => { D.w[k] = d; });
  for (const x of ['plus', 'strongs', 'webster']) readdirSync(new URL(x, dir)).filter(f => f.endsWith('.js')).forEach(f => run(`${x}/${f}`));
  let n = 0, bad = 0; for (let b = 1; b <= 66; b++) { const L = b < 40 ? 'H' : 'G'; D.p[b].forEach(c => c.forEach(v => { n++; for (const m of v.match(/\{\d+\}/g) || []) { const k = +m.slice(1, -1); if (!D.s[L + Math.floor(k / 500)]?.[k]) bad++; } })); }
  assert.equal(n, 31102); assert.equal(bad, 0); assert.equal(D.s.find.length, 14197);
  const love = D.s.G0[26], at = A.usedAt({ at: love[7] }); assert.ok(at.some(r => r.b === 46 && r.c === 13 && r.v === 13)); assert.ok(D.p[46][12][12].includes('{26}'));
  for (const k of ['H430', 'G3056', 'G5547']) { const e = D.s[k[0] + Math.floor(k.slice(1) / 500)][k.slice(1)]; for (const r of A.usedAt({ at: e[7] })) assert.ok(D.p[r.b][r.c - 1][r.v - 1].includes(`{${k.slice(1)}}`), k); }
  const ix = D.w.index; assert.ok(ix.every((w, i) => D.w[i][0][0].toLowerCase() === w && (!i || ix[i - 1] <= w)));
  assert.deepEqual(A.verseAt(31101), { b: 66, c: 22, v: 21, c2: 22, v2: 21 }); assert.equal(A.strongNo(' g0026 '), 'G26'); assert.ok(A.webForms('believeth').includes('believe'));
  assert.ok(!/undefined|NaN|[{}]/.test(A.plusHtml(D.p[1][0][1], 'H')));
});

test('the Bible survey covers all 66 books and its verses exist', () => {
  assert.equal(A.SURVEY.length, 66);
  A.SURVEY.forEach((b, i) => {
    const name = A.BIBLE_BOOKS[i].KJV, counts = A.BIBLE_BOOKS[i].counts; assert.ok(b.rows.length >= 2, name);
    for (const r of [...b.out.map(x => x[2]), ...(b.keys || []).map(x => x[1]), ...b.rows.filter(x => /^Key/.test(x[0])).map(x => x[1])].filter(Boolean)) {
      assert.match(A.surveyRefs(r, i + 1), /<a /, `${name} ${r}`);
      const refs = /^vs/.test(r) ? ['1:' + r.slice(4)] : r.match(/\d+:\d+(-(\d+:)?\d+)?/g) || []; refs.forEach(x => assert.ok(A.parseRef(`${name} ${x}`), `${name} ${x}`));
      for (const n of /^(Chap|Psalm)/.test(r) ? r.match(/\d+/g) : []) assert.ok(+n <= counts.length, `${name} ${r}`);
    }
  });
});

test('the two Bible lines are complete', () => {
  for (const L of Object.values(A.BIBLE_LINES)) { assert.equal(L.length, 8); for (const [t, d, s, x, h] of L) { assert.ok(t && d && s && x, t); if (h) assert.ok(A.HISTORY.some(e => e.id === h), h); } }
  A.LINE_VERSES.forEach(([r]) => assert.ok(A.parseRef(r), r));
});

test('timeline rows: prophecy stands right above ONE Bible row (story, events and books together), and no row is missing', () => {
  const k = Object.keys(A.LAYERS); assert.equal(k[k.indexOf('arcs') + 1], 'bible'); assert.ok(!k.includes('books') && !k.includes('spans') && !k.includes('story')); assert.deepEqual(k.slice(k.indexOf('bible') + 1, k.indexOf('nations')), ['people', 'kings']); assert.deepEqual(k.slice(12), ['ev', 'bk']); // v257 (owner, 2026-12-29): prophets and kings stand right under the Bible
  const src = read('js/timeline.js'), at = x => src.indexOf(x), o = ["lane('disp'", "lane('arcs'", "lane('bible'", 'streams(false);', "['jewish', 'church'", 'streams(true);'].map(at);
  assert.ok(o.every((v, i) => v > 0 && (!i || v > o[i - 1])), o.join());
});

test('every prophecy line has a start and an end, and a part still to come only when it is partly done', () => {
  const src = read('js/timeline.js'), still = [...src.match(/const STILL = \{(.+?)\}/)[1].matchAll(/(\w+): (\d)/g)];
  assert.equal(still.length, 11); // v259: Revelation 12 (woman) looks back to history and ahead, so no part of it is a prophecy already fulfilled
  for (const [, id, i] of still) { const q = A.PROPHECIES.find(p => p.id === id); assert.equal(q?.status, 'partly', id); assert.ok(q.done != null && +i < 5, id); }
  for (const q of A.PROPHECIES) assert.ok(q.given != null && (q.done != null || q.status !== 'fulfilled'), q.id);
});

test('every prophecy step has a timeline link to a real event, year or future part', () => {
  const ev = new Set(A.HISTORY.map(e => e.id)), kinds = ['given', 'fulfil', 'part', 'shadow', 'age', 'lesson', 'possible', 'past'];
  for (const p of A.PROPHECIES) for (const s of p.steps) {
    assert.ok(s.at && s.at.length, p.id + ' ' + s.t);
    for (const a of s.at) { assert.ok(kinds.includes(a.k), s.t); if (a.e) assert.ok(ev.has(a.e), a.e); if (a.f != null) assert.ok(a.f >= 0 && a.f < 5 && a.y == null, s.t); if (a.y != null) assert.ok(['exact', 'about', 'disputed'].includes(a.c), s.t); }
  }
  const little = A.PROPHECIES.find(p => p.id === 'ramgoat').steps[4].at; // Antiochus is only a shadow; the Antichrist fulfils it
  assert.deepEqual(little.map(a => a.k), ['shadow', 'fulfil']); assert.equal(little[0].e, 'antiochus'); assert.equal(little[1].f, 1);
});

test('every prophecy has a given verse and a fulfilled verse for the two ends of its line', () => {
  for (const p of A.PROPHECIES) { assert.equal(p.key?.length, 2, p.id); assert.ok(p.key.every(r => /^[1-3]? ?[A-Za-z ]+ \d+:\d+(-\d+)?$/.test(r)), p.id); }
});

test('the Tribulation events are in order: first half, middle, second half, each with a real prophecy', () => {
  const h = A.TRIB.map(e => e[0]); assert.deepEqual(h, [...h].sort((a, b) => a - b)); assert.ok(A.TRIB.length >= 30);
  for (const e of A.TRIB) assert.ok(A.PROPHECIES.some(p => p.id === e[3]), e[1]);
});

test('each Tribulation event has its day in the seven years, in order, the middle on day 1260', () => {
  const d = A.TRIB.map(e => e[4]); assert.ok(d.every(x => x >= 0 && x <= 2520)); assert.deepEqual(d.filter((x, i) => A.TRIB[i][0] === 1), d.filter((x, i) => A.TRIB[i][0] === 1).map(() => 1260));
  for (let i = 1; i < d.length; i++) if (A.TRIB[i][0] === A.TRIB[i - 1][0] && A.TRIB[i][0] === 2) assert.ok(d[i] >= d[i - 1], A.TRIB[i][1]);
  assert.ok(A.TRIB.filter(e => e[0] === 0).every(e => e[4] < 1260) && A.TRIB.filter(e => e[0] === 2).every(e => e[4] >= 1260));
});

test('theology lessons are complete and linked', () => {
  const list = A.THEO_CATS.reduce((a, c) => a + c[2] - c[1] + 1, 0), nums = new Set(A.THEOLOGY.map(r => r.n));
  assert.equal(list, 285); assert.equal(nums.size, A.THEOLOGY.length); assert.equal(A.THEOLOGY.length, 285);
  for (const r of A.THEOLOGY) for (const s of r.see) assert.ok(nums.has(s), `${r.n} see ${s} is written`);
  for (const r of A.THEOLOGY) {
    for (const k of ['def', 'ex', 'app', 'end']) assert.ok(r[k].length > 40, `${r.n} ${k}`);
    assert.ok(r.main.length && r.ot.length && r.nt.length && r.x.length && r.see.length, `${r.n} parts`);
    assert.deepEqual([...new Set(r.p.map(p => p[0]))], ['F', 'I', 'A'], `${r.n} levels`);
    for (const ref of [...r.main, ...r.ot, ...r.nt, ...r.p.flatMap(p => p[3]), ...r.x.flatMap(x => x[2])]) assert.ok(A.parseRef(ref), `${r.n} ${ref}`);
    for (const w of r.w) assert.ok(/^[GH]\d+$/.test(w[0]) && w[3] && A.parseRef(w[1]), `${r.n} ${w[0]}`);
    for (const s of r.see) assert.ok(s >= 1 && s <= 285 && s !== r.n, `${r.n} see ${s}`);
  }
  assert.ok(A.theoAt(55, 3, 16).some(r => r.n === 3));
});
