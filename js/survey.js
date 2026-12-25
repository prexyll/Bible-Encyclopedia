// Bible survey: one page for each of the 66 books, from the lecture notes of Matthew B. Gage (data/survey.js).
// Every book has a Writer entry (SQLite schema v35). The notes' own "Author" line stays; it is shown when it says something more.
// God alone is the divine Author of Scripture, so readers see "Writer" for the human one.
const SURVEY_LABEL = { Author: 'Writer', 'Date Written': 'Date', 'Time Frame': 'Time covered', 'Time Covered': 'Time covered', Authors: 'Writers', 'Key Verses': 'Key verses', 'Key Verse': 'Key verses', 'Pictures Christ as': 'Shows Christ as', 'Nature of theme': 'Kind of theme', 'Paul’s Connection': 'Paul and this church or person', 'Place Written': 'Place written', 'Other titles': 'Other names' };
// "Chapters 1-11", "2:8-3:24", "vs. 1-14" and "Psalm 42" become links into this book
function surveyRefs(s, id) {
  const bk = BIBLE_BOOKS[id - 1].KJV, ch = (n, t) => `<a class="ref" href="#/bible/${id}/${n}">${t}</a>`;
  if (/^(Chapters?|Psalms?) /.test(s)) return s.split(' and ').map((x, i) => { const m = /^(?:(Chapters?|Psalms?) )?(\d+)/.exec(x); return (i ? ' and ' : '') + ch(m[2], esc(x)); }).join('');
  if (/^vs\. /.test(s)) { const r = parseRef(`${bk} 1:${s.slice(4)}`); return r ? refLink(r, esc(s.replace('vs.', 'Verses').replace(/^Verses (\d+)$/, 'Verse $1'))) : esc(s); }
  return esc(s).replace(/\d+:\d+(?:-(?:\d+:)?\d+)?/g, x => { const r = parseRef(`${bk} ${x}`); return r ? refLink(r, x) : x; });
}
function viewSurvey(el, [n]) {
  const id = Math.min(66, +n || 0), credit = `<p class="hint">These notes come from “Bible Survey, Lecture Notes” by Matthew B. Gage, Baptist Basics University, BaptistBasics.org. Licence: CC BY-NC-SA 3.0 (creativecommons.org/licenses/by-nc-sa/3.0/). We put them in a list for each book, made the verses into links and added a Writer line to each book. The dates are the ones in these notes, so some differ from the dates on our timeline.</p>`;
  if (!id) { el.innerHTML = `<div class="page"><h1>${ceb('Bible survey')}</h1><p class="lead">${ceb('Who wrote each book, when, why, and what is in it.')}</p><p>God is the divine Author of all Scripture. He used human writers who were moved by the Holy Ghost.</p><p class="hint">References: ${refLinks('2 Timothy 3:16; 2 Peter 1:21')}</p>${langNote()}${bookGrid('a', i => `href="#/survey/${i}"`, 0)}${credit}</div>`; return; }
  const b = SURVEY[id - 1], pr = prophecyRefs.filter(x => x.refs.some(q => q.r.b === id)).map(x => x.p), nav = (i, t) => i > 0 && i < 67 ? `<a class="btn" href="#/survey/${i}">${t(esc(bookName(i)))}</a>` : '<span></span>';
  const val = (k, v) => /^Key Verse/.test(k) ? surveyRefs(v, id) : linkify(v.replace(/^~/, 'about ').replace('New Testament authors', 'New Testament writers'));
  const w = b.writer, row = ([k, v]) => !/^Authors?$/.test(k) ? [ceb(SURVEY_LABEL[k] || k), val(k, v)] : v === w.name ? null : [ceb(k === 'Author' ? 'Writer in the lecture notes' : 'Writers in the lecture notes'), val(k, v)];
  const rows = [[ceb('Writer'), `${esc(w.name)}<p class="hint">${esc(w.basis)} ${refLinks(w.refs)}</p>`], ...b.rows.map(row).filter(Boolean)];
  el.innerHTML = `<div class="page survey"><p><a href="#/survey">← ${ceb('All 66 books')}</a></p><h1>${esc(bookName(id))}</h1><p class="meta">${ceb('Bible survey')}. ${BIBLE_BOOKS[id - 1].counts.length} chapters, ${BIBLE_BOOKS[id - 1].counts.reduce((a, c) => a + c, 0).toLocaleString('en')} verses.</p>${langNote()}
    <dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    ${b.out.length ? `<h2>${ceb('Outline')}</h2><ol class="sout">${b.out.map(([d, t, r]) => `<li class="d${d}"><b>${esc(t)}</b>${r ? `<span>${surveyRefs(r, id)}</span>` : ''}</li>`).join('')}</ol>` : ''}
    ${b.keys ? `<h2>${ceb(b.h === 'Events to Remember' ? 'Events to remember' : b.h === 'Some Types of Psalms' ? 'Kinds of psalms' : 'Key passages')}</h2><ul class="sout">${b.keys.map(([t, r]) => `<li><b>${esc(t[0].toUpperCase() + t.slice(1))}</b><span>${surveyRefs(r, id)}</span></li>`).join('')}</ul>` : ''}
    ${pr.length ? `<h2>${t('prophecy')}</h2>${pr.map(pChip).join('')}` : ''}
    <p><a class="btn main" href="#/bible/${id}/1">${t('openBible')}</a></p><div class="row between">${nav(id - 1, x => `← ${x}`)}${nav(id + 1, x => `${x} →`)}</div>${credit}</div>`;
}
