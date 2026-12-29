// The key to the Timeline's shapes and lines. Loaded only when needed (SPEED.md).
const GUIDE = {
  en: {
    key: 'Timeline legend', tap: 'Tap anything on the Timeline to read about it, with its Bible verses.',
    sides: 'BC is on the left and AD on the right. The gold line with ✝ is the Cross.',
    pictures: 'The pictures at the top are the periods of Bible history. Tap one to look closer, and tap it again to go back.',
    icons: 'Icons', person: 'A prophet or servant of God', king: 'A king or ruler', years: 'The coloured line shows the years. Where two lines share the same years, the people lived at the same time',
    within: 'A broken line: somewhere in these years, but not all of them', nodate: 'The Bible gives no date, so there is no line over the years',
    shapes: 'Shapes and marks', event: 'A historical event', disputed: 'Its date is disputed', book: 'A Bible book, over the years it tells about',
    pen: 'A writer, or about when a book was written', martyr: 'A martyr: someone killed for the faith',
    arcs: 'Prophecy lines', arc: 'From when a prophecy was given to when it is fulfilled', dashed: 'The part still to come', colours: 'The colour shows the subject:',
    groups: ['Messiah', 'Nations and Israel', 'Daniel', 'Church', 'Revelation', 'Last things'],
    rows: 'Rows', more: 'The Layers button shows or hides rows. A new Timeline starts with six: Prophecy, Bible, Prophets, Kings, Israel and Church.'
  },
  tl: {
    key: 'Gabay sa mga marka ng Timeline', tap: 'Pindutin ang kahit ano sa Timeline para mabasa ang tungkol dito at ang mga talata.',
    sides: 'Nasa kaliwa ang BC at nasa kanan ang AD. Ang gintong guhit na may ✝ ay ang Krus.',
    pictures: 'Ang mga larawan sa itaas ay ang mga panahon sa kasaysayan ng Biblia. Pindutin ang isa para lumapit, at pindutin ulit para bumalik.',
    icons: 'Mga icon', person: 'Isang propeta o lingkod ng Dios', king: 'Isang hari o pinuno', years: 'Ipinakikita ng may kulay na guhit ang mga taon. Kapag magkatapat ang dalawang guhit, magkasabay ang mga taong iyon',
    within: 'Putol-putol na guhit: sa loob ng mga taong ito, pero hindi lahat', nodate: 'Walang petsang ibinigay ang Biblia, kaya walang guhit sa mga taon',
    shapes: 'Mga hugis at marka', event: 'Isang pangyayari sa kasaysayan', disputed: 'Pinagtatalunan ang petsa nito', book: 'Aklat ng Biblia, sa mga taong isinasalaysay nito',
    pen: 'Isang manunulat, o kung kailan humigit-kumulang isinulat ang aklat', martyr: 'Martir: pinatay dahil sa pananampalataya',
    arcs: 'Mga guhit ng propesiya', arc: 'Mula nang ibigay ang propesiya hanggang sa matupad ito', dashed: 'Ang bahaging mangyayari pa', colours: 'Ipinakikita ng kulay ang paksa:',
    groups: ['Mesiyas', 'Mga bansa at Israel', 'Daniel', 'Iglesia', 'Apocalipsis', 'Mga huling bagay'],
    rows: 'Mga hanay', more: 'Ipinakikita o itinatago ng buton na Hanay ang mga hanay. Anim ang nasa bagong Timeline: Propesiya, Biblia, Mga propeta, Mga hari, Israel at Iglesia.'
  },
  ceb: {
    key: 'Giya sa mga timaan sa Timeline', tap: 'Pislita ang bisan unsa sa Timeline aron mabasa ang mahitungod niini ug ang mga bersikulo.',
    sides: 'Ang BC anaa sa wala ug ang AD anaa sa tuo. Ang bulawanong linya nga adunay ✝ mao ang Krus.',
    pictures: 'Ang mga hulagway sa ibabaw mao ang mga panahon sa kasaysayan sa Biblia. Pislita ang usa aron makita og duol, ug pislita pag-usab aron mobalik.',
    icons: 'Mga icon', person: 'Usa ka propeta o alagad sa Dios', king: 'Usa ka hari o magmamando', years: 'Ang linya nga may kolor nagpakita sa mga tuig. Kon magtapat ang duha ka linya, magdungan kadtong mga tawhana',
    within: 'Putol-putol nga linya: sulod niini nga mga tuig, apan dili tanan', nodate: 'Walay petsa nga gihatag ang Biblia, busa walay linya sa mga tuig',
    shapes: 'Mga porma ug timaan', event: 'Usa ka panghitabo sa kasaysayan', disputed: 'Gilalisan ang petsa niini', book: 'Basahon sa Biblia, sa mga tuig nga gisaysay niini',
    pen: 'Usa ka magsusulat, o kon kanus-a mga gisulat ang basahon', martyr: 'Martir: gipatay tungod sa pagtuo',
    arcs: 'Mga linya sa propesiya', arc: 'Gikan sa paghatag sa propesiya hangtod sa pagkatuman niini', dashed: 'Ang bahin nga mahitabo pa', colours: 'Ang kolor nagpakita sa hilisgutan:',
    groups: ['Mesiyas', 'Mga nasod ug Israel', 'Daniel', 'Iglesia', 'Pinadayag', 'Kataposang mga butang'],
    rows: 'Mga laray', more: 'Ang buton nga Laray mopakita o motago sa mga laray. Unom ang anaa sa bag-ong Timeline: Propesiya, Biblia, Mga propeta, Mga hari, Israel ug Iglesia.'
  }
};
const guideWords = () => GUIDE[LANG] || GUIDE.en;

function timelineKey() {
  loadStyle('guide');
  const g = guideWords(), shape = inner => `<svg viewBox="0 0 44 24" width="44" height="24" aria-hidden="true">${inner}</svg>`;
  const pill = dash => shape(`<rect x="2" y="3" width="40" height="18" rx="9" fill="var(--panel)" stroke="var(--gold)" stroke-width="1.5"${dash ? ' stroke-dasharray="4 3"' : ''}/>`);
  const sign = c => shape(`<text x="22" y="18" text-anchor="middle" font-size="18" fill="var(--ink)">${c}</text>`);
  const curve = dash => shape(`<path d="M4 21 C4 2 40 2 40 21" fill="none" stroke="var(--pr-messiah)" stroke-width="2"${dash ? ' stroke-dasharray="5 4"' : ''}/>`);
  const icon = kind => shape(`<g transform="translate(12 2) scale(1.7)">${tlIcon(kind, 0, 0)}</g>`);
  const bar = dash => shape(`<rect x="2" y="3" width="40" height="18" rx="4" fill="var(--panel)" stroke="var(--mut)" stroke-width="1.5"/><line x1="4" x2="40" y1="18" y2="18" stroke="#5fb3a1" stroke-width="4"${dash}/>`);
  const row = (mark, text) => `<li>${mark}<span>${text}</span></li>`;
  return `<div class="tlkey"><h2>${g.key}</h2><p>${g.tap}</p><p>${g.sides}</p><p>${g.pictures}</p>
    <h3>${g.icons}</h3><ul class="tlicons">${row(icon('ev'), g.event)}${row(icon('people'), g.person)}${row(icon('book'), g.book)}${row(icon('kings'), g.king)}</ul>
    <h3>${g.shapes}</h3><ul>${row(pill(true), g.disputed)}${row(bar(''), g.years)}${row(bar(' stroke-dasharray="5 4"'), g.within)}${row(shape('<rect x="2" y="3" width="40" height="18" rx="4" fill="var(--panel)" stroke="var(--mut)" stroke-width="1.5" stroke-dasharray="4 3"/>'), g.nodate)}${row(sign('✎'), g.pen)}${row(sign('†'), g.martyr)}</ul>
    <h3>${g.arcs}</h3><ul>${row(curve(), g.arc)}${row(curve(true), g.dashed)}</ul><p>${g.colours}</p><ul class="cols">${Object.keys(PGROUPS).map((k, i) => `<li><i style="background:var(--pr-${k})"></i><span>${g.groups[i]}</span></li>`).join('')}</ul>
    <h3>${g.rows}</h3><p>${g.more}</p></div>`;
}
