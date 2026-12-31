// The month, the year, missed readings and settings of the Bible Reading Plan. Loaded only when one of them is opened.
// Nothing is stored here: the readings come from data/reading-plan.js and the marks from js/reading-progress.js.
const ReadingSchedule = (() => {
  const P = ReadingPlan, w = P.w;
  const WORDS = {
    en: {
      month: 'Reading schedule by month', year: 'Reading schedule by year', prevMonth: 'Previous month', nextMonth: 'Next month', prevYear: 'Previous year', nextYear: 'Next year', legend: 'What the signs mean',
      missedHint: 'Read these when you can. Today’s reading stays where it is.', none: 'You have no missed readings.', notYet: 'Choose a starting date first. Missed readings are counted from that day.', more: 'Show more', rest: 'chapters left',
      settings: 'Reading plan settings', start: 'When does your plan begin?', yearly: 'January 1 calendar', yearlyHint: 'The original schedule. It begins again every January 1, and earlier years are kept.', since: 'Also count the days since January 1 as missed readings, so that I can catch up',
      own: 'My own starting date', ownHint: 'Day 1 is the date you choose. The plan continues into the next year if needed. Sunday is always the Epistles, Monday the Law, and so on.', from: 'Starting date', startToday: 'Start today', save: 'Save the starting date', saved: 'Saved. Your completed readings are kept.', bad: 'Choose a real date.', keep: 'Changing the date keeps every reading that you have completed.',
      yours: 'Your progress', left: 'Chapters left', daysLeft: 'days not yet completed', partDays: 'days partly completed', earlier: 'Earlier years',
      backup: 'Back up and restore', backupHint: 'Your progress is kept on this device only. Save a backup file to keep it safe or to move it to another device.', make: 'Save a backup file', load: 'Restore from a backup file', noFile: 'This is not a reading plan backup. Nothing was changed.', ask: 'Replace the progress on this device with the backup?', inFile: 'In the backup', here: 'On this device', restored: 'The backup was restored.',
      restart: 'Restart the reading plan', restartHint: 'This clears every completed reading of the plan that is running. It cannot be undone. Save a backup first if you may want it back.', restartDo: 'Restart Reading Plan', restartAsk: 'Clear all completed readings and start the plan again today?', yes: 'Yes, clear and restart', no: 'Cancel', cleared: 'The plan begins again.', failed: 'This browser does not allow saving on this device.',
    },
    tl: {
      month: 'Iskedyul ng pagbasa ayon sa buwan', year: 'Iskedyul ng pagbasa ayon sa taon', prevMonth: 'Nakaraang buwan', nextMonth: 'Susunod na buwan', prevYear: 'Nakaraang taon', nextYear: 'Susunod na taon', legend: 'Kahulugan ng mga tanda',
      missedHint: 'Basahin ang mga ito kapag kaya mo na. Mananatili ang pagbasa para sa araw na ito.', none: 'Wala kang hindi nabasa.', notYet: 'Pumili muna ng petsa ng simula. Mula sa araw na iyon bibilangin ang mga hindi nabasa.', more: 'Magpakita pa', rest: 'kabanatang natitira',
      settings: 'Mga setting ng plano ng pagbasa', start: 'Kailan magsisimula ang plano mo?', yearly: 'Kalendaryong mula Enero 1', yearlyHint: 'Ang orihinal na iskedyul. Nagsisimula ito muli tuwing Enero 1, at iniingatan ang mga nakaraang taon.', since: 'Ibilang ding hindi nabasa ang mga araw mula Enero 1 para makahabol ako',
      own: 'Sarili kong petsa ng simula', ownHint: 'Ang petsang pipiliin mo ang Araw 1. Magpapatuloy ang plano sa susunod na taon kung kailangan. Laging Mga Sulat kapag Linggo, Kautusan kapag Lunes, at iba pa.', from: 'Petsa ng simula', startToday: 'Magsimula ngayon', save: 'I-save ang petsa ng simula', saved: 'Na-save. Iniingatan ang mga natapos mong pagbasa.', bad: 'Pumili ng totoong petsa.', keep: 'Kapag binago ang petsa, iniingatan ang bawat pagbasang natapos mo.',
      yours: 'Ang pagsulong mo', left: 'Kabanatang natitira', daysLeft: 'araw na hindi pa tapos', partDays: 'araw na may nabasa na', earlier: 'Mga nakaraang taon',
      backup: 'Mag-backup at ibalik', backupHint: 'Nasa device lang na ito ang pagsulong mo. Mag-save ng backup file para maingatan ito o mailipat sa ibang device.', make: 'Mag-save ng backup file', load: 'Ibalik mula sa backup file', noFile: 'Hindi ito backup ng plano ng pagbasa. Walang binago.', ask: 'Palitan ng backup ang pagsulong sa device na ito?', inFile: 'Nasa backup', here: 'Nasa device na ito', restored: 'Naibalik ang backup.',
      restart: 'Simulan muli ang plano ng pagbasa', restartHint: 'Buburahin nito ang lahat ng natapos na pagbasa sa kasalukuyang plano. Hindi na ito maibabalik. Mag-save muna ng backup kung baka kailanganin mo pa.', restartDo: 'Simulan Muli ang Plano', restartAsk: 'Burahin ang lahat ng natapos na pagbasa at simulan muli ang plano ngayon?', yes: 'Oo, burahin at simulan muli', no: 'Kanselahin', cleared: 'Nagsimula muli ang plano.', failed: 'Hindi pinapayagan ng browser na ito ang pag-save sa device.',
    },
    ceb: {
      month: 'Iskedyul sa pagbasa matag bulan', year: 'Iskedyul sa pagbasa matag tuig', prevMonth: 'Miaging bulan', nextMonth: 'Sunod nga bulan', prevYear: 'Miaging tuig', nextYear: 'Sunod nga tuig', legend: 'Kahulogan sa mga timaan',
      missedHint: 'Basaha kini kon makahimo ka na. Magpabilin ang pagbasa alang karong adlawa.', none: 'Wala kay wala mabasa.', notYet: 'Pagpili una og petsa sa pagsugod. Gikan nianang adlawa ihapon ang mga wala mabasa.', more: 'Ipakita pa', rest: 'ka kapitulo ang nahibilin',
      settings: 'Mga setting sa plano sa pagbasa', start: 'Kanus-a magsugod ang imong plano?', yearly: 'Kalendaryo gikan sa Enero 1', yearlyHint: 'Ang orihinal nga iskedyul. Magsugod kini pag-usab matag Enero 1, ug tipigan ang miaging mga tuig.', since: 'Ihapa usab nga wala mabasa ang mga adlaw sukad sa Enero 1 aron makaapas ko',
      own: 'Akong kaugalingong petsa sa pagsugod', ownHint: 'Ang petsa nga imong pilion mao ang Adlaw 1. Magpadayon ang plano sa sunod nga tuig kon kinahanglan. Kanunay nga Mga Sulat matag Dominggo, Kasugoan matag Lunes, ug uban pa.', from: 'Petsa sa pagsugod', startToday: 'Sugdi karong adlawa', save: 'I-save ang petsa sa pagsugod', saved: 'Na-save. Gitipigan ang imong mga nahuman nga pagbasa.', bad: 'Pagpili og tinuod nga petsa.', keep: 'Kon usbon ang petsa, tipigan ang matag pagbasa nga imong nahuman.',
      yours: 'Imong pag-uswag', left: 'Kapitulo nga nahibilin', daysLeft: 'ka adlaw nga wala pa mahuman', partDays: 'ka adlaw nga duna nay nabasa', earlier: 'Miaging mga tuig',
      backup: 'Pag-backup ug pagbalik', backupHint: 'Ania ra niining device ang imong pag-uswag. Pag-save og backup file aron matipigan kini o mabalhin sa laing device.', make: 'Pag-save og backup file', load: 'Ibalik gikan sa backup file', noFile: 'Dili kini backup sa plano sa pagbasa. Walay giusab.', ask: 'Ilisan sa backup ang pag-uswag niining device?', inFile: 'Anaa sa backup', here: 'Ania niining device', restored: 'Nabalik na ang backup.',
      restart: 'Sugdi pag-usab ang plano sa pagbasa', restartHint: 'Papason niini ang tanang nahuman nga pagbasa sa plano karon. Dili na kini mabalik. Pag-save una og backup kon tingali kinahanglanon pa nimo.', restartDo: 'Sugdi Pag-usab ang Plano', restartAsk: 'Papason ang tanang nahuman nga pagbasa ug sugdan pag-usab ang plano karong adlawa?', yes: 'Oo, papasa ug sugdi pag-usab', no: 'Kanselahon', cleared: 'Nagsugod pag-usab ang plano.', failed: 'Wala motugot kining browser sa pag-save niining device.',
    },
  };
  const x = k => (WORDS[LANG] || WORDS.en)[k];
  const pad = n => String(n).padStart(2, '0'), utc = (y, m, d = 1) => Date.UTC(y, m, d) / 864e5;

  // One month: a real table of links. The sign and the words say the state; colour only repeats it.
  function monthGrid(y, m, state, small) {
    const first = utc(y, m), days = utc(y, m + 1) - first, lead = (first + 4) % 7, cells = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => P.day(first + i, state))];
    while (cells.length % 7) cells.push(null);
    const row = i => `<tr>${cells.slice(i, i + 7).map(d => !d ? '<td></td>' : `<td><a class="rc is-${d.state}" href="#/reading/${d.iso}"${d.n === P.today() ? ' aria-current="date"' : ''} aria-label="${P.long(d.n)}${d.outside ? '' : `: ${esc(P.label(d))}. ${readingState(d)}`}"><b>${d.n - first + 1}</b><i aria-hidden="true">${READING_SIGNS[d.state]}</i>${small || d.outside ? '' : `<span translate="no" aria-hidden="true">${esc(P.label(d))}</span>`}</a></td>`).join('')}</tr>`;
    return `<table class="rc-month${small ? ' small' : ''}"><thead><tr>${w('days').map(name => `<th scope="col" abbr="${name}"><span aria-hidden="true">${small ? name[0] : name.slice(0, 3)}</span></th>`).join('')}</tr></thead><tbody>${Array.from({ length: cells.length / 7 }, (_, i) => row(i * 7)).join('')}</tbody></table>`;
  }
  const legend = () => `<ul class="rc-legend" aria-label="${x('legend')}">${['done', 'part', 'missed', 'today', 'next'].map(s => `<li><i class="rc is-${s}" aria-hidden="true">${READING_SIGNS[s]}</i>${w(READING_STATES[s])}</li>`).join('')}</ul>`;

  function month(box, value) {
    const now = P.iso(P.today()), [y, m] = (/^\d{4}-(0[1-9]|1[0-2])$/.test(value || '') && P.valid(value + '-01') ? value : now.slice(0, 7)).split('-').map(Number), go = by => { const d = new Date(Date.UTC(y, m - 1 + by, 1)); return `#/reading/month/${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`; };
    P.mount(box, () => `<h2>${w('months')[m - 1]} ${y}</h2><div class="reading-controls"><a class="btn" href="${go(-1)}">← ${x('prevMonth')}</a><a class="btn" href="#/reading/month">${w('today')}</a><a class="btn" href="${go(1)}">${x('nextMonth')} →</a></div>${legend()}${monthGrid(y, m - 1, P.state())}`);
  }
  // January to December, or the months that a personal plan runs through.
  function year(box, value) {
    const s = P.state(), own = s.mode === 'own', y = !own && /^\d{4}$/.test(value || '') && P.valid(value + '-01-01') ? +value : s.year;
    P.mount(box, () => {
      const s = P.state(), first = own ? P.firstDay(s) : utc(y, 0), last = own ? P.lastDay(s) : utc(y, 11), a = new Date(first * 864e5), months = [];
      for (let d = new Date(Date.UTC(a.getUTCFullYear(), a.getUTCMonth(), 1)); d / 864e5 <= last; d.setUTCMonth(d.getUTCMonth() + 1)) months.push([d.getUTCFullYear(), d.getUTCMonth()]);
      return `<h2>${own ? `${P.long(first)} – ${P.long(last)}` : y}</h2>${own ? '' : `<div class="reading-controls"><a class="btn" href="#/reading/year/${y - 1}">← ${x('prevYear')}</a><a class="btn" href="#/reading/year/${y + 1}">${x('nextYear')} →</a></div>`}${legend()}<div class="rc-year">${months.map(([y, m]) => `<section><h3><a href="#/reading/month/${y}-${pad(m + 1)}">${w('months')[m]} ${y}</a></h3>${monthGrid(y, m, s, true)}</section>`).join('')}</div>`;
    });
  }
  // Oldest first, a few at a time: a reader who is far behind is not given one endless page.
  function missed(box) {
    let shown = 10;
    P.mount(box, () => {
      const list = P.missed();
      const days = list.slice(0, shown).map(d => `<section class="rp rc-late"><h3>${P.long(d.n)}</h3><p>${d.kind} · ${w('week')} ${d.week} · <b translate="no">${esc(P.label(d))}</b> · ${READING_SIGNS[d.state]} ${readingState(d)} · ${d.chapters.length - d.done.length} ${x('rest')}</p>${P.chapterList(d)}<div class="rp-acts">${P.allButton(d)}</div></section>`).join('');
      return `<h2>${w('missed')}${list.length ? ` (${list.length})` : ''}</h2>${!P.started ? `<p>${x('notYet')}</p><div class="rp-acts"><a class="btn main" href="#/reading/settings">${w('begin')}</a></div>` : list.length ? `<p>${x('missedHint')}</p>${days}` : `<p>✓ ${x('none')}</p>`}<div class="rp-acts">${list.length > shown ? `<button type="button" class="btn" data-more>${x('more')} (${list.length - shown})</button>` : ''}<a class="btn" href="#/reading">${w('today')}</a></div>`;
    });
    box.onclick = e => { if (e.target.closest('[data-more]')) { shown += 20; box.rpDraw(); } };
  }

  function settings(box) {
    let say = '', waiting = null, asking = false; // waiting: a backup file that was read and is not used yet
    const form = () => { const pick = box.querySelector('[name=rc-mode]:checked'); return { mode: pick?.value, start: box.querySelector('#rc-start').value, since: box.querySelector('#rc-since').checked }; };
    const tell = text => { say = text; box.rpDraw(); box.querySelector('#rc-say')?.scrollIntoView({ block: 'nearest' }); };
    P.mount(box, () => {
      const s = P.state(), t = P.totals(s), own = P.started && s.mode === 'own', all = s.from === `${s.year}-01-01` && P.started, line = (state, sum) => `${readingWord(state.mode === 'own' ? 'own' : 'yearly')}, ${readingWord('begins').toLowerCase()} ${P.long(sum.first)}: <b>${sum.percent}%</b> (${sum.read} ${w('of')} ${sum.all})`;
      const past = Object.entries(s.past).filter(([, p]) => Object.keys(p.done).length).sort(([a], [b]) => b - a);
      return `<h2>${x('settings')}</h2><p id="rc-say" role="status">${say ? `<b>${say}</b>` : ''}</p>
      <section class="rp"><h3>${x('start')}</h3>
        <label class="rc-pick"><input type="radio" name="rc-mode" value="own" ${own ? 'checked' : ''}><span><b>${x('own')}</b><small>${x('ownHint')}</small></span></label>
        <div class="rc-in"><label>${x('from')} <input id="rc-start" type="date" min="1900-01-01" max="2200-12-31" value="${own ? s.start : P.iso(P.today())}"></label><button type="button" class="btn" data-do="today">${x('startToday')}</button></div>
        <label class="rc-pick"><input type="radio" name="rc-mode" value="year" ${own ? '' : 'checked'}><span><b>${x('yearly')}</b><small>${x('yearlyHint')}</small></span></label>
        <div class="rc-in"><label class="rc-pick"><input id="rc-since" type="checkbox" ${all ? 'checked' : ''}><span>${x('since')}</span></label></div>
        <p class="rp-dim">${x('keep')}</p><div class="rp-acts"><button type="button" class="btn main" data-do="save">${x('save')}</button></div></section>
      <section class="rp"><h3>${x('yours')}</h3><p>${readingWord('begins')}: <b>${P.long(t.first)}</b><br>${readingWord('ends')}: <b>${P.long(t.last)}</b></p>${P.progress(t)}<p><b>${t.percent}%</b> · ${t.read} ${w('of')} ${t.all} ${w('chapters')}<br>${x('left')}: ${t.left}<br>${t.full} ${w('of')} ${t.days} ${w('dayMany')} ${w('done').toLowerCase()} · ${t.part} ${x('partDays')} · ${t.leftDays} ${x('daysLeft')}</p>
        ${past.length ? `<p>${x('earlier')}: ${past.map(([y, p]) => `<a href="#/reading/year/${y}">${y}</a> (${P.totals({ ...s, done: p.done }).percent}%)`).join(' · ')}</p>` : ''}</section>
      <section class="rp"><h3>${x('backup')}</h3><p>${x('backupHint')}</p><div class="rp-acts"><button type="button" class="btn" data-do="backup">${x('make')}</button><label class="btn rc-file">${x('load')}<input type="file" accept=".json,application/json"></label></div>
        ${waiting ? `<div class="rc-ask" role="alertdialog" aria-label="${x('load')}"><p><b>${x('ask')}</b></p><p>${x('inFile')}: ${line(waiting, P.totals(waiting))}<br>${x('here')}: ${line(s, t)}</p><div class="rp-acts"><button type="button" class="btn main" data-do="restore">${x('load')}</button><button type="button" class="btn" data-do="cancel">${x('no')}</button></div></div>` : ''}</section>
      <section class="rp"><h3>${x('restart')}</h3><p>${x('restartHint')}</p>${asking ? `<div class="rc-ask" role="alertdialog" aria-label="${x('restart')}"><p><b>${x('restartAsk')}</b></p><p>${x('here')}: ${line(s, t)}</p><div class="rp-acts"><button type="button" class="btn" data-do="cancel">${x('no')}</button><button type="button" class="btn main" data-do="clear">${x('yes')}</button></div></div>` : `<div class="rp-acts"><button type="button" class="btn" data-do="restart">${x('restartDo')}</button></div>`}</section>`;
    });
    const begin = (mode, start, since) => {
      if (mode === 'own' && !P.valid(start)) return tell(x('bad'));
      tell(P.begin(mode, start, since) ? x('saved') : x('failed'));
    };
    box.onclick = e => {
      const act = e.target.closest('[data-do]')?.dataset.do; if (!act) return;
      const f = form();
      if (act === 'today') begin('own', P.iso(P.today()));
      else if (act === 'save') begin(f.mode, f.start, f.since);
      else if (act === 'backup') {
        const link = document.createElement('a'), url = URL.createObjectURL(new Blob([P.backup()], { type: 'application/json' }));
        link.href = url; link.download = `FOT-reading-progress-${P.iso(P.today())}.json`; document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
      } else if (act === 'restore') { const state = waiting; waiting = null; tell(P.restore(state) ? x('restored') : x('failed')); }
      else if (act === 'restart') { asking = true; tell(''); box.querySelector('[data-do=cancel]').focus(); }
      else if (act === 'clear') { asking = false; const s = P.state(); tell(P.restart(s.mode, P.iso(P.today())) ? x('cleared') : x('failed')); }
      else if (act === 'cancel') { waiting = null; asking = false; tell(''); }
    };
    box.onchange = async e => {
      if (e.target.id === 'rc-start') box.querySelector('[name=rc-mode][value=own]').checked = true;
      if (e.target.id === 'rc-since') box.querySelector('[name=rc-mode][value=year]').checked = true;
      if (e.target.type !== 'file' || !e.target.files[0]) return;
      const file = e.target.files[0];
      waiting = file.size < 1e6 ? P.open(await file.text().catch(() => '')) : null;
      if (box.isConnected) { tell(waiting ? '' : x('noFile')); box.querySelector('[data-do=restore]')?.focus(); }
    };
  }

  function view(el, part, more) {
    const parts = { month: [1, month, 'month'], year: [2, year, 'year'], missed: [3, missed], settings: [4, settings] }, [tab, draw, title] = parts[part];
    el.innerHTML = `<div class="page reading-calendar">${LessonView.crumb('#/reading', w('plan'))}<h1>${title ? x(title) : w('plan')}</h1><div id="reading-head"></div><div id="reading-part"></div></div>`;
    P.mount(el.querySelector('#reading-head'), () => readingTabs(tab) + (part === 'settings' ? '' : readingSummary()));
    draw(el.querySelector('#reading-part'), more);
    document.title = `${el.querySelector('h1').textContent} · Foundation of Truth`;
  }
  return Object.freeze({ view });
})();
