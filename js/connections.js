// UI labels use the application's current language; source explanations retain their authored wording.
const CONNECTION_UI = {
  en: { controls:'Prophecy connections', search:'Search connections', category:'Category', status:'Status', all:'All', isolate:'Isolate connection', reset:'Reset filters', interpretive:'Interpretive links', original:'Original prophecy', fulfilment:'Fulfilment or expected event', significance:'Biblical significance', view:'Teaching view · Fundamental Baptist', context:'Connected events and supporting passages', sources:'Sources', drawing:'Open the drawing, step by step', related:'Related prophecies', messiah:'Messiah', nations:'Nations', daniel:'Daniel', church:'Church', revelation:'Revelation', end:'End times' },
  tl: { controls:'Mga ugnayan ng propesiya', search:'Hanapin ang ugnayan', category:'Kategorya', status:'Katayuan', all:'Lahat', isolate:'Ipakita ang isang ugnayan', reset:'I-reset ang mga filter', interpretive:'Mga ugnayang may interpretasyon', original:'Orihinal na propesiya', fulfilment:'Katuparan o inaasahang pangyayari', significance:'Kahalagahan sa Biblia', view:'Pananaw ng pagtuturo · Fundamental Baptist', context:'Mga kaugnay na pangyayari at talata', sources:'Mga sanggunian', drawing:'Buksan ang larawan, hakbang-hakbang', related:'Mga kaugnay na propesiya', messiah:'Mesiyas', nations:'Mga bansa', daniel:'Daniel', church:'Iglesia', revelation:'Apocalipsis', end:'Mga huling panahon' },
  ceb: { controls:'Mga koneksyon sa propesiya', search:'Pangitaa ang koneksyon', category:'Kategoriya', status:'Kahimtang', all:'Tanan', isolate:'Ipakita ang usa ka koneksyon', reset:'I-reset ang mga filter', interpretive:'Mga koneksyon nga adunay interpretasyon', original:'Orihinal nga propesiya', fulfilment:'Katumanan o gipaabot nga hitabo', significance:'Kahinungdanon sa Biblia', view:'Panglantaw sa pagtudlo · Fundamental Baptist', context:'May kalabotang mga hitabo ug bersikulo', sources:'Mga tinubdan', drawing:'Ablihi ang hulagway, matag lakang', related:'May kalabotang mga propesiya', messiah:'Mesiyas', nations:'Mga nasod', daniel:'Daniel', church:'Iglesia', revelation:'Pinadayag', end:'Kataposang mga panahon' }
};
const ct = key => CONNECTION_UI[LANG]?.[key] || CONNECTION_UI.en[key] || key;
const CONNECTION_FILTER = { query:'', category:'', status:'', isolate:'' };
function connectionMatches(p, filter = CONNECTION_FILTER) {
  if (filter.category && p.group !== filter.category || filter.isolate && p.id !== filter.isolate) return false;
  if (filter.status === 'interpretive') {
    if (!p.steps.some(s => s.at.some(a => ['shadow','age','lesson'].includes(a.k)))) return false;
  } else if (filter.status && p.status !== filter.status) return false;
  const words = (filter.query || '').toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  const text = [p.en,p.tl,p.ceb,p.sum,p.view,...(p.key || []),...p.steps.flatMap(s => [s.t,s.r,s.x])].join(' ').toLocaleLowerCase();
  return words.every(word => text.includes(word));
}
function connectionTools() {
  const f = CONNECTION_FILTER, options = (items, selected) => items.map(([v,n]) => '<option value="' + esc(v) + '"' + (v === selected ? ' selected' : '') + '>' + esc(n) + '</option>').join('');
  return '<details id="connection-tools"><summary>' + ct('controls') + '</summary><div class="row">' +
    '<label>' + ct('search') + ' <input id="connection-query" type="search" value="' + esc(f.query) + '"></label>' +
    '<label>' + ct('category') + ' <select id="connection-category">' + options([['',ct('all')],...Object.keys(PGROUPS).map(k => [k,ct(k)])], f.category) + '</select></label>' +
    '<label>' + ct('status') + ' <select id="connection-status">' + options([['',ct('all')],...['fulfilled','partly','future'].map(k => [k,t(k)]),['interpretive',ct('interpretive')]],f.status) + '</select></label>' +
    '<label>' + ct('isolate') + ' <select id="connection-isolate">' + options([['',ct('all')],...PROPHECIES.map(p => [p.id,pTitle(p)])],f.isolate) + '</select></label>' +
    '<button class="btn" id="connection-reset">' + ct('reset') + '</button><output id="connection-count" aria-live="polite"></output></div></details>' +
    '<div class="connection-legend" aria-label="' + esc(ct('category')) + '">' + Object.entries(GCOL).map(([k,color]) => '<span><i aria-hidden="true" style="background:' + color + '"></i>' + esc(ct(k)) + '</span>').join('') + '</div>';
}
// Collision-free horizontal labels. Coordinates are recomputed at every zoom.
function connectionLabels(items, left, right, base, selected) {
  const boxes = [], out = [], gap = 6, room = right - left;
  for (const item of [...items].sort((a, b) => (b.id === selected) - (a.id === selected) || Math.abs(a.b - a.a) - Math.abs(b.b - b.a))) {
    if (Math.max(item.a, item.b) < left || Math.min(item.a, item.b) > right || room < 60) continue;
    const maxChars = Math.floor((room - 16) / 8);
    const text = item.name.length > maxChars ? item.name.slice(0, maxChars - 1) + '…' : item.name;
    const w = text.length * 8 + 12, a = Math.max(left, Math.min(right, item.a)), b = Math.max(left, Math.min(right, item.b));
    if (item.id !== selected && Math.abs(b - a) < w + 12) continue;
    const x = Math.max(left + w / 2, Math.min(right - w / 2, (a + b) / 2));
    const y = Math.max(16, base - Math.min(100, 22 + Math.abs(b - a) * .22) * 1.33 * .75 - 5);
    const box = [x - w / 2, x + w / 2, y - 16, y + 4];
    if (boxes.some(q => box[0] < q[1] + gap && q[0] < box[1] + gap && box[2] < q[3] + gap && q[2] < box[3] + gap)) continue;
    boxes.push(box); out.push({ ...item, x, y, text, box });
  }
  return out;
}
function prophecyConnectionPanel(p) {
  const quote = refs => refList(refs).map(r => refLink(r) + '<div data-verse="' + refData(r) + '" data-ed="KJV" data-max="200"></div>').join('');
  return '<h2>' + esc(pTitle(p)) + '</h2>' + pThumb(p) + '<p class="meta">' + esc(ct(p.group)) + '</p>' + timesOf(p) +
    '<h3>' + ct('original') + ' · KJV</h3>' + quote(givenRef(p)) +
    '<h3>' + ct('fulfilment') + ' · KJV</h3>' + quote(doneRef(p)) +
    '<h3>' + ct('significance') + '</h3><p>' + esc(p.sum) + '</p>' +
    '<h3>' + ct('view') + '</h3><p>' + esc(p.view) + '</p>' +
    '<h3>' + ct('context') + '</h3>' +
    p.steps.map(s => '<section><h3>' + esc(s.t) + '</h3><p>' + esc(s.w) + '</p><p>' + esc(s.x) + '</p>' +
      s.at.map(a => { const event = a.e && HISTORY.find(e => e.id === a.e); return '<p class="meta">' + esc(LINK_NAME[linkKind(a)]) + ' · ' + esc(linkWhen(a)) + '</p>' + (event ? '<button class="chip" data-act="ev:' + esc(event.id) + '">' + esc(event.title) + '</button><p>' + esc(event.text) + '</p>' : ''); }).join('') +
      quote(s.r) + '</section>').join('') +
    (p.src ? '<h3>' + ct('sources') + '</h3><p class="hint">' + esc(p.src) + '</p>' : '') +
    '<h3>' + ct('related') + '</h3>' + PROPHECIES.filter(q => q.id !== p.id && q.steps.some(s => s.at.some(a => a.e && p.steps.some(ps => ps.at.some(pa => pa.e === a.e))))).map(q => '<button class="chip" data-act="pr:' + esc(q.id) + '">' + esc(pTitle(q)) + '</button>').join('') +
    '<a class="btn main" href="#/prophecy/' + esc(p.id) + '">' + ct('drawing') + '</a>';
}
