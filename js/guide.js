// The first-open welcome and the key to the Timeline's shapes and lines. Loaded only when needed (SPEED.md).
const GUIDE = {
  en: {
    about: 'A Bible study app for the church and the home. Read the Bible, study what it teaches, see history and prophecy on one timeline, and show lessons on a screen. Once it has finished downloading, it also works without the internet.',
    start: 'Where would you like to start?', later: 'You can open any of these later from the menu.',
    bible: ['Bible', 'Read the Bible and search it'], study: ['Study', 'Lessons, words and doctrine'],
    time: ['Timeline', 'History and prophecy, Genesis to Revelation'], control: ['Presentation', 'Show verses, lessons and hymns on a screen'],
    key: 'Timeline legend', tap: 'Tap anything on the Timeline to read about it, with its Bible verses.',
    sides: 'BC is on the left and AD on the right. The gold line with ✝ is the Cross.',
    pictures: 'The pictures at the top are the periods of Bible history. Tap one to look closer, and tap it again to go back.',
    shapes: 'Shapes', event: 'Something that happened', disputed: 'Its date is disputed', book: 'A Bible book, over the years it tells about',
    pen: 'A writer, or about when a book was written', martyr: 'A martyr: someone killed for the faith',
    arcs: 'Prophecy lines', arc: 'From when a prophecy was given to when it is fulfilled', dashed: 'The part still to come', colours: 'The colour shows the subject:',
    groups: ['Messiah', 'Nations and Israel', 'Daniel', 'Church', 'Revelation', 'Last things'],
    rows: 'Rows', more: 'The Layers button shows or hides rows. A new Timeline starts with four: Bible, Prophecy, Israel and Church.'
  },
  tl: {
    about: 'App sa pag-aaral ng Biblia para sa iglesia at sa tahanan. Basahin ang Biblia, pag-aralan ang itinuturo nito, tingnan ang kasaysayan at propesiya sa iisang timeline, at ipakita ang mga aralin sa screen. Kapag tapos na itong mag-download, gumagana rin ito kahit walang internet.',
    start: 'Saan mo gustong magsimula?', later: 'Mabubuksan mo rin ang mga ito kahit kailan mula sa menu.',
    bible: ['Biblia', 'Basahin at saliksikin ang Biblia'], study: ['Pag-aaral', 'Mga aralin, salita at doktrina'],
    time: ['Timeline', 'Kasaysayan at propesiya, Genesis hanggang Apocalipsis'], control: ['Presentasyon', 'Ipakita sa screen ang mga talata, aralin at himno'],
    key: 'Gabay sa mga marka ng Timeline', tap: 'Pindutin ang kahit ano sa Timeline para mabasa ang tungkol dito at ang mga talata.',
    sides: 'Nasa kaliwa ang BC at nasa kanan ang AD. Ang gintong guhit na may ✝ ay ang Krus.',
    pictures: 'Ang mga larawan sa itaas ay ang mga panahon sa kasaysayan ng Biblia. Pindutin ang isa para lumapit, at pindutin ulit para bumalik.',
    shapes: 'Mga hugis', event: 'Isang pangyayari', disputed: 'Pinagtatalunan ang petsa nito', book: 'Aklat ng Biblia, sa mga taong isinasalaysay nito',
    pen: 'Isang manunulat, o kung kailan humigit-kumulang isinulat ang aklat', martyr: 'Martir: pinatay dahil sa pananampalataya',
    arcs: 'Mga guhit ng propesiya', arc: 'Mula nang ibigay ang propesiya hanggang sa matupad ito', dashed: 'Ang bahaging mangyayari pa', colours: 'Ipinakikita ng kulay ang paksa:',
    groups: ['Mesiyas', 'Mga bansa at Israel', 'Daniel', 'Iglesia', 'Apocalipsis', 'Mga huling bagay'],
    rows: 'Mga hanay', more: 'Ipinakikita o itinatago ng buton na Mga Hanay ang mga hanay. Apat ang nasa bagong Timeline: Biblia, Propesiya, Israel at Iglesia.'
  },
  ceb: {
    about: 'App sa pagtuon sa Biblia alang sa iglesia ug sa panimalay. Basaha ang Biblia, tun-i ang gitudlo niini, tan-awa ang kasaysayan ug propesiya sa usa ka timeline, ug ipakita ang mga leksyon sa screen. Kon nahuman na kini og download, molihok usab kini bisan walay internet.',
    start: 'Asa nimo gustong magsugod?', later: 'Maablihan usab nimo kini bisan kanus-a gikan sa menu.',
    bible: ['Biblia', 'Basaha ug pangitaa ang Biblia'], study: ['Pagtuon', 'Mga leksyon, pulong ug doktrina'],
    time: ['Timeline', 'Kasaysayan ug propesiya, Genesis hangtod Pinadayag'], control: ['Presentasyon', 'Ipakita sa screen ang mga bersikulo, leksyon ug himno'],
    key: 'Giya sa mga timaan sa Timeline', tap: 'Pislita ang bisan unsa sa Timeline aron mabasa ang mahitungod niini ug ang mga bersikulo.',
    sides: 'Ang BC anaa sa wala ug ang AD anaa sa tuo. Ang bulawanong linya nga adunay ✝ mao ang Krus.',
    pictures: 'Ang mga hulagway sa ibabaw mao ang mga panahon sa kasaysayan sa Biblia. Pislita ang usa aron makita og duol, ug pislita pag-usab aron mobalik.',
    shapes: 'Mga porma', event: 'Usa ka panghitabo', disputed: 'Gilalisan ang petsa niini', book: 'Basahon sa Biblia, sa mga tuig nga gisaysay niini',
    pen: 'Usa ka magsusulat, o kon kanus-a mga gisulat ang basahon', martyr: 'Martir: gipatay tungod sa pagtuo',
    arcs: 'Mga linya sa propesiya', arc: 'Gikan sa paghatag sa propesiya hangtod sa pagkatuman niini', dashed: 'Ang bahin nga mahitabo pa', colours: 'Ang kolor nagpakita sa hilisgutan:',
    groups: ['Mesiyas', 'Mga nasod ug Israel', 'Daniel', 'Iglesia', 'Pinadayag', 'Kataposang mga butang'],
    rows: 'Mga laray', more: 'Ang buton nga Mga Laray mopakita o motago sa mga laray. Upat ang anaa sa bag-ong Timeline: Biblia, Propesiya, Israel ug Iglesia.'
  }
};
const guideWords = () => GUIDE[LANG] || GUIDE.en;

function viewWelcome(el) {
  loadStyle('guide');
  const g = guideWords(), card = (k, href) => `<a class="startb" href="${href}"><b>${g[k][0]}</b><span>${g[k][1]}</span></a>`;
  el.innerHTML = `<div class="page welcome"><h1>Foundation of Truth</h1><p class="motto">Biblical Truth — Rightly Divided</p><p>${g.about}</p>
    <h2>${g.start}</h2><div class="starts">${card('bible', '#/bible')}${card('study', '#/study')}${card('time', '#/time')}${card('control', '#/control')}</div><p class="hint">${g.later}</p></div>`;
  // Seen once the reader goes somewhere else. Changing the language or an update draws this page again.
  return () => { if (location.hash) store.set('be-welcomed', true); };
}

function timelineKey() {
  loadStyle('guide');
  const g = guideWords(), shape = inner => `<svg viewBox="0 0 44 24" width="44" height="24" aria-hidden="true">${inner}</svg>`;
  const pill = dash => shape(`<rect x="2" y="3" width="40" height="18" rx="9" fill="#2f3723" stroke="var(--gold)" stroke-width="1.5"${dash ? ' stroke-dasharray="4 3"' : ''}/>`);
  const sign = c => shape(`<text x="22" y="18" text-anchor="middle" font-size="18" fill="var(--ink)">${c}</text>`);
  const curve = dash => shape(`<path d="M4 21 C4 2 40 2 40 21" fill="none" stroke="var(--pr-messiah)" stroke-width="2"${dash ? ' stroke-dasharray="5 4"' : ''}/>`);
  const row = (mark, text) => `<li>${mark}<span>${text}</span></li>`;
  return `<div class="tlkey"><h2>${g.key}</h2><p>${g.tap}</p><p>${g.sides}</p><p>${g.pictures}</p>
    <h3>${g.shapes}</h3><ul>${row(pill(), g.event)}${row(pill(true), g.disputed)}${row(shape('<rect x="2" y="4" width="40" height="16" rx="3" fill="#d9b24c"/>'), g.book)}${row(sign('✎'), g.pen)}${row(sign('†'), g.martyr)}</ul>
    <h3>${g.arcs}</h3><ul>${row(curve(), g.arc)}${row(curve(true), g.dashed)}</ul><p>${g.colours}</p><ul class="cols">${Object.keys(PGROUPS).map((k, i) => `<li><i style="background:var(--pr-${k})"></i><span>${g.groups[i]}</span></li>`).join('')}</ul>
    <h3>${g.rows}</h3><p>${g.more}</p></div>`;
}
