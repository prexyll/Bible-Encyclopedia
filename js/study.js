// Calendar, study pages (terms, words, lessons, people and places), notes, about.
const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const dmy = d => `${d.d} ${MN[d.m - 1]} ${fy(d.y)}`;
const heb = j => { const h = Cal.jdnToHeb(j); return `${h.d} ${Cal.monthName(h.y, h.m)} ${h.y}`; };
let calYear = null;
function viewCalendar(el) {
  const n = new Date(), now = Cal.gregToJdn(n.getFullYear(), n.getMonth() + 1, n.getDate()), up = Cal.upcoming(now), H = Cal.jdnToHeb(now); calYear ??= H.y;
  const fr = f => `<li><b>${f.name}</b><span>${dmy(Cal.jdnToGreg(f.jdn))}, ${WD[Cal.weekday(f.jdn)]}</span><span class="hint">${f.hd} ${f.hm}${f.days > 1 ? `, ${f.days} days` : ''}${f.lev ? '' : ', not in Leviticus 23'}</span><p>${esc(f.meaning)}. ${refLinks(f.refs)}</p></li>`;
  const away = up[0].jdn - now;
  el.innerHTML = `<div class="page"><h1>${t('calendar')}</h1>
    <section class="today"><p>${t('today')}: ${WD[Cal.weekday(now)]}, ${dmy(Cal.jdnToGreg(now))}</p><p class="big">${heb(now)}</p><p class="hint">The Jewish day begins at sunset, so after sunset it is already ${heb(now + 1)}.</p>
    <p><b>${up[0].name}</b> ${away > 0 ? `begins in ${away} day${away === 1 ? '' : 's'}` : 'is now'}. Next is ${up[1].name}, in ${up[1].jdn - now} days.</p></section>
    <h2>Change a date</h2><form id="conv" class="form"><label>Day<input name="d" type="number" min="1" max="31" value="${n.getDate()}" required></label><label>Month<select name="m">${MN.map((m, i) => `<option value="${i + 1}" ${i === n.getMonth() ? 'selected' : ''}>${m}</option>`).join('')}</select></label><label>Year<input name="y" type="number" min="1" max="9999" value="${n.getFullYear()}" required></label><label>Era<select name="e"><option>AD</option><option>BC</option></select></label><label>Written in<select name="c"><option value="">The usual calendar</option><option value="g">Gregorian</option><option value="j">Julian</option></select></label></form><div id="cout" class="result" aria-live="polite"></div>
    <h2>Count years</h2><form id="span" class="form"><label>From<input name="a" type="number" min="1" max="9999" value="444" required></label><label>Era<select name="ae"><option>BC</option><option>AD</option></select></label><label>To<input name="b" type="number" min="1" max="9999" value="33" required></label><label>Era<select name="be"><option>AD</option><option>BC</option></select></label></form><div id="sout" class="result" aria-live="polite"></div>
    <h2>Feasts of Jewish year <span id="hy"></span></h2><p class="hint">Each feast begins at sunset on the evening before the date shown.</p><div class="row"><button class="btn" data-y="-1">‹ ${t('prev')}</button><button class="btn" data-y="1">${t('next')} ›</button></div><ul class="feasts" id="feasts"></ul>
    <p><a class="btn main" href="#/prophecy/feasts">See the feasts drawn as prophecy</a></p>
    <details><summary>How exact is this?</summary><p>Jewish dates use today's fixed rules, set about the 4th century AD. Before that, months began when the new moon was seen, so Bible-time dates here can be off by a day or a month. The usual calendar means Julian up to 4 October 1582 and Gregorian from 15 October 1582. There is no year 0: 1 BC is followed by AD 1.</p></details></div>`;
  const conv = () => {
    const f = new FormData($('#conv')), d = +f.get('d'), m = +f.get('m'), y = f.get('e') === 'BC' ? 1 - f.get('y') : +f.get('y'), o = $('#cout'); let c = f.get('c');
    if (!+f.get('y') || !d) { o.textContent = 'Type a day and a year from 1 up.'; return; }
    const jul = Cal.julToJdn(y, m, d); if (!c) { c = jul < 2299161 ? 'j' : 'g'; if (y === 1582 && m === 10 && d > 4 && d < 15) { o.textContent = 'These days were skipped when the calendar changed in October 1582.'; return; } }
    const j = c === 'j' ? jul : Cal.gregToJdn(y, m, d), back = c === 'j' ? Cal.jdnToJul(j) : Cal.jdnToGreg(j);
    if (back.d !== d) { o.textContent = `${MN[m - 1]} ${fy(y)} does not have ${d} days.`; return; }
    const hb = Cal.jdnToHeb(j);
    o.innerHTML = `<dl><dt>Weekday</dt><dd>${WD[Cal.weekday(j)]}</dd><dt>Gregorian</dt><dd>${dmy(Cal.jdnToGreg(j))}</dd><dt>Julian</dt><dd>${dmy(Cal.jdnToJul(j))}</dd><dt>Jewish</dt><dd>${hb.y > 0 ? heb(j) : 'Before the count begins'}</dd><dt>From the Cross</dt><dd>${fromCross(y)}</dd></dl>`;
  };
  const span = () => { const f = new FormData($('#span')), A = f.get('ae') === 'BC' ? 1 - f.get('a') : +f.get('a'), B = f.get('be') === 'BC' ? 1 - f.get('b') : +f.get('b'), n = Math.abs(B - A); $('#sout').innerHTML = !+f.get('a') || !+f.get('b') ? 'There is no year 0. Use 1 or more.' : `<b>${n} year${n === 1 ? '' : 's'}</b> from ${fy(A)} to ${fy(B)}${(A <= 0) !== (B <= 0) ? ', with one year taken off because there is no year 0' : ''}.`; };
  const feasts = () => { $('#hy').textContent = calYear; $('#feasts').innerHTML = Cal.feastsOf(calYear).sort((a, b) => a.jdn - b.jdn).map(fr).join(''); };
  $('#conv').oninput = conv; $('#span').oninput = span; $('#conv').onsubmit = $('#span').onsubmit = e => e.preventDefault();
  $$('[data-y]', el).forEach(b => b.onclick = () => { calYear = Math.max(3762, calYear + +b.dataset.y); feasts(); });
  conv(); span(); feasts();
}

const NAMES = (() => { const m = new Map(); for (const e of HISTORY) for (const [k, s] of [['person', e.people], ['place', e.place]]) for (const n of s.split(',').map(x => x.trim()).filter(Boolean)) { if (!m.has(n)) m.set(n, { n, k, ev: [] }); m.get(n).ev.push(e); } return [...m.values()].sort((a, b) => a.n.localeCompare(b.n)); })();
const LG = LESSON_TOPICS;
const STUDY = [['term', 'Terms'], ['story', 'History stories'], ['word', 'Hebrew and Greek'], ['lesson', 'Lessons'], ['theo', 'Theology'], ['name', 'People and places']];
// A lesson's points: heading, our explanation, then its KJV verses; a point may carry a small table.
const lessonTable = rows => rows.length ? `<div class="tblw"><table class="ltbl"><thead><tr>${rows[0].map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(r => `<tr>${r.map((c, i) => i ? `<td>${esc(c)}</td>` : `<th>${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>` : '';
const lessonPoints = (l, quotes) => (l[8] || []).map((p, i) => `<section class="lpt"><h2>${i + 1}. ${esc(p[0])}</h2>${p[1] ? `<p>${linkify(p[1])}</p>` : ''}${lessonTable(p[3] || [])}${quotes(p[2].map(parseRef).filter(Boolean))}</section>`).join('');
function viewStudy(el, [tab = 'term', id, at]) {
  if (!STUDY.some(s => s[0] === tab)) tab = 'term';
  const tabs = `<nav class="seg wrap" aria-label="Study">${STUDY.map(([k, n]) => `<a href="#/study/${k}" ${k === tab ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`, page = h => { el.innerHTML = `<div class="page">${tabs}${h}</div>`; fillVerses(el); };
  const crumb = `<p class="crumbs"><a href="#/study/${tab}">← ${STUDY.find(s => s[0] === tab)[1]}</a></p>`, quotes = rs => rs.map(r => `<div class="quote">${refLink(r)}<div data-verse="${refData(r)}" data-max="4"></div></div>`).join('');
  if (tab === 'term') {
    const x = TERMS.find(y => slug(y.t) === id);
    if (x) return page(`${crumb}<h1>${esc(x.t)}</h1><p class="lead">${esc(x.d)}</p>${langNote()}<p>${esc(x.x)}</p>${x.p ? `<div class="one">${pThumb(pById(x.p))}</div>` : ''}<h2>Key verses</h2>${quotes(refList(x.r))}
      ${x.w ? `<h2>Hebrew and Greek</h2>${x.w.map(w => STRONGS.find(s => s[0] === w)).filter(Boolean).map(wCard).join('')}` : ''}<div class="viewbox"><h2>Views</h2><p>The teaching above is the Fundamental Baptist view.</p>${x.v ? `<p>${esc(x.v)}</p>` : ''}</div>${x.l ? `<h2>${t("lessons")}</h2>${x.l.map(n => LESSONS.find(l => l[0] === n)).filter(Boolean).map(lChip).join("")}` : ""}`);
    return page(`<h1>Terms</h1>${langNote()}<div class="cards">${TERMS.map(x => `<a class="card" href="#/study/term/${slug(x.t)}"><b>${esc(x.t)}</b><span>${esc(x.d)}</span></a>`).join('')}</div>`);
  }
  if (tab === 'theo') { const r = theoById(id); if (r) return page(theoLesson(r, quotes)); page(theoIndex()); theoFilter(el); return; }
  if (tab === 'word') {
    const s = STRONGS.find(y => y[0] === id);
    if (s) { const used = TERMS.filter(x => x.w?.includes(s[0])); return page(`${crumb}<h1>${esc(s[1])}</h1>${wCard(s)}${used.length ? `<h2>Terms</h2>${used.map(x => `<a class="chip" href="#/study/term/${slug(x.t)}">${esc(x.t)}</a>`).join('')}` : ''}`); }
    return page(`<h1>Hebrew and Greek words</h1><p class="hint">${STRONGS.length} key words from Strong's dictionaries. The meanings keep Strong's own short wording.</p>${STRONGS.map(wCard).join('')}`);
  }
  if (tab === 'lesson') {
    const l = LESSONS.find(y => y[0] === +id);
    if (l) { const ps = PROPHECIES.filter(p => p.lessons?.includes(l[0])), i = LESSONS.indexOf(l); return page(`${crumb}<h1>${l[0]}. ${esc(l[1])}</h1><p class="meta">${esc(LG[l[2]] || l[2])}</p><p class="lead">${linkify(l[7] || '')}</p>
      ${lessonPoints(l, quotes)}${l[5].length ? `<h2>Main Bible books</h2>${l[5].map(b => { const n = bookId(b); return n ? `<a class="chip" href="#/bible/${n}/1">${esc(bookName(n))}</a>` : ''; }).join('')}` : ''}${ps.length ? `<h2>Related prophecy</h2><p class="hint">Study more: the prophecy page that goes with this lesson.</p><div class="gallery">${ps.map(pThumb).join('')}</div>` : ''}
      <div class="row between">${LESSONS[i - 1] ? `<a class="btn" href="#/study/lesson/${LESSONS[i - 1][0]}">← ${t('prev')}</a>` : '<span></span>'}${LESSONS[i + 1] ? `<a class="btn" href="#/study/lesson/${LESSONS[i + 1][0]}">${t('next')} →</a>` : ''}</div>`); }
    const gs = [...new Set(LESSONS.map(x => x[2]))];
    page(`<h1>${t('lessons')}</h1><p class="hint">${LESSONS.length} short Bible lessons written for this app, each with its key verses from the King James Bible.</p><input id="lf" type="search" placeholder="Filter lessons" aria-label="Filter lessons"><div id="ll">${gs.map(g => `<section><h2>${esc(LG[g] || g[0].toUpperCase() + g.slice(1))}</h2><ul class="plain">${LESSONS.filter(x => x[2] === g).map(x => `<li data-t="${esc(x[1].toLowerCase())}"><a class="rowb" href="#/study/lesson/${x[0]}"><b>${x[0]}. ${esc(x[1])}</b><span>${x[3]} verses</span></a></li>`).join('')}</ul></section>`).join('')}</div>`);
    $('#lf').oninput = e => { const w = e.target.value.toLowerCase(); $$('#ll li').forEach(li => li.hidden = !li.dataset.t.includes(w)); $$('#ll section').forEach(s => s.hidden = !$('li:not([hidden])', s)); }; return;
  }
  if (tab === 'story') {
    const s = STORIES.find(y => y.id === id), pic = y => Art.svg(y.draw());
    if (!s) return page(`<h1>${ceb('History stories')}</h1>${langNote()}<div class="gallery">${STORIES.map(y => `<a class="pcard" href="#/study/story/${y.id}"><span class="pic">${pic(y)}</span><b>${esc(y.t)}</b><span class="hint">${y.ev.length} steps</span></a>`).join('')}</div>`);
    page(`${crumb}<h1>${esc(s.t)}</h1><div class="draw">${pic(s)}</div><p class="lead">${esc(s.d)}</p>${langNote()}${(s.qa || []).map(([q, a]) => `<div class="viewbox"><h2>${esc(q)}</h2><p>${linkify(a)}</p></div>`).join('')}<ol class="story">${s.ev.map(k => HISTORY.find(e => e.id === k)).map(e => `<li id="s-${e.id}" style="--c:${LCOL[e.layer]}"><time>${certain[e.certainty] === certain.exact ? '' : 'about '}${fy(astro(e.year))}</time><h2>${esc(e.title)}</h2><p>${esc(e.text)}</p>${e.refs ? `<p>${refLinks(e.refs)}</p>` : ''}<p class="hint">Source: ${esc(e.source)}</p><a href="#/time" data-ev="${e.id}">Show on the timeline</a></li>`).join('')}</ol>
      ${['baptist', 'hunted', 'smyth'].includes(s.id) ? `<p><a class="btn main" href="#/trail">${ceb('The Baptist trail chart')}</a></p>` : ''}<div class="viewbox"><h2>Good to know</h2><p>${linkify(s.note)}</p></div>${s.l ? `<h2>${t('lessons')}</h2>${s.l.map(n => LESSONS.find(l => l[0] === n)).filter(Boolean).map(lChip).join('')}` : ''}<div class="row">${STORIES.filter(y => y !== s).map(y => `<a class="btn" href="#/study/story/${y.id}">${esc(y.t)}</a>`).join('')}</div>`);
    $$('[data-ev]', el).forEach(a => a.onclick = () => { TL.goto = 'ev:' + a.dataset.ev; });
    if (at) { const li = $(`#s-${CSS.escape(at)}`, el); li?.classList.add('at'); li?.scrollIntoView({ block: 'center' }); }
    return;
  }
  const x = NAMES.find(y => y.n === id), goEv = () => $$('[data-ev]', el).forEach(a => a.onclick = () => { TL.goto = 'ev:' + a.dataset.ev; });
  if (x) { const ps = [...new Set(x.ev.map(e => e.prophecy).filter(Boolean))].map(pById).filter(Boolean); page(`${crumb}<h1>${esc(x.n)}</h1><h2>On the timeline</h2><ul class="plain">${x.ev.sort((a, b) => a.year - b.year).map(e => `<li><a class="rowb" href="#/time" data-ev="${e.id}"><b>${esc(e.title)}</b><span>${fy(astro(e.year))}</span></a><p>${esc(e.text)} ${refLinks(e.refs)}</p></li>`).join('')}</ul>${ps.length ? `<h2>${t('prophecy')}</h2><div class="gallery">${ps.map(pThumb).join('')}</div>` : ''}<p><a class="btn" href="#/search/${encodeURIComponent(x.n)}">Search the Bible for ${esc(x.n)}</a></p>`); return goEv(); }
  page(`<h1>People and places</h1>${[['person', 'People'], ['place', 'Places']].map(([k, h]) => `<h2>${h}</h2>${NAMES.filter(y => y.k === k).map(y => `<a class="chip" href="#/study/name/${encodeURIComponent(y.n)}">${esc(y.n)}</a>`).join('')}`).join('')}`);
}
const wCard = s => `<div class="word"><b lang="${s[0][0] === 'H' ? 'he' : 'el'}">${esc(s[1])}</b><span>${esc(s[2])}</span><a href="#/words/${s[0]}">${s[0]}</a><p>${esc(s[4])}</p></div>`;

function viewNotes(el) {
  const all = Object.entries(notes()).map(([k, n]) => { const [b, c, v] = k.split('.').map(Number); return { k, n, r: { b, c, v, c2: c, v2: v } }; }).filter(x => BIBLE_BOOKS[x.r.b - 1]).sort((a, b) => pad([a.r.b, a.r.c, a.r.v]) - pad([b.r.b, b.r.c, b.r.v]));
  el.innerHTML = `<div class="page"><h1>${t('notes')}</h1><p class="hint">Notes are saved only in this browser. Save a copy before you clear browser data or change phones.</p><div class="row">${all.length ? '<button class="btn" id="exp">Save a copy</button>' : ''}<label class="btn">Bring back a copy<input type="file" id="imp" accept=".json,application/json" class="sr"></label></div>
    ${all.length ? all.map(x => `<div class="quote">${refLink(x.r)} ${x.n.b ? '★' : ''}<div data-verse="${refData(x.r)}"></div>${x.n.n ? `<p class="mynote">${esc(x.n.n)}</p>` : ''}<button class="btn" data-del="${x.k}" aria-label="Remove ${esc(refName(x.r))}">Remove</button></div>`).join('') : `<p>No notes yet. Tap any verse in the Bible, then press Bookmark or write a note.</p><a class="btn main" href="#/bible">${t('openBible')}</a>`}</div>`;
  fillVerses(el);
  $('#exp')?.addEventListener('click', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(notes(), null, 1)], { type: 'application/json' })); a.download = 'bible-encyclopedia-notes.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); });
  $('#imp').onchange = async e => {
    try { const d = JSON.parse(await e.target.files[0].text()), ok = {}; for (const [k, n] of Object.entries(d)) { const m = k.match(/^(\d+)\.(\d+)\.(\d+)$/); if (m && BIBLE_BOOKS[m[1] - 1]?.counts[m[2] - 1] >= +m[3] && n && typeof n === 'object') ok[k] = { b: n.b ? 1 : 0, n: String(n.n || ''), at: +n.at || 0 }; }
      const have = notes(); for (const k in ok) if (!have[k] || have[k].at < ok[k].at) have[k] = ok[k]; store.set('be-notes', have); toast(`${Object.keys(ok).length} notes read`); viewNotes(el); } catch { toast('That file is not a notes copy.'); }
  };
  $$('[data-del]', el).forEach(b => b.onclick = () => { const k = b.dataset.del, old = notes()[k]; if (old.n && !confirm('Remove this note?')) return; setNote(k, { b: 0, n: '' }); viewNotes(el); });
  const re = () => viewNotes(el); document.addEventListener('noteschanged', re, { once: true });
  return () => document.removeEventListener('noteschanged', re);
}
function viewMore(el) { el.innerHTML = `<div class="page"><h1>${t('more')}</h1><div class="cards">${[['story', ceb('From Genesis to Revelation in 16 parts')], ['lines', 'From Antioch to the King James Bible, and from Alexandria to modern versions'], ['survey', 'Writer, date, outline and key verses of all 66 books'], ['words', 'Strong\'s Hebrew and Greek, and Webster 1828'], ['map', 'Every event from Genesis to Revelation, with the place name today'], ['dispensations', 'Innocence to the Kingdom, with drawings'], ['calendar', 'Today’s Jewish date, feasts, date changer'], ['study', 'Terms, history stories, Hebrew and Greek, lessons, people'], ['end', 'All last-day events on one chart'], ['notes', 'Your bookmarks and notes'], ['about', 'Teaching view, sources, limits']].map(([k, d]) => `<a class="card" href="#/${k}"><b>${k === 'end' ? t('endtimes') : k === 'story' ? ceb('The Bible story in order') : k === 'dispensations' ? ceb('The 7 dispensations') : k === 'map' ? ceb('Bible map') : k === 'words' ? ceb('Word dictionaries') : k === 'survey' ? ceb('Bible survey') : k === 'lines' ? ceb('Two lines of Bible text') : t(k)}</b><span>${d}</span></a>`).join('')}</div><p class="by">Designed by <b>Prexyll Palma</b></p></div>`; }
function viewAbout(el) {
  el.innerHTML = `<div class="page"><h1>${t('about')}</h1><p class="lead">See how the Bible connects: verse to verse, prophecy to history, word to meaning.</p><p class="by">Designed by <b>Prexyll Palma</b></p>
  <h2>Teaching view</h2><p>Doctrine and prophecy follow the Fundamental Baptist, dispensational view. Where other Christians differ, the page says so. No date is set for any future event.</p>
  <h2>Dates</h2><p>Every event is marked as a known year, about this year, or disputed. Jesus was born about 4 BC (6 to 4 BC). The app places the Cross in AD 33. AD 30 is the other main date, and you can switch on the timeline. There is no year 0.</p>
  <h2>Sources</h2><ul><li>Lessons: written for this app, short explanations in the Fundamental Baptist view, with key verses from the King James Bible.</li><li>Baptist trail chart: drawn for this app from its own events. Groups and their order follow J. M. Carroll, The Trail of Blood (1931), and John T. Christian, A History of the Baptists, vol. 1 (1922, public domain), read online at The Reformed Reader. Labelled as the Baptist succession view.</li><li>Bible survey: “Bible Survey, Lecture Notes” by Matthew B. Gage, Baptist Basics University, BaptistBasics.org, CC BY-NC-SA 3.0, used with permission.</li><li>KJV with Strong's numbers: MySword module 2.9.4 by Costas Stergiou and Jon Graef. Public domain, but with Crown rights in the United Kingdom.</li><li>Strong's Hebrew and Greek Dictionaries, with Brown-Driver-Briggs and Thayer definitions: enhanced edition, Copyright 2011, Timothy S. Morton (www.BibleAnalyzer.com), All Rights Reserved. It may be used when it is given free of charge in an open format with its notice. The full notice is in <a href="data/strongs/NOTICE.txt">NOTICE.txt</a>. The original Strong's dictionaries are public domain. Joseph Thayer was a Unitarian, so test his notes about Christ by Scripture.</li><li>Noah Webster, An American Dictionary of the English Language, 1828. Public domain. MySword module by Costas Stergiou.</li><li>King James Version, 1769 text. Ang Dating Biblia, 1905. Ang Biblia, Bugna, 1917. All are public domain, but the KJV has Crown rights in the United Kingdom.</li><li>Cross references: MySword default set, ${bookLinks().length.toLocaleString()} links. Treasury of Scripture Knowledge, about 376,000 links, by John Canne and R. A. Torrey, public domain. It comes from the MySword module made by Costas Stergiou.</li><li>Hebrew and Greek: Strong's dictionaries from OpenScriptures, CC BY-SA.</li><li>Daniel: page references to Clarence Larkin, The Book of Daniel (1929). His charts are not copied.</li><li>History: the source is named on each event.</li><li>All drawings were made for this app.</li></ul>
  <h2>Limits</h2><ul><li>Explanations are in English. Menus, prophecy titles and Bible text also come in Tagalog and Cebuano.</li><li>Hebrew and Greek holds ${STRONGS.length} key words, not the full dictionary.</li></ul></div>`;
}
