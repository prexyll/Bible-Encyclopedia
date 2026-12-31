// Prophets, servants of God, kings and rulers on the Timeline, from data/timeline-people.js (SQLite master, schema v54).
// Loaded after the first page, when one of its two rows is shown (SPEED.md). js/timeline.js draws every other row.
const TimelinePeople = (() => {
  const WORDS = {
    tl: {
      'Prophets': 'Propeta', 'Kings': 'Hari', 'Prophets and servants': 'Mga propeta at lingkod ng Dios', 'Kings and rulers': 'Mga hari at pinuno',
      'No date given': 'Walang ibinigay na petsa', 'about': 'mga', 'between': 'sa pagitan ng', 'and': 'at',
      'c.': 'mga', 'Established dates': 'Tiyak na mga petsa', 'Approximate dates': 'Tinatayang mga petsa', 'Approximate dates; writers differ': 'Tinatayang mga petsa; magkakaiba ang mga manunulat',
      'Unknown: the Bible gives no date': 'Hindi alam: walang petsang ibinibigay ang Biblia', draft: 'Burador na salin — sinusuri pa.',
      'How the years are known': 'Paano nalaman ang mga taon', 'Why no years are shown': 'Bakit walang ipinakikitang taon',
      'Kings and rulers of that time': 'Mga hari at pinuno ng panahong iyon', 'Prophets and servants of that time': 'Mga propeta at lingkod ng panahong iyon',
      'Others at the same time': 'Iba pang kasabay', 'Bible books': 'Mga aklat ng Biblia', 'Events on the Timeline': 'Mga pangyayari sa Timeline', 'Scripture': 'Mga talata',
      'Open the profile': 'Buksan ang kaniyang pahina', 'People of this time': 'Mga tao sa panahong ito',
      'These are close together. Zoom in to spread them out.': 'Magkakalapit ang mga ito. Palakihin ang Timeline para maghiwalay.',
    },
    ceb: {
      'Prophets': 'Propeta', 'Kings': 'Hari', 'Prophets and servants': 'Mga propeta ug alagad sa Dios', 'Kings and rulers': 'Mga hari ug magmamando',
      'No date given': 'Walay petsa nga gihatag', 'about': 'mga', 'between': 'tali sa', 'and': 'ug',
      'c.': 'mga', 'Established dates': 'Tino nga mga petsa', 'Approximate dates': 'Banabana nga mga petsa', 'Approximate dates; writers differ': 'Banabana nga mga petsa; nagkalahi ang mga magsusulat',
      'Unknown: the Bible gives no date': 'Wala mahibaloi: walay petsa nga gihatag ang Biblia', draft: 'Draft nga hubad — susihon pa.',
      'How the years are known': 'Giunsa pagkahibalo ang mga tuig', 'Why no years are shown': 'Nganong walay tuig nga gipakita',
      'Kings and rulers of that time': 'Mga hari ug magmamando niadtong panahona', 'Prophets and servants of that time': 'Mga propeta ug alagad niadtong panahona',
      'Others at the same time': 'Ang uban nga dungan niini', 'Bible books': 'Mga basahon sa Biblia', 'Events on the Timeline': 'Mga panghitabo sa Timeline', 'Scripture': 'Mga bersikulo',
      'Open the profile': 'Ablihi ang iyang panid', 'People of this time': 'Mga tawo niining panahona',
      'These are close together. Zoom in to spread them out.': 'Duol kaayo kini sa usag usa. Padak-a ang Timeline aron magbulag.',
    },
  };
  const w = s => WORDS[LANG]?.[s] || ceb(s);
  const all = TIMELINE_PEOPLE, byId = new Map(all.map(x => [x.id, x]));
  const NAMES = { people: ['Prophets', 'Prophets and servants'], kings: ['Kings', 'Kings and rulers'] };
  const SURE = { exact: 'Established dates', about: 'Approximate dates', disputed: 'Approximate dates; writers differ' };
  // Names and texts in Tagalog and Cebuano (data/timeline-people.tl.js and .ceb.js); without them the English stands.
  const own = () => globalThis.FOT_TRANSLATED?.['timeline-people.' + LANG];
  const name = x => own()?.people[x.id]?.[0] || x.n, term = s => own()?.terms[s] || s;
  // Each kingdom keeps the colour of its bar in the Israel and Nations rows.
  const REALM = { 'United kingdom': '#f0c75e', Judah: '#e8b84b', Israel: '#c98f2e', Egypt: '#7fb069', Assyria: '#9b5de5', Babylon: '#d4674c', Persia: '#4f9fb8', Rome: '#c0504d' };
  const colour = x => x.row === 'people' ? '#5fb3a1' : REALM[x.g] || '#b97f26';

  // Years as the chart counts them. Those tied to the ministry of Jesus follow the Cross AD 33 / AD 30 choice.
  const at = x => x.y && x.y.map((y, i) => astro(x.mv?.[i] ? y + crossYear() - 33 : y));
  const years = act => { const x = /^who:/.test(act) && byId.get(act.slice(4)); return x ? at(x) : null; };
  const numbers = x => {
    const [a, b] = at(x), one = y => fy(y);
    return a === b ? one(a) : b <= 0 ? `${1 - a}–${1 - b} BC` : a > 0 ? `AD ${a}–${b}` : `${one(a)} – ${one(b)}`;
  };
  // On the chart and on buttons only an established date stands without "c."
  const near = x => (x.c === 'exact' && x.p !== 'within' ? '' : w('c.') + ' ') + numbers(x);
  const when = x => !x.y ? w('No date given') : x.p === 'within' ? `${w('between')} ${numbers(x).replace('–', ` ${w('and')} `)}` : x.c === 'exact' ? numbers(x) : `${w('about')} ${numbers(x)}`;
  const meets = (x, z) => { const a = at(x), b = at(z); return !!a && !!b && a[0] <= b[1] && b[0] <= a[1]; };

  // One row. The best known names are placed first; a name with no free line goes into a "+n" button, and zooming in shows it.
  function lane(row, p, total, room) {
    const mine = all.filter(x => x.row === row), max = 10, wide = s => s.length * 6.9 + 18 + ICON, lines = [], extra = [], placed = [];
    const lead = `${w('No date given')}:`; // names without years stay at the left edge, on no year
    let top = 0, nx = lead.length * 6.4 + 10;
    const notes = mine.filter(x => !x.y).map(x => { const s = name(x), tw = wide(s); if (nx && nx + tw > room - 8) { nx = 0; top += 27; } const n = { x, s, tw, at: nx, y: top }; nx += tw + 6; return n; });
    if (notes.length) top += 29;
    for (const x of mine.filter(x => x.y).sort((m, n) => m.k - n.k || at(m)[0] - at(n)[0])) {
      const [a, b] = at(x).map(p), tw = wide(name(x)), from = Math.max(0, Math.min(a, total - tw)), to = Math.max(b, a + 5, from + tw), it = { x, a, b: Math.max(b, a + 5), from, to, tw };
      let r = lines.findIndex(line => line.every(o => o.to + 5 <= from || to + 5 <= o.from));
      if (r < 0 && lines.length < max) r = lines.push([]) - 1;
      if (r < 0) { extra.push(it); continue; }
      lines[r].push(it); it.r = r; placed.push(it);
    }
    for (const line of lines) { // the years stand behind the name where there is room for them
      line.sort((m, n) => m.from - n.from).forEach((o, i) => { const yr = near(o.x), need = yr.length * 6.4 + 10, free = (line[i + 1]?.from ?? total) - 5 - o.from; if (free >= o.tw + need) { o.yr = yr; o.tw += need; o.to = Math.max(o.to, o.from + o.tw); } });
    }
    const more = []; for (const it of extra.sort((m, n) => m.a - n.a)) { const c = more.at(-1); if (c && it.a - c.a < 44) c.list.push(it.x); else more.push({ a: Math.min(it.a, total - 36), list: [it.x] }); }
    return { who: true, name: w(NAMES[row][0]), h: Math.max(top + lines.length * 27 + (more.length ? 25 : 0), 44), notes: [], lead, undated: notes, people: placed, more, moreAt: top + lines.length * 27, top };
  }

  // A row far out of sight draws only its first and last name, for the keyboard: hundreds of hidden shapes slow old computers.
  function draw(L, sx, G, W, sel, far) {
    const chosen = /^who:/.test(sel) ? byId.get(sel.slice(4)) : null, out = [], put = (lo, hi) => hi - sx > G - 4 && lo - sx < W;
    const same = x => chosen && chosen !== x && ((chosen.kg || []).includes(x.id) || (x.kg || []).includes(chosen.id));
    const cls = x => `${x.row}${x === chosen ? ' on' : same(x) ? ' same' : ''}`;
    if (L.undated.length) out.push(`<text class="wholead" x="${G + 8}" y="16">${esc(L.lead)}</text>`);
    for (const n of L.undated) out.push(`<g class="who ${cls(n.x)}" data-act="who:${n.x.id}" tabindex="0" role="button" aria-label="${esc(n.s)}, ${esc(w('No date given'))}"><rect class="fr" x="${G + 6 + n.at}" y="${n.y}" width="${n.tw}" height="23" rx="4" stroke-dasharray="4 3"/>${tlIcon(n.x.row, G + 13 + n.at, n.y + 5.5)}<text x="${G + 13 + n.at + ICON}" y="${n.y + 16}">${esc(n.s)}</text></g>`);
    for (const o of L.people) if (put(o.from, o.to)) {
      const x = o.x, F = o.from - sx, end = o.to - sx, A = o.a - sx, B = o.b - sx, y = L.top + o.r * 27, T = Math.max(F, Math.min(Math.max(F, G), end - o.tw)) + 7; // the name slides along its bar
      out.push(`<g class="who ${cls(x)}" data-act="who:${x.id}" tabindex="${F > G ? 0 : -1}" role="button" aria-label="${esc(name(x))}, ${esc(term(x.m))}, ${esc(when(x))}"><title>${esc(name(x))}: ${esc(term(x.m))}, ${esc(when(x))}</title><rect class="fr" x="${F}" y="${y}" width="${end - F}" height="23" rx="4"${x.c === 'disputed' ? ' stroke-dasharray="4 3"' : ''}/>${
        x.p === 'within' ? `<line class="yrs" x1="${A + 1}" x2="${B - 1}" y1="${y + 20.5}" y2="${y + 20.5}" stroke="${colour(x)}" stroke-width="4" stroke-dasharray="5 4"/>` : `<rect class="yrs" x="${A + .6}" y="${y + 18.5}" width="${B - A - 1.2}" height="4" fill="${colour(x)}"/>`}${tlIcon(x.row, T, y + 3.5)}<text x="${T + ICON}" y="${y + 14}">${esc(name(x))}${o.yr ? `<tspan class="yr" dx="7">${esc(o.yr)}</tspan>` : ''}</text></g>`);
    }
    for (const m of L.more) if (put(m.a, m.a + 36)) out.push(`<g class="more" data-act="who:list:${m.list.map(x => x.id).join(',')}" transform="translate(${m.a - sx} ${L.moreAt})" tabindex="0" role="button" aria-label="${m.list.length} ${tlw('more')}"><rect width="36" height="21" rx="10"/><text x="18" y="15" text-anchor="middle">+${m.list.length}</text></g>`);
    if (far) { const keys = out.filter(s => s.includes('tabindex="0"')); return keys.length > 1 ? keys[0] + keys.at(-1) : keys.join(''); }
    return out.join('');
  }

  const chip = x => `<button class="chip" data-act="who:${x.id}">${esc(name(x))}${x.y ? ` <small>${esc(near(x))}</small>` : ''}</button>`;
  const chips = (title, list) => list.length ? `<h3>${w(title)}</h3>${list.map(chip).join('')}` : '';
  function panel(id) {
    if (id.startsWith('list:')) {
      const list = id.slice(5).split(',').map(i => byId.get(i));
      openPanel(`<h2>${w(NAMES[list[0].row][1])}</h2><p class="hint">${w('These are close together. Zoom in to spread them out.')}</p><ul class="plain">${list.map(x => `<li><button class="rowb" data-act="who:${x.id}"><b>${esc(name(x))}</b><span>${esc(near(x))}</span></button></li>`).join('')}</ul>`);
      return;
    }
    const x = byId.get(id), said = own()?.people[id], kings = (x.kg || []).map(k => byId.get(k)), served = x.row === 'kings' ? all.filter(z => (z.kg || []).includes(id)) : [], shown = new Set([...kings, ...served]);
    const others = all.filter(z => z !== x && !shown.has(z) && z.row === x.row && z.k < 4 && meets(x, z)).slice(0, 12);
    openPanel(`<h2 class="whoh"><svg viewBox="0 0 12 12" width="22" height="22" aria-hidden="true">${tlIcon(x.row, 0, 0)}</svg> ${esc(name(x))}</h2>
      <p class="meta">${esc(term(x.g))} · ${x.y ? `${esc(term(x.m))}: ${esc(when(x))} · ${w(SURE[x.c])}` : w('Unknown: the Bible gives no date')}</p>${said ? own().status === 'draft' ? `<p class="hint draft">${w('draft')}</p>` : '' : langNote()}<p>${esc(said ? said[1] : x.t)}</p>
      <h3>${w(x.y ? 'How the years are known' : 'Why no years are shown')}</h3><p>${said ? LessonView.local(linkify(said[2])) : linkify(x.b)}</p>
      ${chips('Kings and rulers of that time', kings)}${chips('Prophets and servants of that time', served)}${chips('Others at the same time', others)}
      ${x.bk ? `<h3>${w('Bible books')}</h3>${x.bk.map(b => `<button class="chip" data-act="book:${bookId(b) - 1}">${esc(bookName(bookId(b)))}</button>`).join('')}` : ''}
      ${x.e ? `<h3>${w('Events on the Timeline')}</h3><ul class="plain">${x.e.map(e => HISTORY.find(h => h.id === e)).map(e => `<li><button class="rowb" data-act="ev:${e.id}"><b>${esc(tlw(e.title))}</b><span>${fy(evYear(e))}</span></button></li>`).join('')}</ul>` : ''}
      <h3>${w('Scripture')}</h3><p>${x.r.map(r => refLinks(r)).join(' ')}</p>
      ${x.pr ? `<a class="btn" href="#/study/name/${encodeURIComponent(x.pr)}">${w('Open the profile')}</a>` : ''}`);
  }

  // For a tapped year: everyone whose years include it. An uncertain span is left out, because it does not mean "all of these years".
  const atYear = y => { const list = all.filter(x => x.y && x.p !== 'within' && at(x)[0] <= y && y <= at(x)[1]); return list.length ? `<h3>${w('People of this time')}</h3>${list.map(chip).join('')}` : ''; };
  return Object.freeze({ lane, draw, panel, years, at: atYear });
})();
