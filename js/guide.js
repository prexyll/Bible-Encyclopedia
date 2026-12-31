// The key to the Timeline's shapes and lines. Loaded only when needed (SPEED.md).
const GUIDE = {
  en: {
    key: 'Timeline legend', tap: 'Tap anything on the Timeline to read about it, with its Bible verses.',
    sides: 'BC is on the left and AD on the right. The gold line with ✝ is the Cross.',
    pictures: 'The pictures at the top are the periods of Bible history. Tap one to look closer, and tap it again to go back.',
    icons: 'Icons', person: 'A prophet or servant of God', king: 'A king or ruler', years: 'The coloured line shows the years. Where two lines share the same years, the people lived at the same time',
    within: 'A broken line: somewhere in these years, but not all of them', nodate: 'Unknown date: the Bible gives none, so there is no line over the years',
    dates: 'How sure the dates are', exact: 'Years alone: an established date', about: 'With “c.”: an approximate date', differ: 'With “c.” and a broken frame: approximate, and writers differ',
    shapes: 'Shapes and marks', event: 'A historical event', disputed: 'Its date is disputed', book: 'A Bible book, over the years it tells about',
    pen: 'A writer of the early church', martyr: 'A martyr: someone killed for the faith',
    arcs: 'Prophecy lines', arc: 'From when a prophecy was given to when it is fulfilled', dashed: 'The part still to come', type: 'A picture (type): history that shows what is to come. It is not a prophecy', group: "A number such as +3: more entries are here than there is room to show. Tap it to see them all, or zoom in to spread them out.", ends: "A number with an arrow (+4 › or ‹ 2 ›): prophecy lines that end further on, or that run past both sides of the screen. Tap it to list them.", colours: 'The colour shows the subject:',
    groups: ['Messiah', 'Nations and Israel', 'Daniel', 'Church', 'Revelation', 'Last things'],
    rows: 'Rows', more: 'The Layers button has four switches, for Events, Bible Books, Prophets and Kings, and one for each row. A new Timeline starts with all four on and six rows: Prophecy, Bible, Prophets, Kings, Israel and Church.'
  },
  tl: {
    key: 'Gabay sa mga marka ng Timeline', tap: 'Pindutin ang kahit ano sa Timeline para mabasa ang tungkol dito at ang mga talata.',
    sides: 'Nasa kaliwa ang BC at nasa kanan ang AD. Ang gintong guhit na may ✝ ay ang Krus.',
    pictures: 'Ang mga larawan sa itaas ay ang mga panahon sa kasaysayan ng Biblia. Pindutin ang isa para lumapit, at pindutin ulit para bumalik.',
    icons: 'Mga icon', person: 'Isang propeta o lingkod ng Dios', king: 'Isang hari o pinuno', years: 'Ipinakikita ng may kulay na guhit ang mga taon. Kapag magkatapat ang dalawang guhit, magkasabay ang mga taong iyon',
    within: 'Putol-putol na guhit: sa loob ng mga taong ito, pero hindi lahat', nodate: 'Hindi alam ang petsa: walang ibinigay ang Biblia, kaya walang guhit sa mga taon',
    dates: 'Gaano katiyak ang mga petsa', exact: 'Mga taon lamang: tiyak na petsa', about: 'May “mga”: tinatayang petsa', differ: 'May “mga” at putol-putol na kuwadro: tinataya, at magkakaiba ang mga manunulat',
    shapes: 'Mga hugis at marka', event: 'Isang pangyayari sa kasaysayan', disputed: 'Pinagtatalunan ang petsa nito', book: 'Aklat ng Biblia, sa mga taong isinasalaysay nito',
    pen: 'Isang manunulat ng unang iglesia', martyr: 'Martir: pinatay dahil sa pananampalataya',
    arcs: 'Mga guhit ng propesiya', arc: 'Mula nang ibigay ang propesiya hanggang sa matupad ito', dashed: 'Ang bahaging mangyayari pa', type: 'Larawan (tipo): kasaysayan na nagpapakita ng darating. Hindi ito propesiya', group: "Bilang gaya ng +3: mas marami ang nandito kaysa sa kasya. Pindutin para makita ang lahat, o mag-zoom in para magkahiwa-hiwalay.", ends: "Bilang na may arrow (+4 › o ‹ 2 ›): mga guhit ng propesiya na natatapos pa sa dako roon, o lumalampas sa magkabilang gilid. Pindutin para mailista.", colours: 'Ipinakikita ng kulay ang paksa:',
    groups: ['Mesiyas', 'Mga bansa at Israel', 'Daniel', 'Iglesia', 'Apocalipsis', 'Mga huling bagay'],
    rows: 'Mga hanay', more: 'May apat na switch ang buton na Hanay: para sa mga pangyayari, mga aklat ng Biblia, mga propeta at mga hari. May switch din ang bawat hanay. Sa bagong Timeline, bukas ang apat, at anim ang hanay: Propesiya, Biblia, Mga propeta, Mga hari, Israel at Iglesia.'
  },
  ceb: {
    key: 'Giya sa mga timaan sa Timeline', tap: 'Pislita ang bisan unsa sa Timeline aron mabasa ang mahitungod niini ug ang mga bersikulo.',
    sides: 'Ang BC anaa sa wala ug ang AD anaa sa tuo. Ang bulawanong linya nga adunay ✝ mao ang Krus.',
    pictures: 'Ang mga hulagway sa ibabaw mao ang mga panahon sa kasaysayan sa Biblia. Pislita ang usa aron makita og duol, ug pislita pag-usab aron mobalik.',
    icons: 'Mga icon', person: 'Usa ka propeta o alagad sa Dios', king: 'Usa ka hari o magmamando', years: 'Ang linya nga may kolor nagpakita sa mga tuig. Kon magtapat ang duha ka linya, magdungan kadtong mga tawhana',
    within: 'Putol-putol nga linya: sulod niini nga mga tuig, apan dili tanan', nodate: 'Wala mahibaloi ang petsa: walay gihatag ang Biblia, busa walay linya sa mga tuig',
    dates: 'Unsa ka tino ang mga petsa', exact: 'Mga tuig lamang: tino nga petsa', about: 'May “mga”: banabana nga petsa', differ: 'May “mga” ug putol-putol nga kuwadro: banabana, ug nagkalahi ang mga magsusulat',
    shapes: 'Mga porma ug timaan', event: 'Usa ka panghitabo sa kasaysayan', disputed: 'Gilalisan ang petsa niini', book: 'Basahon sa Biblia, sa mga tuig nga gisaysay niini',
    pen: 'Usa ka magsusulat sa unang iglesia', martyr: 'Martir: gipatay tungod sa pagtuo',
    arcs: 'Mga linya sa propesiya', arc: 'Gikan sa paghatag sa propesiya hangtod sa pagkatuman niini', dashed: 'Ang bahin nga mahitabo pa', type: 'Hulagway (tipo): kasaysayan nga nagpakita sa umaabot. Dili kini propesiya', group: "Numero sama sa +3: mas daghan ang ania dinhi kay sa masulod. Pislita aron makita ang tanan, o i-zoom in aron magkalayo.", ends: "Numero nga may arrow (+4 › o ‹ 2 ›): mga linya sa propesiya nga matapos pa sa unahan, o milapas sa duha ka kilid. Pislita aron malista.", colours: 'Ang kolor nagpakita sa hilisgutan:',
    groups: ['Mesiyas', 'Mga nasod ug Israel', 'Daniel', 'Iglesia', 'Pinadayag', 'Kataposang mga butang'],
    rows: 'Mga laray', more: 'Adunay upat ka switch ang buton nga Laray: alang sa mga panghitabo, mga basahon sa Biblia, mga propeta ug mga hari. Adunay switch usab ang matag laray. Sa bag-ong Timeline, abli ang upat, ug unom ang laray: Propesiya, Biblia, Mga propeta, Mga hari, Israel ug Iglesia.'
  }
};
const guideWords = () => GUIDE[LANG] || GUIDE.en;

function timelineKey() {
  loadStyle('guide');
  const g = guideWords(), shape = inner => `<svg viewBox="0 0 44 24" width="44" height="24" aria-hidden="true">${inner}</svg>`;
  const pill = dash => shape(`<rect x="2" y="3" width="40" height="18" rx="9" fill="var(--panel)" stroke="var(--gold)" stroke-width="1.5"${dash ? ' stroke-dasharray="4 3"' : ''}/>`);
  const sign = c => shape(`<text x="22" y="18" text-anchor="middle" font-size="18" fill="var(--ink)">${c}</text>`);
  const curve = (dash = '') => shape(`<path d="M4 21 C4 2 40 2 40 21" fill="none" stroke="var(--pr-messiah)" stroke-width="2"${dash}/>`);
  const icon = kind => shape(`<g transform="translate(12 2) scale(1.7)">${tlIcon(kind, 0, 0)}</g>`);
  const bar = dash => shape(`<rect x="2" y="3" width="40" height="18" rx="4" fill="var(--panel)" stroke="var(--mut)" stroke-width="1.5"/><line x1="4" x2="40" y1="18" y2="18" stroke="#5fb3a1" stroke-width="4"${dash}/>`);
  const c = LANG === 'en' ? 'c. ' : 'mga ', years = (before, dash, text = '520 BC') => shape(`<rect x="1" y="3" width="42" height="18" rx="4" fill="var(--panel)" stroke="var(--mut)" stroke-width="1.5"${dash ? ' stroke-dasharray="4 3"' : ''}/><text x="22" y="15.5" text-anchor="middle" font-size="${before ? 8 : 9.5}" fill="var(--ink)">${before}${text}</text>`);
  const row = (mark, text) => `<li>${mark}<span>${text}</span></li>`;
  return `<div class="tlkey"><h2>${g.key}</h2><p>${g.tap}</p><p>${g.sides}</p><p>${g.pictures}</p>
    <h3>${g.icons}</h3><ul class="tlicons">${row(icon('ev'), g.event)}${row(icon('people'), g.person)}${row(icon('book'), g.book)}${row(icon('kings'), g.king)}</ul>
    <h3>${g.shapes}</h3><ul>${row(pill(true), g.disputed)}${row(bar(''), g.years)}${row(bar(' stroke-dasharray="5 4"'), g.within)}${row(sign('✎'), g.pen)}${row(sign('†'), g.martyr)}${row(sign('+3'), g.group)}</ul>
    <h3>${g.dates}</h3><ul>${row(years(''), g.exact)}${row(years(c), g.about)}${row(years(c, 1), g.differ)}${row(years('', 1, '?'), g.nodate)}</ul>
    <h3>${g.arcs}</h3><ul>${row(curve(), g.arc)}${row(curve(' stroke-dasharray="5 4"'), g.dashed)}${row(curve(' stroke-dasharray="1 5" stroke-linecap="round"'), g.type)}${row(sign('+4 ›'), g.ends)}</ul><p>${g.colours}</p><ul class="cols">${Object.keys(PGROUPS).map((k, i) => `<li><i style="background:var(--pr-${k})"></i><span>${g.groups[i]}</span></li>`).join('')}</ul>
    <h3>${g.rows}</h3><p>${g.more}</p></div>`;
}
