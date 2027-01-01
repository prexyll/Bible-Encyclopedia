// The popup of each Bible book on the Timeline, and the events in Isaiah and Jeremiah, from data/timeline-books.js
// (SQLite master, schema v56). Loaded after the first page (SPEED.md). When a book was written is told only here.
const TimelineBooks = (() => {
  const WORDS = {
    en: { story: 'The years this book tells about', ministry: 'The years of the prophet’s ministry', life: 'The years of Daniel’s life in Babylon', letter: 'When the letter was sent', words: 'The years of its writers', patmos: 'John on Patmos', none: 'No date given' },
    tl: {
      story: 'Ang mga taong isinasalaysay ng aklat', ministry: 'Ang mga taon ng ministeryo ng propeta', life: 'Ang mga taon ng buhay ni Daniel sa Babilonia', letter: 'Kailan ipinadala ang sulat', words: 'Ang mga taon ng mga sumulat', patmos: 'Si Juan sa Patmos', none: 'Walang ibinigay na petsa',
      'Established date': 'Tiyak na petsa', 'Approximate date': 'Tinatayang petsa', 'Disputed date': 'Pinagtatalunang petsa', about: 'mga', draft: 'Burador na salin — sinusuri pa.',
      'How the years are known': 'Paano nalaman ang mga taon', 'When it was written': 'Kailan ito isinulat', 'Written about': 'Isinulat noong mga', 'This is not its place on the Timeline. Scholars differ on many book dates.': 'Hindi ito ang lugar nito sa Timeline. Magkakaiba ang mga iskolar sa petsa ng maraming aklat.',
      'Events in this book': 'Mga pangyayari sa aklat na ito', 'What the prophet foretold, and history shows': 'Ang inihula ng propeta, at ipinakita ng kasaysayan', 'Events with no year': 'Mga pangyayaring walang taon', 'Told in': 'Isinalaysay sa', 'Foretold in': 'Inihula sa',
      'Written near the same time': 'Isinulat nang halos kasabay', 'Source': 'Pinagkunan', 'Scripture': 'Mga talata', 'Bible survey': 'Pagsusuri ng Biblia', 'No date given': 'Walang ibinigay na petsa',
    },
    ceb: {
      story: 'Ang mga tuig nga gisaysay sa basahon', ministry: 'Ang mga tuig sa ministeryo sa propeta', life: 'Ang mga tuig sa kinabuhi ni Daniel sa Babilonia', letter: 'Kanus-a gipadala ang sulat', words: 'Ang mga tuig sa mga misulat', patmos: 'Si Juan sa Patmos', none: 'Walay petsa nga gihatag',
      'Established date': 'Tino nga petsa', 'Approximate date': 'Banabana nga petsa', 'Disputed date': 'Gilalisan nga petsa', about: 'mga', draft: 'Draft nga hubad — susihon pa.',
      'How the years are known': 'Giunsa pagkahibalo ang mga tuig', 'When it was written': 'Kanus-a kini gisulat', 'Written about': 'Gisulat sa mga', 'This is not its place on the Timeline. Scholars differ on many book dates.': 'Dili kini ang dapit niini sa Timeline. Nagkalahi ang mga iskolar sa petsa sa daghang basahon.',
      'Events in this book': 'Mga panghitabo niining basahon', 'What the prophet foretold, and history shows': 'Ang gitagna sa propeta, ug gipakita sa kasaysayan', 'Events with no year': 'Mga panghitabo nga walay tuig', 'Told in': 'Gisaysay sa', 'Foretold in': 'Gitagna sa',
      'Written near the same time': 'Gisulat sa halos samang panahon', 'Source': 'Gikuhaan', 'Scripture': 'Mga bersikulo', 'Bible survey': 'Pagsusi sa Biblia', 'No date given': 'Walay petsa nga gihatag',
    },
  };
  const w = s => WORDS[LANG]?.[s] || WORDS.en[s] || ceb(s), SURE = { exact: 'Established date', about: 'Approximate date', disputed: 'Disputed date' };
  const own = () => globalThis.FOT_TRANSLATED?.['timeline-books.' + LANG], byId = new Map(TIMELINE_BOOK_EVENTS.map(x => [x.id, x]));
  const said = x => own()?.events[x.id] || [x.t, x.x], note = found => found ? own().status === 'draft' ? `<p class="hint draft">${w('draft')}</p>` : '' : langNote();
  const when = x => x.y == null ? w('No date given') : `${x.c === 'exact' ? '' : w('about') + ' '}${fy(astro(x.y))}`;
  const row = x => `<li><button class="rowb" data-act="be:${x.id}"><b>${esc(said(x)[0])}</b><span>${esc(when(x))}${x.c === 'disputed' && x.y != null ? ` · ${w(SURE.disputed)}` : ''} · ${esc(shortRef(x.r[0]))}</span></button></li>`;
  const list = (title, all) => all.length ? `<h3>${w(title)}</h3><ul class="plain">${all.map(row).join('')}</ul>` : '';
  const refs = s => LessonView.local(linkify(s));

  function panel(i) {
    const [name, y, about] = BOOK_DATES[i], id = i + 1, [, , what, sure, basis] = TIMELINE_BOOKS[i], x = own()?.books[i], les = BOOKLESSONS[name] || BOOKLESSONS[name.replace('Psalms', 'Psalm')] || [];
    const mine = TIMELINE_BOOK_EVENTS.filter(e => e.bk === i), dated = mine.filter(e => e.y != null).sort((a, b) => a.y - b.y);
    const same = BOOK_DATES.map((b, j) => ({ b, j })).filter(o => o.j !== i && Math.abs(o.b[1] - y) <= 5), pr = prophecyRefs().filter(p => p.refs.some(q => q.r.b === id)).map(p => p.p);
    openPanel(`<h2>${esc(bookName(id))}</h2><p class="meta">${w(what)}${what === 'none' ? '' : `: ${esc(bookSpan(i))} · ${w(SURE[sure])}`}</p>${note(x)}<p>${esc(x ? x[0] : about)}.</p>
      <h3>${w('How the years are known')}</h3><p>${x ? refs(x[1]) : linkify(basis)}</p>
      <div class="row"><a class="btn main" href="#/bible/${id}/1">${t('openBible')}</a><a class="btn" href="#/survey/${id}">${w('Bible survey')}</a>${i ? `<button class="btn" data-act="book:${i - 1}">← ${esc(bookName(i))}</button>` : ''}${i < 65 ? `<button class="btn" data-act="book:${i + 1}">${esc(bookName(i + 2))} →</button>` : ''}</div>
      ${list('Events in this book', dated.filter(e => !e.f))}${list('What the prophet foretold, and history shows', dated.filter(e => e.f))}${list('Events with no year', mine.filter(e => e.y == null))}
      <h3>${w('When it was written')}</h3><p>${w('Written about')} ${bookYear(y)}. ${w('This is not its place on the Timeline. Scholars differ on many book dates.')}</p>
      ${pr.length ? `<h3>${t('prophecy')}</h3>${pr.map(pChip).join('')}` : ''}${same.length ? `<h3>${w('Written near the same time')}</h3>${same.map(o => `<button class="chip" data-act="book:${o.j}">${esc(bookName(o.j + 1))}</button>`).join('')}` : ''}
      ${les.length ? `<h3>${t('lessons')}</h3>${les.map(([n, title, c]) => `<a class="chip" href="#/study/lesson/${n}">${n}. ${esc(title)} (${c} verses)</a>`).join('')}` : ''}`);
  }
  function event(id) {
    const x = byId.get(id), [title, text] = said(x), h = x.e && HISTORY.find(h => h.id === x.e);
    openPanel(`<h2>${esc(title)}</h2><p class="meta">${esc(when(x))}${x.y == null ? '' : ` · ${w(SURE[x.c])}`} · ${w(x.f ? 'Foretold in' : 'Told in')} ${esc(bookName(x.bk + 1))}</p>${note(own()?.events[id])}<p>${refs(text)}</p>
      <h3>${w('Scripture')}</h3>${refList(x.r.join('; ')).map(r => `${refLink(r)}<div data-verse="${refData(r)}" data-max="3"></div>`).join('')}
      <button class="chip" data-act="book:${x.bk}">${esc(bookName(x.bk + 1))}</button>${h ? `<button class="chip" data-act="ev:${h.id}">${esc(tlw(h.title))}</button>` : ''}<h3>${w('Source')}</h3><p class="hint">${esc(x.s)}</p>`);
  }
  // The popups that open from the chart after the first page: a book, an event of a book, the list of all 66, and the steps
  // of the Tribulation, of the end of the 1,000 years and of Eternity.
  function open(kind, id) {
    if (kind === 'book') return panel(+id); if (kind === 'be') return event(id);
    if (kind === 'books') {
      const byDate = id === 'date', list = BOOK_STORY.map((b, i) => ({ b, i })).sort((m, n) => m.b[0] - n.b[0] || m.b[1] - n.b[1] || m.i - n.i);
      openPanel(`<h2>${ceb('All 66 books')}</h2><div class="seg"><button data-act="books:all" aria-pressed="${!byDate}">${ceb('Bible order')}</button><button data-act="books:date" aria-pressed="${byDate}">${ceb('Date order')}</button></div><p class="hint">${tlw('Tap a book to find it on the timeline.')}${byDate ? ' ' + tlw('The years are the time each book tells about. Its popup says when it was written.') : ''}</p>${byDate ? `<ol class="bydate">${list.map(({ i }) => `<li><button class="rowb" data-act="book:${i}"><b>${esc(bookName(i + 1))}</b><span>${bookSpan(i)}</span></button></li>`).join('')}</ol>` : bookGrid('button', b => `data-act="book:${b - 1}"`)}`);
    }
    else if (kind === 'et') { const [title, refs, pid] = ETERNAL[+id], q = pById(pid); openPanel(`<h2>${+id + 1}. ${esc(tlw(title))}</h2><p class="meta">${tlw('Eternity')} · ${tlw('After the 1,000 years')} · ${tlw('For ever')}</p>${refList(refs).map(r => `${refLink(r)}<div data-verse="${refData(r)}" data-max="4"></div>`).join('')}${q ? `<h3>${ceb('Prophecy')}</h3><button class="rowb stack" data-act="pr:${q.id}"><b>${esc(pTitle(q))}</b><span>${esc(q.sum)}</span></button>` : ''}<div class="row between">${+id ? `<button class="btn" data-act="et:${+id - 1}">← ${+id}</button>` : '<span></span>'}${+id < ETERNAL.length - 1 ? `<button class="btn" data-act="et:${+id + 1}">${+id + 2} →</button>` : ''}</div>`); }
    else if (kind === 'ke') { const [title, refs, pid, short] = KINGDOM_END[+id], q = pById(pid); openPanel(`<h2>${esc(tlw(short || title))}</h2><p class="meta">${tlw('After the 1,000 years')} · ${tlw('Before the Great White Throne')}</p>${refList(refs).map(r => `${refLink(r)}<div data-verse="${refData(r)}" data-max="4"></div>`).join('')}${langNote()}${GOG_NOTES.map(([h, x, r]) => `<h3>${h}</h3><p>${x}</p><p>${refLinks(r)}</p>`).join('')}${q ? `<h3>${ceb('Prophecy')}</h3><button class="rowb stack" data-act="pr:${q.id}"><b>${esc(pTitle(q))}</b><span>${esc(q.sum)}</span></button>` : ''}<div class="row between"><button class="btn" data-act="${+id ? `ke:${+id - 1}` : 'end:3'}">‹ ${t('prev')}</button><button class="btn" data-act="${+id < KINGDOM_END.length - 1 ? `ke:${+id + 1}` : 'rv:7'}">${t('next')} ›</button></div>`); }
    else if (kind === 'rv') { const [title, refs, pid] = REV_ORDER[+id], q = pById(pid); openPanel(`<h2>${esc(tlw(title))}</h2><p class="meta">${tlw('After the 1,000 years')} · ${tlw('Before the new heaven and new earth')}</p>${refList(refs).map(r => `${refLink(r)}<div data-verse="${refData(r)}" data-max="5"></div>`).join('')}${q ? `<h3>${ceb('Prophecy')}</h3><button class="rowb stack" data-act="pr:${q.id}"><b>${esc(pTitle(q))}</b><span>${esc(q.sum)}</span></button>` : ''}<div class="row between"><button class="btn" data-act="ke:${KINGDOM_END.length - 1}">‹ ${t('prev')}</button><button class="btn" data-act="end:4">${t('next')} ›</button></div>`); }
    else if (kind === 'tr') { const [h, title, refs, pid] = TRIB[+id], q = pById(pid); openPanel(`<h2>${+id + 1}. ${esc(tlw(title))}</h2><p class="meta">${tlw('The Tribulation')} · ${tlw(TRIB_HALF[h])} · ${tlw('No date set')}</p>${refList(refs).map(r => `${refLink(r)}<div data-verse="${refData(r)}" data-max="4"></div>`).join('')}${q ? `<h3>${ceb('Prophecy')}</h3><button class="rowb stack" data-act="pr:${q.id}"><b>${esc(pTitle(q))}</b><span>${esc(q.sum)}</span></button>` : ''}<p class="hint">${tlw('The Bible gives no dates for these events. This app places the seals across the seven years, the trumpets in the last half ending with the seventh seal, and the bowls at the end within the seventh trumpet. That placing is interpretation, and other teachers arrange them differently.')}</p><div class="row between">${+id ? `<button class="btn" data-act="tr:${+id - 1}">← ${+id}</button>` : '<span></span>'}${+id < TRIB.length - 1 ? `<button class="btn" data-act="tr:${+id + 1}">${+id + 2} →</button>` : ''}</div>`); }
    else if (kind === 'ends') { openPanel(`<h2>${ceb('Where these prophecies end')}</h2><ul class="plain endl">${id.split(',').map(pById).map(q => { const e = pEnds(q); return `<li><button class="rowb" data-act="pr:${q.id}"><b>${esc(pTitle(q))}</b><span>${t('given')} ${fy(e.a)} · ${esc(shortRef(givenRef(q)))}</span><span>→ ${endName(e.b)} · ${esc(shortRef(doneRef(q)))}${e.c == null ? '' : ' → ' + endName(e.c)}</span></button></li>`; }).join('')}</ul>`); }
  }
  // Drawn in the Bible row when the chart is close enough. An event that already stands there is not drawn twice, and
  // one that both books foretell or tell about in the same words belongs to its own record.
  const marks = () => TIMELINE_BOOK_EVENTS.filter(x => x.y != null && !x.e).map(x => ({ id: x.id, y: astro(x.y), t: said(x)[0], c: x.c }));
  const year = id => { const y = byId.get(id)?.y; return y == null ? null : astro(y); };
  return Object.freeze({ open, marks, year });
})();
