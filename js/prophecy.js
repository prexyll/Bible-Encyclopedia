// Prophecy gallery, step-by-step drawing viewer, and the end-times chart.
const PF = { g: '', s: '' };
function viewProphecy(el, [id, step]) {
  if (id && pById(id)) return viewer(el, pById(id), +step || 0);
  const btn = (k, v, n) => `<button data-${k}="${v}" aria-pressed="${PF[k] === v}">${n}</button>`;
  const list = PROPHECIES.filter(p => (!PF.g || p.group === PF.g) && (!PF.s || p.status === PF.s));
  el.innerHTML = `<div class="page wide"><h1>${t('prophecy')}</h1>
    <nav class="section-panel prophecy-tools" aria-label="${esc(t('endtimes'))}">${LessonView.linkRow({href:'#/end',label:t('endtimes'),description:'View the complete prophetic timeline'})}</nav>
    <p class="hint">Teaching view: Biblical Truth — Rightly Divided, dispensational. Each page also says where other Christians differ.</p>${langNote()}
    <div class="filters"><div class="seg wrap">${btn('g', '', 'All')}${Object.entries(PGROUPS).map(([k, n]) => btn('g', k, n)).join('')}</div>
    <div class="seg wrap">${btn('s', '', 'Any status')}${['fulfilled', 'partly', 'future', 'type'].map(k => btn('s', k, t(k))).join('')}</div></div>
    <p class="hint">${list.length} of ${PROPHECIES.length} drawings</p>
    <div class="gallery">${list.map(pThumb).join('') || `<p>${t('none')}</p>`}</div></div>`;
  $('.filters', el).onclick = e => { const d = e.target.dataset, k = 'g' in d ? 'g' : 's' in d ? 's' : ''; if (!k) return; PF[k] = d[k]; viewProphecy(el, []); $(`[data-${k}="${d[k]}"]`, el)?.focus(); };
}
function viewer(el, p, step) {
  const i = PROPHECIES.indexOf(p), prev = PROPHECIES[i - 1], next = PROPHECIES[i + 1], n = p.steps.length; let timer = 0;
  el.innerHTML = `<div class="page wide viewer"><p class="crumbs"><a href="#/prophecy">${t('prophecy')}</a> <span>›</span> ${PGROUPS[p.group]}</p>
    <div class="vgrid"><div class="pstick"><h1>${esc(pTitle(p))}</h1><div class="draw" id="draw">${Art.svg(SCENES[p.id]()).replace('role="img"', `role="img" aria-label="Drawing: ${esc(p.en)}"`)}</div>
      <div class="controls"><button class="btn" id="pv" aria-label="${t('prev')}">‹</button><button class="btn main" id="play"></button><button class="btn" id="nx" aria-label="${t('next')}">›</button><button class="btn" id="whole">Whole picture</button><span id="count" class="hint" aria-live="polite"></span></div><p class="hint">An artist’s picture. The verses say what is shown; other details are drawn to help you learn.</p></div>
    <div class="steps"><p class="lead">${esc(prophecyWords(p, p.sum))}</p>${timesOf(p)}${p.id === 'weeks' && crossYear() === 30 ? '<p class="note">This count of the weeks is worked out with the Cross in AD 33.</p>' : ''}${langNote()}${p.id === 'weeks' ? '<p><a class="btn main" href="#/calendar-tools/daniel">Open Seventy Weeks calculator and timeline</a></p>' : ''}
      <ol>${p.steps.map((s, j) => `<li data-n="${j + 1}"><button class="stepb" aria-expanded="false"><i>${j + 1}</i><span><b>${esc(s.t)}</b><em>${esc(prophecyWords(p, s.w))}</em></span></button><div class="sbody" hidden><p>${esc(s.x)}</p><div class="sv"></div></div></li>`).join('')}</ol>
      <div class="viewbox"><h2>How this is understood</h2><p>${esc(p.view)}</p>${p.src ? `<p class="hint">${esc(p.src)}</p>` : ''}</div>
      ${['seals', 'trumpets', 'vials', 'witnesses', 'woman', 'sealed'].includes(p.id) ? `<p>${tribLink()}</p>` : ''}
      ${p.lessons?.length ? `<h2>${t('lessons')}</h2>${p.lessons.map(x => LESSONS.find(l => l[0] === x)).filter(Boolean).map(lChip).join('')}` : ''}
      ${termsFor(p)}<div id="pcon"></div><div class="row between">${prev ? `<a class="btn" href="#/prophecy/${prev.id}">← ${esc(pTitle(prev))}</a>` : '<span></span>'}${next ? `<a class="btn" href="#/prophecy/${next.id}">${esc(pTitle(next))} →</a>` : ''}</div></div></div></div>`;
  connectStudy($('#pcon'), 'prophecy', p.id);
  const draw = $('#draw');
  const label = () => { $('#play').textContent = timer ? t('pause') : t('play'); };
  let first = true;
  const see = li => { // keep the open step in view, under the drawing on a narrow screen
    if (!li.isConnected || !li.classList.contains('on')) return;
    const side = getComputedStyle($('.vgrid', el)).display === 'grid';
    li.style.scrollMargin = side ? '10px' : $('.pstick', el).offsetHeight + 'px 0 0';
    li.scrollIntoView({ block: side && li.offsetHeight < el.clientHeight ? 'nearest' : 'start', behavior: first || calm() ? 'instant' : 'smooth' });
  };
  function show(k, scroll) {
    step = k; draw.classList.toggle('stepping', k > 0);
    $$('.part', draw).forEach(g => { const m = +g.dataset.p; g.classList.toggle('off', k > 0 && m > k); g.classList.toggle('now', m === k); g.classList.toggle('was', k > 0 && m < k); });
    $$('.steps li', el).forEach(li => {
      const on = +li.dataset.n === k; li.classList.toggle('on', on); $('.stepb', li).setAttribute('aria-expanded', on); $('.sbody', li).hidden = !on;
      if (on) { const s = p.steps[k - 1], d = $('.sv', li); if (!d.innerHTML) { d.innerHTML = refList(s.r).map(r => `<div class="quote">${refLink(r)}<div data-verse="${refData(r)}" data-max="4"></div></div>`).join(''); fillVerses(d).then(() => scroll && see(li)); } if (scroll) see(li); }
    });
    $('#count').textContent = k ? `${k} / ${n}` : '';
  }
  const stop = () => { clearInterval(timer); timer = 0; label(); };
  $('#play').onclick = () => { if (timer) return stop(); show(step >= n ? 1 : step + 1, 1); timer = setInterval(() => { if (step >= n) return stop(); show(step + 1, 1); if (step >= n) stop(); }, 5200); label(); };
  $('#nx').onclick = () => { stop(); show(step >= n ? 1 : step + 1, 1); }; $('#pv').onclick = () => { stop(); show(step <= 1 ? n : step - 1, 1); }; $('#whole').onclick = () => { stop(); show(0); };
  $('.steps', el).onclick = e => { const b = e.target.closest('.stepb'); if (b) { stop(); const k = +b.parentNode.dataset.n; show(k === step ? 0 : k, 1); } };
  draw.onclick = e => { const g = e.target.closest('.part'); if (g) { stop(); show(+g.dataset.p, 1); } };
  label(); show(Math.min(step, n), 1); setTimeout(() => { first = false; }, 900);
  return () => clearInterval(timer);
}
const termsFor = p => { const x = TERMS.filter(y => y.p === p.id); return x.length ? `<h2>Terms</h2>${x.map(y => `<a class="chip" href="#/study/term/${slug(y.t)}">${esc(y.t)}</a>`).join('')}` : ''; };

// Short chart: [class, step in ENDTIMES, drawing, title, time, what happens, verse, part of the drawing to show]
const ENDSHORT = [
  ['r1', 8, 'rapture', 'The Rapture', 'No date given', 'Christ takes His church up to meet Him in the air.', '1 Thessalonians 4:16-17'],
  ['t1', 11, 'seals', 'First half', '3½ years: false peace', 'The Antichrist makes a covenant with many. The first seals are opened, and two witnesses prophesy.', 'Daniel 9:27'],
  ['t2', 13, 'mark', 'Middle', 'After 3½ years', 'He breaks the covenant and sits in the Temple as God.', '2 Thessalonians 2:4'],
  ['t3', 14, 'vials', 'Great Tribulation', '3½ years, 42 months', 'The mark of the beast. The trumpets sound, and the seven bowls of wrath come at the end.', 'Matthew 24:21'],
  ['a1', 16, 'coming', 'Armageddon', 'End of the 7 years', 'Christ comes back with His saints and defeats the armies.', 'Revelation 19:11-16'],
  ['m1', 18, 'millennium', 'The Millennium', '1,000 years', 'Satan is bound. Christ reigns from Jerusalem in peace.', 'Revelation 20:1-6'],
  ['k1', 19, 'millennium', 'Satan released', 'After the 1,000 years', 'Satan is loosed out of his prison and goes out to deceive the nations.', 'Revelation 20:7-8', '624 344 176 110'],
  ['g1', 20, 'gog', 'Final Gog and Magog Rebellion', 'While Satan is loosed', 'They surround the saints and the beloved city. Fire from God devours them, and Satan is cast into the lake of fire.', 'Revelation 20:8-10', '400 135 400 250'],
  ['f1', 21, 'whitethrone', 'Great White Throne', 'After the 1,000 years', 'The lost are judged. Then come the new heaven and new earth.', 'Revelation 20:11-15'],
];
const endShort = () => { const card = ([c, i, pid, h, when, x, r, crop]) => `<div class="es ${c}"><button data-o="${i}"><span class="pic">${crop ? Art.svg(SCENES[pid]()).replace('viewBox="0 0 800 500"', `viewBox="${crop}"`) : Art.svg(SCENES[pid]())}</span><b>${h}</b><time>${when}</time><span>${x}</span></button>${refLink(refList(r)[0]).replace(/Thessalonians(?= \d)/g, 'Thess.')}</div>`;
  return `<h2 id="short">From the Rapture to the Kingdom</h2><div class="eshortw"><div class="eshort">${card(ENDSHORT[0])}<button class="esb heavenb" data-o="9">In heaven: the Judgment Seat of Christ and the Marriage of the Lamb</button><div class="esb sevenb">The Tribulation: 7 years</div>${ENDSHORT.slice(1).map(card).join('')}</div></div>
    <p>${tribLink()}</p><p class="hint">The covenant of Daniel 9:27 starts the seven years. The Bible does not say how much time passes between the Rapture and that covenant. Tap a picture to read the verses.</p>${revOrder()}<h2>Full chart, from Babylon to eternity</h2>`; };
const revOrder = () => `<h2 id="rev-order">Revelation 19–21 in order</h2><ol class="revorder">${REV_ORDER.map(([title, r], i) => `<li${i > 2 && i < 7 ? ' class="last"' : ''}><b>${title}</b> ${refLinks(r)}</li>`).join('')}</ol>${GOG_NOTES.map(([h, x, r]) => `<h3>${h}</h3><p>${x}</p><p>${refLinks(r)}</p>`).join('')}`;

function viewEnd(el) {
  const ZONES = [[0, 4, 'World kingdoms', '#5d4a2a'], [4, 8, 'First coming and church age', '#3f5233'], [8, 11, 'Caught up', '#365066'], [11, 17, 'Seven years of Tribulation', '#6b2f2a'], [17, 22, 'Christ comes and reigns', '#6d5a22'], [22, 23, 'For ever', '#4b5f70']];
  const CW = 172, X = i => 50 + i * CW + CW / 2, W = 100 + ENDTIMES.length * CW, Y = 300;
  const wrap = (s, n = 21) => s.split(' ').reduce((a, w) => { if ((a.at(-1) + ' ' + w).length > n) a.push(w); else a[a.length - 1] += (a.at(-1) ? ' ' : '') + w; return a; }, ['']);
  const card = ([title, saved, , pid], i) => {
    const when = bothYears(saved);
    const up = i % 2 === 0, y = up ? 50 : 350, x = X(i), past = i < 8;
    return `<g class="ecard" data-e="${i}" tabindex="0" role="button" aria-label="${esc(title)}, ${esc(when)}"><line x1="${x}" x2="${x}" y1="${Y}" y2="${up ? y + 205 : y}" class="stem"/><rect x="${x - 120}" y="${y}" width="240" height="205" rx="8"/><svg x="${x - 114}" y="${y + 6}" width="228" height="128" viewBox="${pid === 'gog' ? '400 150 400 225' : '0 0 800 500'}" preserveAspectRatio="xMidYMid slice">${SCENES[pid]()}</svg>${wrap(title, 27).slice(0, 2).map((l, j) => `<text x="${x}" y="${y + 154 + j * 18}" class="et">${esc(l)}</text>`).join('')}${wrap(when, 38).slice(0, 2).map((l, j, a) => `<text x="${x}" y="${y + (a.length > 1 ? 187 + j * 13 : 195)}" class="ew">${esc(l)}</text>`).join('')}<circle cx="${x}" cy="${Y}" r="13" class="${past ? 'past' : 'fut'}"/><text x="${x}" y="${Y + 5}" class="en2">${i + 1}</text></g>`;
  };
  const rx = X(8), cx = X(17);
  el.innerHTML = `<div class="page full"><p class="crumbs"><a href="#/prophecy">${t('prophecy')}</a> <span>›</span></p><h1>${t('endtimes')}</h1>
    <p class="hint">Order follows Biblical Truth — Rightly Divided, a pretribulation view. Other Christians order some events differently. Future steps have no dates, and spaces are not to scale.</p>${langNote()}${endShort()}
    <div class="row">${ZONES.map((z, i) => `<button class="chip" data-z="${i}" style="border-color:${z[3]}">${z[2]}</button>`).join('')}</div>
    <div class="escroll" tabindex="0" role="group" aria-label="End times chart, scrolls sideways"><svg width="${W}" height="600" viewBox="0 0 ${W} 600">
      ${ZONES.map(([a, b, n, c]) => `<rect x="${X(a) - CW / 2}" width="${(b - a) * CW - 4}" height="600" fill="${c}" opacity=".45"/><text x="${X(a) - CW / 2 + 12}" y="28" class="zn">${n}</text>`).join('')}
      <path d="M30,${Y} H${W - 30}" class="river"/><path d="M${X(11)},${Y} H${X(17)}" class="trib"/>
      <path d="M${rx},${Y - 14} C${rx + 60},-10 ${cx - 60},-10 ${cx},${Y - 14}" class="heaven"/><text x="${(rx + cx) / 2}" y="22" class="et">The church with the Lord in heaven</text>
      ${ENDTIMES.map(card).join('')}<g><rect x="${X(7) + CW / 2 - 62}" y="${Y - 13}" width="62" height="26" rx="13" fill="#f4dd94"/><text x="${X(7) + CW / 2 - 31}" y="${Y + 5}" class="now2">Today</text></g></svg></div></div>`;
  const open = i => { const [title, when, refs, pid] = ENDTIMES[i]; $$('.ecard', el).forEach((g, j) => g.classList.toggle('on', i === j)); openPanel(`<h2>${i + 1}. ${esc(title)}</h2><p class="meta">${esc(bothYears(when))}</p>${refList(refs).map(r => `${refLink(r)}<div data-verse="${refData(r)}" data-max="4"></div>`).join('')}${pThumb(pById(pid))}<div class="row between">${i ? `<button class="btn" data-go="${i - 1}">‹ ${t('prev')}</button>` : '<span></span>'}${i < 22 ? `<button class="btn main" data-go="${i + 1}">${t('next')} ›</button>` : ''}</div>`); };
  const sc = $('.escroll', el), unside = sideScroll(sc), go = (x, b = calm() ? 'auto' : 'smooth') => sc.scrollTo({ left: x, behavior: b });
  $('svg', sc).onclick = e => { const g = e.target.closest('.ecard'); if (g) open(+g.dataset.e); };
  sc.onkeydown = e => { const g = e.target.closest('.ecard'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(+g.dataset.e); } };
  $('.eshort', el).onclick = e => { const b = e.target.closest('[data-o]'); if (b) open(+b.dataset.o); };
  $('.row', el).onclick = e => { const z = e.target.dataset.z; if (z) go(X(ZONES[z][0]) - CW / 2 - 10); };
  $('#panel').onclick = e => { const g = e.target.closest('[data-go]'); if (g) { open(+g.dataset.go); go(X(+g.dataset.go) - sc.clientWidth / 2); } };
  return () => { unside(); $('#panel').onclick = null; };
}
