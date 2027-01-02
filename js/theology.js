// Theology and Bible Doctrines: the curriculum lessons from data/theology.js (built from db/theology.txt).
const LEVELS = { F: ['Foundational', 'for new believers'], I: ['Intermediate', 'for growing Christians'], A: ['Advanced', 'for teachers and preachers'] };
const theoById = n => THEOLOGY.find(r => r.n === +n);
const theoRefs = THEOLOGY.map(r => ({ r, refs: [...r.main, ...r.ot, ...r.nt, ...r.p.flatMap(p => p[3]), ...r.x.flatMap(x => x[2])].map(parseRef).filter(Boolean) }));
const theoAt = (b, c, v) => theoRefs.filter(x => x.refs.some(r => covers(r, b, c, v))).map(x => x.r);
const theoChip = r => `<a class="chip" href="#/study/theo/${r.n}">${r.n}. ${esc(r.t)}</a>`;
const theoCat = r => THEO_CATS[r.c][0];
const refChips = list => list.map(parseRef).filter(Boolean).map(r => refLink(r)).join(' · ');

function theoIndex() {
  const done = THEOLOGY.length, all = THEO_CATS.reduce((a, c) => a + c[2] - c[1] + 1, 0);
  return `<h1>Theology and Bible Doctrines</h1><p class="hint">${done} of ${all} lessons, from the Bible alone, as Biblical Truth — Rightly Divided, with ${scriptureTitle('King James verses','Bible verses')}. Each lesson has foundational, intermediate and advanced parts.</p>
    <input id="tf" type="search" placeholder="Filter by title, doctrine or verse (e.g. John 3)" aria-label="Filter theology lessons">
    <div id="tl">${THEO_CATS.map(([name, a, b, d], i) => { const rs = THEOLOGY.filter(r => r.c === i); return `<section data-cat="${i}"><h2>${esc(name)} <span class="meta">${d} of ${b - a + 1}</span></h2>${rs.length ? `<div class="rows">${rs.map(r => `<a class="rowb" data-k="${esc((r.t + ' ' + name + ' ' + unmark(r.def) + ' ' + [...r.main, ...r.ot, ...r.nt].join(' ')).toLowerCase())}" href="#/study/theo/${r.n}"><b>${r.n}. ${esc(r.t)}</b><span>${r.w.length ? r.w.length + ' Hebrew/Greek ' + (r.w.length > 1 ? 'words' : 'word') : ''}</span></a>`).join('')}</div>` : '<p class="hint">Coming in a later batch.</p>'}</section>`; }).join('')}</div>`;
}

function theoFilter(el) {
  const f = el.querySelector('#tf'); if (!f) return;
  f.oninput = () => { const q = f.value.toLowerCase().trim(); el.querySelectorAll('#tl section').forEach(s => { let any = 0; s.querySelectorAll('.rowb').forEach(a => { const on = !q || a.dataset.k.includes(q); a.hidden = !on; any += on; }); s.hidden = q && !any; }); };
  keepChoices('theology', [f]); if (f.value) f.oninput();
}

function theoLesson(r, quotes = LessonView.passages) {
  const i = THEOLOGY.indexOf(r), prev = THEOLOGY[i - 1], next = THEOLOGY[i + 1];
  r = ownWords('theology', r.n, r);
  const word = w => `<div class="wcard"><p><b class="orig">${esc(w[3])}</b> <i>${esc(w[4])}</i> <a href="#/words/${w[0]}">${w[0]}</a> <span class="meta">${esc(w[5] || '')}</span></p><p>${linkify(w[2])}</p><p class="hint">Strong's: ${esc(w[6])}</p><p class="hint">Used in ${linkify(w[1])}</p></div>`;
  const level = k => { const ps = r.p.filter(p => p[0] === k); return ps.length ? `<section class="lvl lvl${k}"><h2>${LEVELS[k][0]} <span class="meta">${LEVELS[k][1]}</span></h2>${ps.map(p => LessonView.point({title:p[1],text:p[2],refs:p[3],variant:'theology'}, quotes)).join('')}</section>` : ''; };
  const see = r.see.map(n => theoById(n)).filter(Boolean), soon = r.see.filter(n => !theoById(n)).length;
  const les = r.les.map(n => LESSONS.find(l => l[0] === n)).filter(Boolean);
  return `${LessonView.crumb('#/study/theo', 'Theology')}${LessonView.heading(r.n, r.t, theoCat(r))}${wordsNote('theology', r.n)}
    <h2>Definition</h2>${richParas(r.def, 'lead')}
    <h2>Main Scripture</h2>${quotes(r.main.map(parseRef).filter(Boolean))}
    ${r.w.length ? `<h2>Hebrew and Greek words</h2>${r.w.map(word).join('')}` : ''}
    ${level('F')}${level('I')}${level('A')}
    <h2>Old Testament references</h2><div>${refChips(r.ot)}</div><h2>New Testament references</h2><div>${refChips(r.nt)}</div>
    <h2>Bible examples and history</h2>${richParas(r.ex)}
    <h2>Common misunderstandings</h2>${r.x.map(x => `<div class="mis"><p><b>Wrong:</b> ${linkify(x[0])}</p><p><b>The Bible:</b> ${linkify(x[1])}</p>${quotes(x[2].map(parseRef).filter(Boolean))}</div>`).join('')}
    ${typeof FOTVisuals !== 'undefined' ? FOTVisuals.section('theology', r.n) : ''}<h2>Practical application</h2>${richParas(r.app)}<h2>Conclusion</h2>${richParas(r.end, 'lead')}
    <h2>Related</h2>${see.map(theoChip).join('')}${soon ? `<span class="hint"> ${soon} more coming</span>` : ''}${les.length ? `<div>${les.map(lChip).join('')}</div>` : ''}
    ${LessonView.navigation(prev && {href:'#/study/theo/'+prev.n,label:'← '+prev.n}, next && {href:'#/study/theo/'+next.n,label:next.n+' →'})}`;
}
