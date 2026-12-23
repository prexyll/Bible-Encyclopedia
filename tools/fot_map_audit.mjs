// Write the map audit ledgers: node tools/fot_map_audit.mjs
// Needs work/geo/ancient.jsonl (OpenBible.info Bible Geocoding Data, CC-BY), which is not kept in the repository.
import fs from 'node:fs';

const root = new URL('../', import.meta.url);
const read = f => fs.readFileSync(new URL(f, root), 'utf8');
const BOOKS = new Function(read('data/books.js') + ';return BIBLE_BOOKS')();
const { PLACES, MAP_EVENTS, PLACE_SAME } = new Function(read('data/places.js') + ';return {PLACES,MAP_EVENTS,PLACE_SAME}')();
const STUDY = new Function(read('data/map-study.js') + ';return MAP_STUDY')();
const WILD = new Function(read('data/map-wild.js') + ';return MAP_WILD')();
const KJV = {};
for (const b of BOOKS) new Function('BE_BOOK', read(`data/bible/KJV/${b.id}.js`))((v, id, chapters) => { KJV[id] = chapters; });

const list = MAP_EVENTS.map((e, i) => ({ ...e, ...STUDY.patch[i + 1], id: String(i + 1), was: 'existing' }));
for (const e of STUDY.events) {
  let at = list.findIndex(x => x.id === e.a);
  const under = new Set([e.a]);
  while (under.has(list[at + 1]?.a)) under.add(list[++at].id);
  list.splice(at + 1, 0, { ...e, was: 'new' });
}
const place = id => STUDY.places[id] || PLACES[PLACE_SAME[id] || id];

// "Genesis 2:8-14; 1 Kings 3" as [book, first chapter, last chapter].
const spans = refs => (refs || '').split(';').map(s => s.trim()).filter(Boolean).map(ref => {
  const m = ref.match(/^(.+?) (\d+)(?::\d+)?(?:-(?:(\d+):)?(\d+))?$/);
  const book = m && BOOKS.find(b => b.KJV === m[1] || b.KJV === m[1] + 's');
  if (!book) throw Error('Unknown reference: ' + ref);
  return [book.id, +m[2], +(m[3] || (ref.includes(':') ? m[2] : m[4] || m[2]))];
});
const chapterText = refs => spans(refs).flatMap(([b, a, z]) => KJV[b].slice(a - 1, z).flat()).join(' ').toLowerCase().replace(/æ/g, 'ae').replace(/[’'-]/g, '');

// The words to look for in the King James text for a place used on the map.
const ALIAS = { Egypt: 'egypt', kadesh: 'kadesh', crossing: 'jordan', sela: 'selah|sela', redsea_x: 'red sea', jordan_x: 'jordan', sea_x: 'sea', judaea_w: 'wilderness', ashdod: 'ashdod|azotus', ararat: 'ararat', sinai: 'sinai|horeb', ethiopia: 'ethiopia', gergesa: 'gadarenes|gergesenes', ramah: 'ramah|ramathaim', mizpah: 'mizpeh|mizpah', succoth_j: 'succoth', zin: 'zin', paran: 'paran', nippur: 'tel-abib', media: 'medes', galatia: 'galatia', judah: 'judah', libnah: 'libnah', shittim: 'shittim', adam: 'adam' };
const wordOf = id => {
  if (ALIAS[id]) return ALIAS[id];
  const p = place(id);
  return p.n.toLowerCase().replace(/[’']/g, '').replace(/\?.*|\(.*?\)|^(mount|the|wilderness of|brook|hill of|land of|country of the) /g, '').split(/[,/]| in | of | by /)[0].trim();
};
const unnamed = e => e.p.filter(id => !new RegExp(wordOf(id).replace(/-/g, '')).test(chapterText(e.r)));

// Every place OpenBible finds in each chapter.
const named = {};
for (const line of read('work/geo/ancient.jsonl').trim().split('\n')) {
  const j = JSON.parse(line), name = j.friendly_id.replace(/ \d+$/, '');
  for (const v of j.verses || []) (named[+v.sort.slice(0, 2) + ':' + +v.sort.slice(2, 5)] ||= new Set()).add(name);
}
const covering = {};
for (const e of [...list, ...WILD.stages.map(s => ({ ...s, id: 'wilderness/' + s.id }))]) for (const [b, a, z] of spans(e.r)) for (let c = a; c <= z; c++) (covering[b + ':' + c] ||= new Set()).add(e.id);

const rows = [['book', 'chapter', 'status', 'places named in the chapter', 'map events citing the chapter']], books = [];
for (const b of BOOKS) {
  const count = { book: b.KJV, chapters: KJV[b.id].length, map: 0, open: 0, none: 0 };
  for (let c = 1; c <= count.chapters; c++) {
    const key = b.id + ':' + c, places = [...(named[key] || [])], events = [...(covering[key] || [])];
    const status = events.length ? 'on a map' : places.length ? 'places named, no map cites it' : 'no place named';
    count[events.length ? 'map' : places.length ? 'open' : 'none']++;
    rows.push([b.KJV, c, status, places.join('; '), events.join('; ')]);
  }
  books.push(count);
}
const csv = v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v;
fs.writeFileSync(new URL('content-review/visual-audit/CHAPTER_LEDGER.csv', root), rows.map(r => r.map(csv).join(',')).join('\n') + '\n');

const SURE = { sure: 'known', likely: 'likely', debated: 'uncertain', region: 'wide area' };
const cell = s => String(s).replace(/\|/g, '/');
const total = k => books.reduce((n, b) => n + b[k], 0);
let md = `# Map audit ledger: Genesis to Revelation

Made by \`tools/fot_map_audit.mjs\`. Chapter by chapter detail is in \`CHAPTER_LEDGER.csv\`.

**How this was reviewed.** Place names in every chapter come from OpenBible.info's verse index (CC-BY), so no chapter is skipped. Events were chosen and written by editorial judgement, and their verse references were checked to exist. This is not a verse-by-verse reading of the whole Bible, and a scholar or the owner should review it.

- Books reviewed: ${books.length}. Chapters reviewed: ${total('chapters')}.
- Chapters cited by at least one map: ${total('map')}. Chapters that name a place but are not cited by a map: ${total('open')}. Chapters naming no place: ${total('none')}.
- Map events: ${list.length} (${list.filter(e => e.was === 'existing').length} existing, ${list.filter(e => e.was === 'new').length} new), plus the 40-year journey in ${WILD.stages.length} parts.

A chapter that names a place but is not cited is not always a missing event: lists, genealogies, laws, poetry and prophecy name many places without telling of something that happened there.

## Books

| Book | Chapters | Cited by a map | Names a place, not cited | No place |
| --- | --- | --- | --- | --- |
`;
md += books.map(b => `| ${b.book} | ${b.chapters} | ${b.map} | ${b.open} | ${b.none} |`).join('\n');
md += `

## Events

"Not in the cited chapters" lists map places whose name the King James text does not use there: an identification (such as a modern site for an unnamed spot), another spelling, or a place known from a parallel passage.

| Map id | Status | Event | Book and chapter (KJV) | Places: today (certainty) | Journey | Not in the cited chapters |
| --- | --- | --- | --- | --- | --- | --- |
`;
md += list.map(e => `| ${e.id} | ${e.was}${e.was === 'existing' && STUDY.patch[e.id] ? ', corrected' : ''} | ${cell(e.t)} | ${cell(e.r || '—')} | ${cell(e.p.map(id => `${place(id).n}: ${place(id).now} (${SURE[place(id).sure]})`).join('; ') || 'none')} | ${e.j ? 'yes' : 'no'} | ${e.r ? unnamed(e).map(id => place(id).n).join(', ') : ''} |`).join('\n');
md += `

## Camps of Numbers 33

| No. | Camp | Verse | On the map |
| --- | --- | --- | --- |
`;
md += WILD.camps.map(c => `| ${c.n} | ${c.name} | Numbers 33:${c.v} | ${c.place ? `${place(c.place).now} (${SURE[place(c.place).sure]})` : 'no: not identified'} |`).join('\n');
md += `

## Left off the maps, or unresolved

| Passage | Matter |
| --- | --- |
| Genesis 2:8-14 | Eden cannot be located; two proposed areas are shown as uncertain |
| Genesis 4:16 | The land of Nod is not known; no map |
| Genesis 8:4 | The mountains of Ararat, not one peak |
| Genesis 24:62; 25:11 | The well Lahai-roi is not located |
| Genesis 32:22 | Jacob's ford of the Jabbok: the Jabbok is not in the river data, so no crossing line is drawn |
| Exodus 14 | The place of the sea crossing is disputed; one proposal is illustrated |
| Numbers 33 | ${WILD.camps.filter(c => !c.place).length} of 42 camps have no accepted identification and are listed without a position |
| Joshua 3-4 | The ford is described as "right against Jericho" but not marked |
| Joshua 13-21 | Tribal borders and town lists are not drawn as borders |
| 1 Samuel 21-22 | Nob has no accepted site |
| 1 Kings 9:28 | Ophir is not identified |
| 1 Kings 17:3 | The brook Cherith is proposed only |
| Job 1:1 | The land of Uz is not located; no map |
| Ezekiel 38-39 | Gog, Magog and their allies are disputed; no map |
| Matthew 5:1; 28:16 | The mountains are not named |
| Matthew 8:28; Mark 5:1; Luke 8:26 | Gadarenes or Gergesenes: the east shore is shown as likely |
| John 1:28; 3:23 | Bethabara and Aenon near Salim are uncertain and not placed |
| Luke 1:39 | Elisabeth's city in the hill country of Juda is not named |
| Luke 24:13 | Several sites are proposed for Emmaus |
| Acts 9:3; 22:6 | The spot where the Lord met Saul is not named; the road is shown as reconstructed |
| Galatians 1:17 | Where in Arabia Saul went is not said |
| Jonah 1-2 | Tarshish and the place of the fish are not known; only a direction is shown |
| Acts 27:14-44 | The storm track to Malta is reconstructed |
| Revelation 11; 17-18; 20-22 | Symbolic or future places are not added as geography |
| Psalms, Proverbs, Ecclesiastes, Song | Poetry names places without events; no events added |
| Between the Testaments | Not part of the 66 books; see the history map |
`;
fs.writeFileSync(new URL('content-review/visual-audit/AUDIT_LEDGER.md', root), md);
console.log(`books ${books.length}, chapters ${total('chapters')}, cited ${total('map')}, named-not-cited ${total('open')}, events ${list.length}`);
console.log('unnamed:', list.filter(e => e.r && unnamed(e).length).map(e => e.id + ':' + unnamed(e).join(',')).join(' | '));
