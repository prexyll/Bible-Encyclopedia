// Builds the tables of the Timeline audit from the app's own data, before and after.
//   node tools/audit-timeline-report.mjs <published app/> <proposed app/> <out folder/>
// It only reads the two apps. Who gave each prophecy, and what kind of evidence stands behind it, was written by hand below.
import fs from 'node:fs';
import path from 'node:path';
const [before, after, out] = process.argv.slice(2);
const load = (root, cross = 33) => {
  const read = f => fs.readFileSync(path.join(root, f), 'utf8');
  const files = [...read('index.html').matchAll(/script src="([^"]+)"/g)].map(m => m[1].split('?')[0]).filter(f => f !== 'js/main.js');
  const fake = `const document={addEventListener(){}},localStorage={getItem(k){return k==='be-cross'?'${cross}':null},setItem(){}},navigator={language:'en'},innerWidth=1200;`;
  return new Function(fake + files.map(read).join('\n') + ';return {BOOK_STORY,BOOK_DATES,PROPHECIES,HISTORY,TIMELINE_PEOPLE,ENDS,pEnds,endName,fy,bookYear,evYear,storyYear,astro,PHASES,STREAMS,BOOK_WHY:typeof BOOK_WHY==="undefined"?{}:BOOK_WHY,bookSpan:typeof bookSpan==="undefined"?null:bookSpan}')();
};
const B = load(before), A = load(after), B30 = load(before, 30), A30 = load(after, 30);
const cell = s => String(s ?? '').replace(/\|/g, '/').replace(/\s*\n\s*/g, ' ');
const row = (...c) => `| ${c.map(cell).join(' | ')} |`;
const yr = y => y == null ? 'none' : y < 0 ? `${-y} BC` : `AD ${y}`;
const span = ([a, b]) => a === b ? yr(a) : a < 0 && b < 0 ? `${-a}–${-b} BC` : a > 0 ? `AD ${a}–${b}` : `${yr(a)} – ${yr(b)}`;

// id: [who gave it, how its year is known, basis, reason]. Basis: S = Scripture itself makes the match; H = Scripture foretells it and
// Scripture or history records it; I = the match is our prophetic interpretation; F = plainly future, its place in the order is our interpretation.
const HAND = {
  seed: ['The LORD God, to the serpent', 'Ussher’s year for the Fall (disputed)', 'S', 'Hebrews 2:14 and Romans 16:20 speak of Satan’s defeat; the link with Genesis 3:15 is widely agreed.'],
  abraham: ['The LORD, to Abram', 'Counted back from the Exodus (Exodus 12:40; Genesis 12:4)', 'S', 'Galatians 3:8 and 3:16 name the promise. The land promise as still future is our interpretation.'],
  passover: ['The LORD, to Moses and Aaron', 'The Exodus, 480 years before Solomon’s fourth year (1 Kings 6:1)', 'S', '1 Corinthians 5:7 and John 19:36 say so.'],
  brazen: ['Moses, at the LORD’s word', 'Near the end of the forty years (Numbers 21; 33:38)', 'S', 'Jesus says so in John 3:14.'],
  sceptre: ['Jacob; then Balaam, Nathan and Jeremiah', 'Jacob’s last words, 17 years after he came to Egypt (Genesis 47:28)', 'S', 'Luke 1:32-33 gives Him David’s throne. The rule from Jerusalem is still awaited.'],
  virgin: ['Isaiah; Micah for Bethlehem', 'In the days of Ahaz, at the war with Rezin and Pekah (Isaiah 7:1)', 'S', 'Matthew 1:22-23 and 2:5-6 say so.'],
  donkey: ['Zechariah', 'Zechariah’s last dated message is 518 BC (Zechariah 7:1). Chapters 9–14 carry no date, so 518 is only near', 'S', 'Matthew 21:4-5 and 27:9-10 say so.'],
  cross: ['David', 'Inside David’s reign, 1010–970 BC; the psalm gives no year', 'S', 'Matthew 27:46 and John 19:24 say so.'],
  servant: ['Isaiah', 'Inside Isaiah’s ministry; the chapter gives no year', 'S', 'Acts 8:32-35 and 1 Peter 2:24 say so.'],
  resurrection: ['David; Jonah is the sign', 'Inside David’s reign; the psalm gives no year', 'S', 'Acts 2:29-32 and Matthew 12:40 say so.'],
  feasts: ['The LORD, to Moses', 'At Sinai, before the first month of the second year (Leviticus 1:1; Exodus 40:17; Numbers 1:1)', 'I', 'The New Testament names Passover, Firstfruits and Pentecost. The three autumn feasts as future events are our interpretation.'],
  nineveh: ['Nahum', 'After Thebes (No) fell in 663 BC (Nahum 3:8), before 612 BC', 'H', 'The Babylonian Chronicle records the fall.'],
  tyre: ['Ezekiel', 'The eleventh year of the captivity (Ezekiel 26:1)', 'H', 'Ezekiel 29:18 records Nebuchadnezzar’s siege. Alexander’s part is from history.'],
  seventy: ['Jeremiah', 'The fourth year of Jehoiakim (Jeremiah 25:1)', 'S', '2 Chronicles 36:21-22 and Daniel 9:2 say so.'],
  cyrus: ['Isaiah', 'Inside Isaiah’s ministry; the chapter gives no year', 'S', 'Ezra 1:1-3 records the decree.'],
  temple70: ['Jesus', 'The week before the Cross (Luke 19:41-44)', 'H', 'Josephus records AD 70. Scripture foretells it and does not record it.'],
  bones: ['Ezekiel', 'After the news that Jerusalem had fallen, the twelfth year and tenth month (Ezekiel 33:21)', 'I', 'Scripture does not name 1948. We see a beginning there; the breath and the one King are still future.'],
  statue: ['Daniel, to Nebuchadnezzar', 'The second year of Nebuchadnezzar (Daniel 2:1)', 'H', 'Daniel 2:38 names Babylon, and 8:20-21 names Media-Persia and Greece. Rome, and the feet as future, are our interpretation.'],
  furnace: ['Told by Daniel; an event used as a picture', 'Daniel 3 gives no year', 'I', 'Scripture does not call it a prophecy, so “Partly fulfilled” may mislead (owner decision). The link with the Tribulation is our interpretation.'],
  tree: ['Daniel, to Nebuchadnezzar', 'Late in the reign of Nebuchadnezzar; Daniel 4 gives no year', 'S', 'Daniel 4:28 and 4:33 record the fulfilment.'],
  wall: ['Daniel, to Belshazzar', 'The night Babylon fell (Daniel 5:30)', 'S', 'Daniel 5:30-31 records it the same night, so this is a point and not a long line.'],
  lions: ['Told by Daniel; an event used as a picture', 'Early in the rule of Darius the Mede (Daniel 6:1)', 'I', 'Scripture does not call it a prophecy, so “Partly fulfilled” may mislead (owner decision). The link with Israel’s remnant is our interpretation.'],
  beasts: ['Daniel', 'The first year of Belshazzar (Daniel 7:1)', 'H', 'Daniel 7:17 calls them four kings. The little horn as the future Antichrist is our interpretation.'],
  ramgoat: ['Daniel; Gabriel explains it', 'The third year of Belshazzar (Daniel 8:1)', 'S', 'Daniel 8:20-21 names Media-Persia and Grecia. Antiochus stays a shadow only.'],
  weeks: ['Gabriel, to Daniel', 'The first year of Darius (Daniel 9:1)', 'I', 'Luke 19:42-44 speaks of the time of visitation. The start in 444 BC, the count to AD 33 and the gap are our interpretation.'],
  kings: ['A heavenly messenger, to Daniel', 'The third year of Cyrus (Daniel 10:1)', 'H', 'History records verses 2–35. Verse 36 onward as Antichrist is our interpretation.'],
  timeend: ['A heavenly messenger, to Daniel', 'The third year of Cyrus (Daniel 10:1)', 'F', 'Jesus places the great tribulation ahead (Matthew 24:21).'],
  pentecost: ['Joel', 'Joel names no king and no year; 830 BC is disputed', 'S', 'Peter says so in Acts 2:16. The signs in the sky are still awaited.'],
  olivet: ['Jesus', 'The week before the Cross (Matthew 24:3)', 'F', 'The futurist reading is our interpretation; others see mostly AD 70.'],
  rapture: ['Paul, by the word of the Lord', 'Paul’s letter from Corinth (1 Thessalonians 4:15). Here the letter itself gives the prophecy', 'F', 'The event is plain in the text. Before the Tribulation is our interpretation.'],
  bema: ['Paul', 'Paul’s letter. Here the letter itself gives the prophecy', 'F', 'The judgment is plain in the text. Its place after the Rapture is our interpretation.'],
  candlesticks: ['Jesus, to John', 'John on Patmos, told to write what he saw (Revelation 1:9-11)', 'I', 'The seven churches were real (Revelation 1:11). Seven church ages is an interpretation.'],
  olives: ['Zechariah', 'As for the King on a colt: chapters 9–14 carry no date', 'F', 'Acts 1:11-12 agrees with the place. A real future event is our premillennial reading.'],
  sheep: ['Jesus', 'The week before the Cross (Matthew 24:3; 25:31)', 'F', 'Its place at His coming is in the text (Matthew 25:31). Apart from the White Throne is our interpretation.'],
  millennium: ['Isaiah; John gives the thousand years', 'Inside Isaiah’s ministry (Isaiah 2:1); John about AD 95', 'F', 'A literal thousand years after His coming is our premillennial reading.'],
  ezektemple: ['Ezekiel', 'The twenty-fifth year of the captivity (Ezekiel 40:1)', 'F', 'A real Temple in the Kingdom is our dispensational reading.'],
};
const JOHN = ['John, by the angel of Jesus Christ (Revelation 1:1)', 'John on Patmos, told to write what he saw (Revelation 1:9-11), so vision and writing fall together', 'F'];
const JOHN_WHY = {
  throne: 'After the Rapture and before the seals is our interpretation.', seals: 'The order is in the text; the first half of the Tribulation is our interpretation.',
  sealed: 'Israelites by the plain words of Revelation 7:4-8; the time is our interpretation.', trumpets: 'The order is in the text; real future judgments is our interpretation.',
  witnesses: 'The 1,260 days are in the text (Revelation 11:3). The text gives no names.', woman: 'The Man child is Christ (Revelation 12:5; Psalms 2:7-9). The flight of 1,260 days is future in our interpretation.',
  mark: 'The 42 months are in the text (Revelation 13:5). We name no one.', angels14: 'The words are plain; the time is our interpretation.', vials: 'The order is in the text (Revelation 15:1; 16:1); the last half of the Tribulation is our interpretation.',
  babylon: 'The fall is in the text; who she is, is debated.', gog: 'Revelation 20:7-9 places it after the thousand years. How Ezekiel 38–39 belongs with it is debated.',
  coming: 'His return is agreed by all who hold the faith; the order around it is our interpretation.', whitethrone: 'Revelation 20:11 places it after the thousand years.', newjerusalem: 'Revelation 21:1 places it last.',
};
const BASIS = { S: 'Scripture itself makes the match', H: 'Foretold in Scripture; recorded in history', I: 'Prophetic interpretation', F: 'Still future; its place in the order is our interpretation' };
const STATUS = { fulfilled: 'Fulfilled', partly: 'Partly fulfilled', future: 'Awaiting fulfilment' };
// Why a published arc is changed.
const WHY = {
  seed: 'The last sentence on the serpent is Revelation 20:10. That is before the Great White Throne, not in Eternity.',
  abraham: 'The arc was right. The Israel bar named Abraham began in 2000 BC; it now begins at his call in 2091 BC, like the arc and the event.',
  feasts: 'Leviticus was given between the raising of the tabernacle on the first day of the second year (Exodus 40:17) and the second month (Numbers 1:1). The Exodus is 1446 BC, so Sinai’s second year is 1445 BC.',
  bones: 'The news of the fall reached Ezekiel in the twelfth year, tenth month (Ezekiel 33:21), early 585 BC. “Bone to his bone” in 1948 is shown as “in part”, because Scripture does not name that year.',
  weeks: 'With AD 30 chosen, the line stopped at AD 30 while its words said AD 33. The count of 69 weeks from 444 BC belongs to AD 33, so it now keeps that year.',
  timeend: 'The resurrection of “some to shame” (Daniel 12:2) now ends at the Great White Throne (Revelation 20:12-13), not in the middle of the last part.',
  throne: 'All its steps are after the Rapture, but the line ended in the middle of the Tribulation. It now ends where its steps say.',
  woman: 'The line ran backwards, from AD 95 to AD 33. Revelation 12:1-5 looks back at the birth and ascension of Christ; what it foretells (12:7-14) is future. It is not a prophecy fulfilled before it was given.',
  millennium: 'The line starts in 700 BC but named Revelation 20:4 as its first verse. Isaiah 2:2 is the verse given then; Revelation 20:4 now stands at the other end.',
};
const TRIB_WHY = 'Published lines in the Tribulation all ended at one point, its middle. This one now ends at its own first event in the app’s Tribulation list. That is an order, not a date.';
const endText = (D, q) => { const e = D.pEnds(q); return { a: D.endName(e.a), b: q.done != null ? yr(q.done) : D.endName(e.b), c: e.c == null ? '' : D.endName(e.c), raw: e }; };
const evs = (D, q) => { const seen = []; for (const s of q.steps) for (const l of s.at || []) if (['fulfil', 'part', 'shadow'].includes(l.k)) { const n = l.e ? D.HISTORY.find(e => e.id === l.e)?.title : l.f != null ? D.ENDS[l.f].u + ' (no date)' : l.y ? yr(l.y) : ''; const t = `${s.t}${n ? ': ' + n : ''}${l.k === 'fulfil' ? '' : l.k === 'part' ? ' (in part)' : ' (shadow only)'}`; if (!seen.includes(t)) seen.push(t); } return seen.join('; ') || 'No single event is claimed'; };
const certain = (D, q) => { const l = q.steps.flatMap(s => s.at || []).filter(x => x.k === 'fulfil' && !(x.f != null)); const c = new Set(l.map(x => x.c || D.HISTORY.find(e => e.id === x.e)?.certainty).filter(Boolean)); return q.done == null ? 'no date is set' : c.has('disputed') ? 'approximate, year disputed' : c.has('about') ? 'approximate' : 'known year'; };
const futureRefs = q => [...new Set(q.steps.filter(s => (s.at || []).some(l => ['fulfil', 'part'].includes(l.k))).flatMap(s => String(s.refs).split(/;\s*/)))].join('; ');

const arcs = [], index = [];
let changed = 0;
for (const q of A.PROPHECIES) {
  const p = B.PROPHECIES.find(x => x.id === q.id), h = HAND[q.id] || [...JOHN, JOHN_WHY[q.id]];
  if (!h[3]) throw Error('no hand notes for ' + q.id);
  const b = endText(B, p), a = endText(A, q);
  const moved = Math.abs(b.raw.b - a.raw.b) > .01 || Math.abs((b.raw.c ?? 0) - (a.raw.c ?? 0)) > .01;
  const reason = WHY[q.id] || (moved ? TRIB_WHY : 'No change. The given year, both ends and the verses agree.');
  const isChanged = !!WHY[q.id] || moved; if (isChanged) changed++;
  const line = x => `${x.a} → ${x.b}${x.c ? `, then dashed to ${x.c}` : ''}`;
  index.push(row(index.length + 1, `[${q.en}](#${index.length + 1}-${q.en.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s/g, '-')})`, line(b), line(a), STATUS[q.status], h[2], isChanged ? 'Yes' : 'No'));
  arcs.push(`### ${index.length}. ${q.en}`, '', row('What was checked', 'Published (v257)', 'Proposed'), row('---', '---', '---'),
    row('Given by', h[0], 'same'), row('Verse where it is given (KJV)', p.key?.[0], q.key?.[0] === p.key?.[0] ? 'same' : q.key[0]),
    row('Year given', yr(p.given), p.given === q.given ? 'same' : yr(q.given)), row('How that year is known', h[1], 'same'),
    row('Fulfilling event', evs(B, p), evs(A, q) === evs(B, p) ? 'same' : evs(A, q)),
    row('Year of fulfilment', `${p.done == null ? 'none' : yr(p.done)} (${certain(B, p)})`, p.done === q.done ? 'same' : `${q.done == null ? 'none' : yr(q.done)} (${certain(A, q)})`),
    row('Fulfilment verses', futureRefs(p), futureRefs(q) === futureRefs(p) ? 'same' : futureRefs(q)),
    row('Line on the Timeline', line(b), line(a) === line(b) && !moved ? 'same' : line(a) + (moved && line(a) === line(b) ? ' (at its own first event)' : '')),
    row('Status', STATUS[p.status], p.status === q.status ? 'same' : STATUS[q.status]), row('Kind of evidence', `${BASIS[h[2]]}. ${h[3]}`, 'same'), '', `**${isChanged ? 'Correction' : 'Result'}:** ${reason}`, '');
}
fs.mkdirSync(out, { recursive: true });
const count = k => A.PROPHECIES.filter(q => (HAND[q.id] || JOHN)[2] === k).length, st = k => A.PROPHECIES.filter(q => q.status === k).length;
fs.writeFileSync(path.join(out, 'PROPHECY-ARCS.md'), `# Every prophecy line on the Timeline

Built by \`tools/audit-timeline-report.mjs\` from the published app and the proposal. ${A.PROPHECIES.length} prophecies, Genesis to Revelation. ${changed} have a correction.

**Rule used for “Year given”:** the year the words were spoken or seen. The writing date of a book is used only where the letter or vision itself gives the prophecy (1 Thessalonians, 2 Corinthians, Revelation 1:9-11). No future event has a calendar date.

**Kind of evidence** — S: ${BASIS.S.toLowerCase()} (${count('S')}). H: ${BASIS.H.toLowerCase()} (${count('H')}). I: ${BASIS.I.toLowerCase()} (${count('I')}). F: ${BASIS.F.toLowerCase()} (${count('F')}).

**Status in the proposal:** ${st('fulfilled')} fulfilled, ${st('partly')} partly fulfilled, ${st('future')} awaiting.

${row('#', 'Prophecy', 'Published line', 'Proposed line', 'Status', 'Evidence', 'Changed')}
${row('---', '---', '---', '---', '---', '---', '---')}
${index.join('\n')}

## Each line in full

${arcs.join('\n')}`);

const SAME = 'No change. The bar agrees with the book.';
const BOOKWHY = { Exodus: 'Exodus 1:6 begins with the death of Joseph and his brothers. Moses was born about 1526 BC, which was the old start.', '1 Kings': 'Ahaziah began in 853 BC (1 Kings 22:51); the book ends inside his two years.', '2 Kings': 'Jehoiachin was lifted up in the 37th year of his captivity (2 Kings 25:27), 561 BC.', Job: 'The book gives no date. A dashed bar with the words “No date given” stands in the days of the patriarchs.', Psalms: 'Psalms 90 is a prayer of Moses, and Psalms 126:1 tells of the return.', Isaiah: 'The bar is his ministry (Isaiah 1:1; 6:1). The death of Sennacherib in 681 BC (Isaiah 37:38) is told in the popup.', Jeremiah: 'The bar is his ministry, to the days in Egypt (Jeremiah 1:2; 44:1).', Amos: 'Amos spoke while Jeroboam II was king (Amos 1:1; 7:10). Jeroboam died in 753 BC, so 750 was too late.', Jonah: 'Jonah spoke in the reign of Jeroboam II, 793–753 BC (2 Kings 14:23-25).', Micah: 'Micah began under Jotham, who reigned alone from 740 BC (Micah 1:1).', Nahum: 'Nahum 3:8 looks back on the fall of No (Thebes), 663 BC.', Habakkuk: 'The published years of Habakkuk and Zephaniah were exchanged by mistake. Habakkuk sees the Chaldeans about to come (Habakkuk 1:6).', Zephaniah: 'The published years of Habakkuk and Zephaniah were exchanged by mistake. Zephaniah spoke in the days of Josiah, 640–609 BC (Zephaniah 1:1), and before Nineveh fell in 612 BC (Zephaniah 2:13).', Joel: 'Same place. The book names no king and no year, so it has a dashed bar and “c.”', Obadiah: 'Same place. The book names no year, so it has a dashed bar and “c.” (Obadiah 1:11).', Revelation: 'The bar was stretched from AD 95 to 2026. It now stands at John’s days on Patmos (Revelation 1:9). Future events stand in the future parts.' };
for (const n of ['Ephesians', 'Philippians', 'Colossians', 'Philemon']) BOOKWHY[n] = 'Written while Paul was a prisoner for two whole years at Rome (Acts 28:30).';
let bookChanged = 0;
const books = A.BOOK_STORY.map((s, i) => { const n = A.BOOK_DATES[i][0], o = B.BOOK_STORY[i], rev = n === 'Revelation', same = o[0] === s[0] && o[1] === s[1] && !rev && !['Job', 'Joel', 'Obadiah'].includes(n); if (!same) { bookChanged++; if (!BOOKWHY[n]) throw Error('no reason for ' + n); }
  return row(i + 1, n, rev ? 'AD 95 – 2026' : span(o), n === 'Job' ? 'No date given (dashed, 2091–1805 BC)' : A.bookSpan(i), B.bookYear(B.BOOK_DATES[i][1]), same ? SAME : BOOKWHY[n], same ? 'Clear labels only' : rev ? 'Rendering' : ['Joel', 'Obadiah', 'Job'].includes(n) ? 'Unclear presentation' : ['Ephesians', 'Philippians', 'Colossians', 'Philemon'].includes(n) ? 'Year too exact' : ['Isaiah', 'Jeremiah'].includes(n) ? 'Ministry and later events mixed' : 'Incorrect data'); });
fs.writeFileSync(path.join(out, 'BOOKS.md'), `# All 66 books

The bar shows **when the events happened**. The writing date is only in the book’s popup. In the published app every bar printed the writing date (✎), which made Matthew look like a book of AD 60 standing in 5 BC. That is one **unclear presentation** fault on all 66 books, and it is corrected on all 66.

${bookChanged} books also needed new years or a new kind of bar. A prophet’s book stands on his ministry, a letter on the time it was sent.

${row('#', 'Book', 'Published years of the bar', 'Proposed years of the bar', 'Writing date (popup only)', 'Reason', 'Kind of problem')}
${row(...Array(7).fill('---'))}
${books.join('\n')}
`);

const cert = { exact: 'established', about: 'approximate', disputed: 'disputed' };
fs.writeFileSync(path.join(out, 'EVENTS.md'), `# All ${A.HISTORY.length} events

Every event was checked for year, order, verses and place on the chart. The dot is drawn at the year itself in both scales. AD 33 events move to AD 30 when that choice is made, and only those (the Cross, Pentecost and the baptism of Jesus).

${row('Event', 'Published', 'Proposed', 'With Cross AD 30', 'Certainty', 'Verses', 'Source', 'Result')}
${row(...Array(8).fill('---'))}
${[...A.HISTORY].sort((x, y) => x.year - y.year).map(e => { const o = B.HISTORY.find(x => x.id === e.id), y = x => span([x.year, x.end_year ?? x.year]), t = A30.evYear(e), m = t !== A.evYear(e); return row(e.title, (o.title !== e.title ? `“${o.title}” ` : '') + y(o), y(e), m ? A30.fy(t) : 'same', cert[e.certainty], e.refs, e.source, o.year === e.year ? 'Correct' : 'Incorrect data: it named the last dated message (Ezekiel 29:17, 571 BC) but showed the Temple vision of the 25th year (Ezekiel 40:1, 573 BC)'); }).join('\n')}
`);

const PWHY = { 'jehoram-judah': 'Correct. Add a note: 2 Kings 1:17 and 8:16 show that he ruled beside his father Jehoshaphat first, from about 853 BC.' };
const prec = { span: 'first and last year', from: 'from this year', at: 'one year', within: 'inside these years', none: 'no date given' };
const P = A.TIMELINE_PEOPLE;
fs.writeFileSync(path.join(out, 'PEOPLE.md'), `# All ${P.length} prophets, servants, kings and rulers

${P.filter(x => x.row === 'people').length} in the row of prophets and servants, ${P.filter(x => x.row !== 'people').length} in the row of kings and rulers. The years were compared with the Bible’s own reign lengths and with the usual reign tables (Thiele for Israel and Judah). **No person’s year has to change.** The proposal does not touch this data.

“Bar shows” tells whether the bar is a life, a ministry or a reign. “Basis” is the app’s own note, which also names co-regencies.

${row('Name', 'Group', 'Bar shows', 'Years', 'Certainty', 'Verses', 'Basis', 'Result')}
${row(...Array(8).fill('---'))}
${P.map(x => row(x.n, x.g, x.m, x.y ? span(x.y.length > 1 ? x.y : [x.y[0], x.y[0]]) + (x.p === 'within' ? ' (somewhere inside)' : '') : 'No date given', cert[x.c] || x.c, (x.r || []).join('; '), x.b, PWHY[x.id] || (x.y ? 'Correct' : 'Correct: unknown is said openly'))).join('\n')}
`);
console.log(JSON.stringify({ arcs: A.PROPHECIES.length, changed, books: bookChanged, events: A.HISTORY.length, people: P.length, prec: [...new Set(P.map(x => x.p))], ids: P.filter(x => /jehoram|joram/i.test(x.n)).map(x => [x.id, x.y, x.b]) }));
