// UI labels use the application's current language; source explanations retain their authored wording.
const CONNECTION_UI = {
  en: { controls:'Prophecy connections', search:'Search connections', category:'Category', status:'Status', all:'All', isolate:'Isolate connection', reset:'Reset filters', interpretive:'Interpretive links', original:'Original prophecy', fulfilment:'Fulfilment or expected event', significance:'Biblical significance', view:'Teaching view · Fundamental Baptist', context:'Connected events and supporting passages', sources:'Sources', drawing:'Open the drawing, step by step', related:'Related prophecies', messiah:'Messiah', nations:'Nations', daniel:'Daniel', church:'Church', revelation:'Revelation', end:'End times' },
  tl: { controls:'Mga ugnayan ng propesiya', search:'Hanapin ang ugnayan', category:'Kategorya', status:'Katayuan', all:'Lahat', isolate:'Ipakita ang isang ugnayan', reset:'I-reset ang mga filter', interpretive:'Mga ugnayang may interpretasyon', original:'Orihinal na propesiya', fulfilment:'Katuparan o inaasahang pangyayari', significance:'Kahalagahan sa Biblia', view:'Pananaw ng pagtuturo · Fundamental Baptist', context:'Mga kaugnay na pangyayari at talata', sources:'Mga sanggunian', drawing:'Buksan ang larawan, hakbang-hakbang', related:'Mga kaugnay na propesiya', messiah:'Mesiyas', nations:'Mga bansa', daniel:'Daniel', church:'Iglesia', revelation:'Apocalipsis', end:'Mga huling panahon' },
  ceb: { controls:'Mga koneksyon sa propesiya', search:'Pangitaa ang koneksyon', category:'Kategoriya', status:'Kahimtang', all:'Tanan', isolate:'Ipakita ang usa ka koneksyon', reset:'I-reset ang mga filter', interpretive:'Mga koneksyon nga adunay interpretasyon', original:'Orihinal nga propesiya', fulfilment:'Katumanan o gipaabot nga hitabo', significance:'Kahinungdanon sa Biblia', view:'Panglantaw sa pagtudlo · Fundamental Baptist', context:'May kalabotang mga hitabo ug bersikulo', sources:'Mga tinubdan', drawing:'Ablihi ang hulagway, matag lakang', related:'May kalabotang mga propesiya', messiah:'Mesiyas', nations:'Mga nasod', daniel:'Daniel', church:'Iglesia', revelation:'Pinadayag', end:'Kataposang mga panahon' }
};
const ct = key => CONNECTION_UI[LANG]?.[key] || CONNECTION_UI.en[key] || key;
const CONNECTION_CATEGORIES = new Set(['messiah','nations','daniel','church','revelation','end']);
function connectionMatches(p, categories = CONNECTION_CATEGORIES) {
  return categories.has(p.group);
}
function connectionTools() {
  return '<fieldset class="connection-categories"><legend class="sr">' + esc(ct('category')) + '</legend>' +
    Object.entries(GCOL).map(([key,color]) => '<label><input type="checkbox" data-connection-category="' + key + '"' +
      (CONNECTION_CATEGORIES.has(key) ? ' checked' : '') + '><i aria-hidden="true" style="background:' + color + '"></i>' + esc(ct(key)) + '</label>').join('') + '</fieldset>';
}
// Origin labels occupy their own rows below the curves, anchored to the actual given year.
// All coordinates are world pixels: panning subtracts the same offset from label and dot.
function connectionLabels(items, left, right, base, selected, maxWidth = 260) {
  const ends = [], out = [], lineHeight = 24;
  const room = Math.min(maxWidth, right - left - 22);
  if (room < 40) return out;
  for (const item of [...items].sort((a,b) => a.a - b.a || a.id.localeCompare(b.id))) {
    if (item.a < left || item.a > right) continue;
    const maxChars = Math.max(2, Math.floor((Math.min(room,Math.max(right-item.a-10,item.a-left-10)) - 12) / 8));
    const text = item.name.length > maxChars ? item.name.slice(0,maxChars - 1) + '…' : item.name;
    const w = text.length * 8 + 12;
    const x = item.a + 10 + w <= right ? item.a + 10 : item.a - 10 - w;
    const lo = Math.min(item.a - 12,x), hi = Math.max(item.a + 12,x + w);
    let row = ends.findIndex(end => end + 8 <= lo);
    if (row < 0) row = ends.length;
    ends[row] = hi;
    const y = base + 24 + row * lineHeight;
    out.push({ ...item, x, y, dotX:item.a, dotY:y - 4, row, text, box:[x,x+w,y-16,y+4] });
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
    '<h3>' + ct('related') + '</h3>' + relatedProphecies(p).map(q => '<button class="chip" data-act="pr:' + esc(q.id) + '">' + esc(pTitle(q)) + '</button>').join('') +
    '<a class="btn main" href="#/prophecy/' + esc(p.id) + '">' + ct('drawing') + '</a>';
}

// Compact groups use actual given-year positions in screen pixels. Nearby labels merge;
// their arcs and endpoint coordinates are never moved by grouping.
function compactConnectionGroups(items, left, right, base = 125, noun = 'prophecies') {
  const out = [], room = right - left - 8;
  if (room < 32) return out;
  const describe = g => {
    g.name = g.items.length === 1 ? g.items[0].name : g.items.length + ' ' + noun;
    const max = Math.max(2,Math.floor((Math.min(240,room)-16)/8));
    g.text = g.name.length > max ? g.name.slice(0,max-1) + '…' : g.name;
    g.w = g.text.length * 8 + 16;
    g.a = g.items[0].a;
    g.x = Math.max(left+4,Math.min(right-g.w-4,g.a+10));
    g.y = base + 32;
    g.box = [g.x,g.x+g.w,g.y-18,g.y+6];
    return g;
  };
  for (const item of [...items].filter(i => i.a >= left-1 && i.a <= right+1).sort((a,b) => a.a-b.a || a.id.localeCompare(b.id))) {
    let g = describe({items:[item]});
    while (out.length && out[out.length-1].box[1] + 8 > g.box[0]) {
      g = describe({items:[...out.pop().items,...g.items]});
    }
    out.push(g);
  }
  return out;
}
Object.assign(CONNECTION_UI.en,{prophecies:'prophecies',choose:'Choose a prophecy',close:'Close'});
Object.assign(CONNECTION_UI.tl,{prophecies:'propesiya',choose:'Pumili ng propesiya',close:'Isara'});
Object.assign(CONNECTION_UI.ceb,{prophecies:'propesiya',choose:'Pilia ang propesiya',close:'Sirad-i'});

let prophecyEventIndex;
function relatedProphecies(p) {
  if (!prophecyEventIndex) {
    prophecyEventIndex = new Map();
    for (const q of PROPHECIES) for (const step of q.steps) for (const link of step.at) {
      if (!link.e) continue;
      if (!prophecyEventIndex.has(link.e)) prophecyEventIndex.set(link.e,new Set());
      prophecyEventIndex.get(link.e).add(q);
    }
  }
  const related = new Set();
  for (const step of p.steps) for (const link of step.at) for (const q of prophecyEventIndex.get(link.e)||[]) if(q!==p)related.add(q);
  return [...related];
}
