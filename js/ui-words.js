// Interface words in Tagalog and Cebuano: controls, buttons, headings, labels and menus. Loaded only for those two
// languages (SPEED.md). Scripture, hymn lyrics and lesson text are never translated here: only a label that matches a
// whole line of this list changes.  'English': ['Tagalog', 'Cebuano']
const UI_LIST = {
  'Language': ['Wika', 'Pinulongan'], 'Color theme': ['Kulay ng tema', 'Kolor sa tema'], 'Color themes': ['Mga kulay ng tema', 'Mga kolor sa tema'],
  'Go back to the last page': ['Bumalik sa huling pahina', 'Balik sa miaging panid'], 'Back': ['Bumalik', 'Balik'], '← Back': ['← Bumalik', '← Balik'], 'Details': ['Detalye', 'Detalye'], 'Close details': ['Isara ang detalye', 'Sirad-i ang detalye'],
  'Presentation': ['Presentasyon', 'Presentasyon'], 'Hymnal': ['Himnaryo', 'Himnaryo'],
  // The six menus and Study groups (2026-12-27)
  'Start Here': ['Magsimula Dito', 'Sugdi Dinhi'],
  'Lessons and Doctrine': ['Mga Aralin at Doktrina', 'Mga Leksiyon ug Doktrina'],
  'History': ['Kasaysayan', 'Kasaysayan'],
  'Calendar and Time': ['Kalendaryo at Panahon', 'Kalendaryo ug Panahon'],
  'Prophecies and their fulfilment': ['Mga propesiya at ang katuparan nito', 'Mga propesiya ug ang ilang katumanan'], 'Places and journeys of the Bible': ['Mga lugar at paglalakbay sa Biblia', 'Mga dapit ug panaw sa Biblia'], 'The 7 dispensations': ['Ang 7 dispensasyon', 'Ang 7 ka dispensasyon'], 'From Innocence to the Kingdom, with drawings.': ['Mula sa Kawalang-sala hanggang sa Kaharian, may mga drawing.', 'Gikan sa Pagkawalay-sala hangtod sa Gingharian, uban ang mga drowing.'], 'All the last-day events on one chart.': ['Lahat ng pangyayari sa huling araw sa iisang tsart.', 'Tanang panghitabo sa kataposang adlaw sa usa ka tsart.'], 'Gospel Chronology': ['Pagkakatugma ng mga Ebanghelyo', 'Pagtakdo sa mga Ebanghelyo'], 'Matthew · Mark · Luke · John · Acts': ['Mateo · Marcos · Lucas · Juan · Mga Gawa', 'Mateo · Marcos · Lucas · Juan · Mga Buhat'], '52-week Bible reading': ['52 linggong pagbasa ng Biblia', '52 ka semana nga pagbasa sa Biblia'], 'A daily reading schedule for one year.': ['Araw-araw na iskedyul ng pagbasa sa loob ng isang taon.', 'Adlaw-adlaw nga iskedyul sa pagbasa sulod sa usa ka tuig.'], 'Writer, date, outline and key verses of all 66 books.': ['Manunulat, petsa, balangkas at mahahalagang talata ng 66 na aklat.', 'Magsusulat, petsa, balangkas ug importanteng bersikulo sa 66 ka basahon.'], 'Cross references': ['Ugnayan', 'Koneksyon'], 'See how verses across the Bible connect.': ['Tingnan kung paano magkakaugnay ang mga talata sa Biblia.', 'Tan-awa kon giunsa pagkadugtong ang mga bersikulo sa Biblia.'], 'Look Up': ['Sanggunian', 'Reperensiya'],
  'New Believers Course': ['Kurso para sa Bagong Mananampalataya', 'Kurso alang sa Bag-ong Magtutuo'],
  // The Study page and the Seven Feasts lesson (2026-12-29)
  'Seven Scripture-based Gospel paths': ['Pitong paraan ng Ebanghelyo mula sa Kasulatan', 'Pito ka paagi sa Ebanghelyo gikan sa Kasulatan'],
  'Five Things to Know to Be Saved': ['Limang Bagay na Dapat Malaman Upang Maligtas', 'Lima ka Butang nga Angay Mahibaloan Aron Maluwas'], 'Sin, Death, Judgment, Hell and Heaven': ['Kasalanan, Kamatayan, Paghuhukom, Impiyerno at Langit', 'Sala, Kamatayon, Paghukom, Impiyerno ug Langit'],
  'How to Know You Are Saved': ['Paano Malalaman na Ikaw ay Ligtas', 'Unsaon Pagkahibalo nga Luwas Ka'], 'What the Bible says about assurance': ['Ang sinasabi ng Biblia tungkol sa katiyakan', 'Ang giingon sa Biblia mahitungod sa kasigurohan'],
  'Why We Can Trust the Bible': ['Bakit Mapagkakatiwalaan ang Biblia', 'Nganong Kasaligan ang Biblia'], 'The first Bible lesson': ['Ang unang aralin sa Biblia', 'Ang unang leksiyon sa Biblia'],
  'Biblical Prayer': ['Panalangin Ayon sa Biblia', 'Pag-ampo Sumala sa Biblia'], 'The DON’Ts and DO’s of prayer': ['Ang mga hindi dapat at dapat gawin sa panalangin', 'Ang dili angay ug angay buhaton sa pag-ampo'],
  'From Genesis to Revelation in 16 parts': ['Mula Genesis hanggang Apocalipsis sa 16 na bahagi', 'Gikan sa Genesis hangtod sa Pinadayag sa 16 ka bahin'],
  'The Seven Feasts of Israel': ['Ang Pitong Kapistahan ng Israel', 'Ang Pito ka Pista sa Israel'], 'Leviticus 23 — Jesus Christ revealed': ['Levitico 23 — Si Jesucristo ay ipinahayag', 'Levitico 23 — Si Jesukristo gipadayag'],
  'Daniel’s Seventy Weeks': ['Ang Pitumpung Linggo ni Daniel', 'Ang Kapitoan ka Semana ni Daniel'], 'Daniel 9:24–27 · Complete study': ['Daniel 9:24–27 · Buong pag-aaral', 'Daniel 9:24–27 · Tibuok nga pagtuon'],
  'Related studies': ['Kaugnay na mga pag-aaral', 'May kalabotan nga mga pagtuon'], 'See the feasts drawn as prophecy': ['Tingnan ang mga kapistahan bilang propesiya', 'Tan-awa ang mga pista ingon nga propesiya'], 'Feasts of the Jewish year': ['Mga kapistahan sa taon ng mga Judio', 'Mga pista sa tuig sa mga Judio'],
  '14 steps for new Christians': ['14 na hakbang para sa bagong Kristiyano', '14 ka lakang alang sa bag-ong Kristohanon'],
  'By Bible book and topic': ['Ayon sa aklat ng Biblia at paksa', 'Sumala sa basahon sa Biblia ug hilisgutan'],
  'Two lines of Bible text': ['Dalawang linya ng teksto ng Biblia', 'Duha ka linya sa teksto sa Biblia'],
  'Where your Bible came from': ['Saan nagmula ang iyong Biblia', 'Diin gikan ang imong Biblia'],
  'The Baptist trail chart': ['Tsart ng landas ng mga Baptist', 'Tsart sa agianan sa mga Baptist'],
  'Churches through the centuries': ['Mga iglesia sa paglipas ng mga siglo', 'Mga iglesia latas sa mga siglo'],
  'Calendar and feasts': ['Kalendaryo at mga pista', 'Kalendaryo ug mga pista'],
  'For teachers and preachers': ['Para sa mga guro at mangangaral', 'Alang sa mga magtutudlo ug magwawali'],
  'Read': ['Basahin', 'Basaha'],
  'Bible survey': ['Pangkalahatang Pag-aaral ng Biblia', 'Kinatibuk-ang Pagtuon sa Biblia'],
  'Gospel harmony': ['Pagkakatugma ng Ebanghelyo', 'Panag-uyon sa Ebanghelyo'],
  '52-week reading': ['52-linggong pagbasa', '52-ka-semana nga pagbasa'],
  '7 dispensations': ['7 dispensasyon', '7 ka dispensasyon'],
  
  
  // Timeline
  'Timeline from Genesis to Revelation': ['Timeline mula Genesis hanggang Apocalipsis', 'Timeline gikan sa Genesis hangtod Pinadayag'],
  'Bible story': ['Salaysay', 'Istorya'], 'Map': ['Mapa', 'Mapa'], 'Scale': ['Sukat', 'Sukod'], 'Even eras': ['Pantay', 'Parehas'], 'True years': ['Tunay', 'Tinuod'], // short: they must fit a phone's toolbar
  'Year of the Cross': ['Taon ng Krus', 'Tuig sa Krus'], 'Cross AD 33': ['Krus AD 33', 'Krus AD 33'], 'Layers': ['Hanay', 'Laray'], 'Legend': ['Gabay', 'Giya'], 'Timeline legend': ['Gabay sa Timeline', 'Giya sa Timeline'],
  'Zoom out': ['Liitan ang tanaw', 'Gamyi ang panan-aw'], 'Zoom in': ['Lakihan ang tanaw', 'Dakoa ang panan-aw'], 'Reset': ['I-reset', 'I-reset'], 'Back to the starting view': ['Bumalik sa simulang tanaw', 'Balik sa sinugdanang panan-aw'],
  'Timeline. Arrow keys move, plus and minus zoom.': ['Timeline. Gumagalaw sa mga arrow key; lumalaki at lumiliit sa plus at minus.', 'Timeline. Molihok sa mga arrow key; modako ug mogamay sa plus ug minus.'],
  'Move left': ['Umusog pakaliwa', 'Balhin sa wala'], 'Move right': ['Umusog pakanan', 'Balhin sa tuo'], 'List all 66 books': ['Ilista ang 66 na aklat', 'Ilista ang 66 ka basahon'],
  'Dispensations': ['Dispensasyon', 'Dispensasyon'], 'Prophecy': ['Propesiya', 'Propesiya'], 'Bible': ['Biblia', 'Biblia'], 'Nations': ['Mga Bansa', 'Mga Nasod'], 'Israel': ['Israel', 'Israel'], 'Church': ['Iglesia', 'Iglesia'],
  'Show': ['Ipakita', 'Ipakita'], 'Rows': ['Mga hanay', 'Mga laray'], 'Events': ['Mga pangyayari', 'Mga panghitabo'], 'Bible Books': ['Mga aklat ng Biblia', 'Mga basahon sa Biblia'], 'Prophets': ['Mga propeta', 'Mga propeta'],
  'Baptist trail': ['Landas ng mga Baptist', 'Agianan sa mga Baptist'], 'Our Bible': ['Ang ating Biblia', 'Atong Biblia'], 'World': ['Mundo', 'Kalibotan'], 'Unseen world': ['Di-nakikitang mundo', 'Dili makita nga kalibotan'],
  'Creation · Patriarchs': ['Paglalang · Mga Patriarka', 'Paglalang · Mga Patriarka'], 'Exodus · Judges': ['Exodo · Mga Hukom', 'Paggawas · Mga Maghuhukom'], 'Kings': ['Mga Hari', 'Mga Hari'], 'Exile · Return': ['Pagkabihag · Pagbalik', 'Pagkabihag · Pagbalik'],
  'Silence Years': ['Mga Taon ng Katahimikan', 'Mga Tuig sa Kahilom'], 'Church · Martyrs': ['Iglesia · Mga Martir', 'Iglesia · Mga Martir'], 'Canon · Empire': ['Kanon · Imperyo', 'Kanon · Imperyo'], 'Dark Ages': ['Madilim na Panahon', 'Mangitngit nga Panahon'],
  'Reformation · Modern': ['Repormasyon · Makabago', 'Repormasyon · Moderno'], 'Rapture': ['Pag-agaw', 'Pagsakgaw'], 'Tribulation · 7 years': ['Kapighatian · 7 taon', 'Kalisdanan · 7 ka tuig'], 'Millennium · 1,000 years': ['Milenyo · 1,000 taon', 'Milenyo · 1,000 ka tuig'], 'Eternity': ['Walang Hanggan', 'Kahangtoran'],
  // Prophecy
  'All': ['Lahat', 'Tanan'], 'Any status': ['Anumang kalagayan', 'Bisan unsang kahimtang'], 'Messiah': ['Mesiyas', 'Mesiyas'], 'Nations and Israel': ['Mga Bansa at Israel', 'Mga Nasod ug Israel'], 'Revelation': ['Apocalipsis', 'Pinadayag'], 'Last things': ['Mga huling bagay', 'Kataposang mga butang'],
  'Whole picture': ['Buong larawan', 'Tibuok hulagway'], 'How this is understood': ['Paano ito nauunawaan', 'Giunsa kini pagsabot'], 'End times chart': ['Tsart ng huling panahon', 'Tsart sa kataposang panahon'],
  // Bible, links and search
  'All 66 books': ['Lahat ng 66 na aklat', 'Tanang 66 ka basahon'], 'All 66': ['Lahat', 'Tanan'], 'Bible translation': ['Salin ng Biblia', 'Hubad sa Biblia'], 'Bible text': ['Teksto ng Biblia', 'Teksto sa Biblia'], 'Book': ['Aklat', 'Basahon'], 'Chapter': ['Kabanata', 'Kapitulo'], 'Verse': ['Talata', 'Bersikulo'],
  'Try again': ['Subukang muli', 'Sulayi pag-usab'], 'Retry': ['Subukang muli', 'Sulayi pag-usab'],
  'This book could not be loaded. Check your internet connection and try again.': ['Hindi ma-load ang aklat na ito. Tingnan ang iyong internet at subukang muli.', 'Dili ma-load kining basahona. Susiha ang imong internet ug sulayi pag-usab.'],
  'How the whole Bible connects': ['Paano magkakaugnay ang buong Biblia', 'Giunsa pagkadugtong ang tibuok Biblia'], 'Show one book’s links': ['Ipakita ang ugnayan ng isang aklat', 'Ipakita ang koneksyon sa usa ka basahon'], "Show one book's links": ['Ipakita ang ugnayan ng isang aklat', 'Ipakita ang koneksyon sa usa ka basahon'], 'Show all books': ['Ipakita ang lahat ng aklat', 'Ipakita ang tanang basahon'],
  'Type a verse, like Daniel 9:24': ['Mag-type ng talata, gaya ng Daniel 9:24', 'I-type ang bersikulo, sama sa Daniel 9:24'],
  'Whole Bible': ['Buong Biblia', 'Tibuok Biblia'], 'Old Testament': ['Lumang Tipan', 'Daang Tugon'], 'New Testament': ['Bagong Tipan', 'Bag-ong Tugon'],
  // Maps, story and study menus
  'Bible map': ['Mapa ng Biblia', 'Mapa sa Biblia'], 'Search the maps': ['Hanapin sa mga mapa', 'Pangitaa sa mga mapa'], 'Full screen map': ['Buong screen na mapa', 'Tibuok screen nga mapa'],
  'Search maps: event, place, person or verse': ['Hanapin: pangyayari, lugar, tao o talata', 'Pangitaa: panghitabo, dapit, tawo o bersikulo'],
  'Go to a part': ['Pumunta sa bahagi', 'Adto sa bahin'], 'Read it in': ['Basahin sa', 'Basaha sa'], 'Other books of this time': ['Iba pang aklat ng panahong ito', 'Ubang basahon niining panahona'], 'Letters written in this time': ['Mga sulat na isinulat sa panahong ito', 'Mga sulat nga gisulat niining panahona'], 'What happened': ['Ang nangyari', 'Ang nahitabo'],
  'The Bible story in order': ['Ang salaysay ng Biblia ayon sa pagkakasunod', 'Ang istorya sa Biblia sumala sa pagkasunodsunod'],
  'Study and tools': ['Pag-aaral at mga kagamitan', 'Pagtuon ug mga himan'], 'Calendar': ['Kalendaryo', 'Kalendaryo'], 'Study': ['Pag-aaral', 'Pagtuon'], 'Bible study': ['Pag-aaral ng Biblia', 'Pagtuon sa Biblia'],
  'History and chronology': ['Kasaysayan at kronolohiya', 'Kasaysayan ug kronolohiya'], 'Reading and reference': ['Pagbasa at sanggunian', 'Pagbasa ug reperensiya'], 'Calendars and Biblical Time': ['Mga kalendaryo at panahon sa Biblia', 'Mga kalendaryo ug panahon sa Biblia'], 'Back to Study': ['Bumalik sa Pag-aaral', 'Balik sa Pagtuon'],
  'Related in the encyclopedia': ['Kaugnay sa ensiklopedya', 'May kalabotan sa ensiklopedya'], 'Good to know': ['Mabuting malaman', 'Maayong mahibaloan'], 'Teaching view': ['Pananaw sa pagtuturo', 'Panan-aw sa pagtudlo'],
  'Year': ['Taon', 'Tuig'], 'Written in': ['Isinulat noong', 'Gisulat sa'], 'Count years': ['Bilangin ang mga taon', 'Ihapa ang mga tuig'], 'To': ['Hanggang', 'Ngadto'],
  // The end-times chart's own buttons and headings
  'First coming and church age': ['Unang pagdating at panahon ng iglesia', 'Unang pag-anhi ug panahon sa iglesia'], 'Seven years of Tribulation': ['Pitong taon ng Kapighatian', 'Pito ka tuig sa Kalisdanan'], 'Christ comes and reigns': ['Darating si Cristo at maghahari', 'Moanhi si Cristo ug maghari'], 'For ever': ['Magpakailanman', 'Hangtod sa kahangtoran'],
  'From the Rapture to the Kingdom': ['Mula sa Pag-agaw hanggang sa Kaharian', 'Gikan sa Pagsakgaw ngadto sa Gingharian'], 'Full chart, from Babylon to eternity': ['Buong tsart, mula Babilonya hanggang walang hanggan', 'Tibuok tsart, gikan Babilonia hangtod sa kahangtoran'],
  'What the Bible says': ['Ang sinasabi ng Biblia', 'Ang giingon sa Biblia'], 'How this chart reads it': ['Paano ito binabasa ng tsart', 'Giunsa kini pagbasa sa tsart']
};
// Labels with a number or a name in them.
const UI_PATTERNS = [
  [/^(\d+) more$/, n => [`${n} pa`, `${n} pa`]],
  [/^Go to (.+)$/, (name, say) => [`Pumunta sa ${say(name)}`, `Adto sa ${say(name)}`]],
  [/^Zoom to (.+)$/, (name, say) => [`Lumapit sa ${say(name)}`, `Duol sa ${say(name)}`]],
  [/^(\d+) of (\d+) drawings$/, (a, say, b) => [`${a} sa ${b} na drawing`, `${a} sa ${b} ka drowing`]],
  [/^(Old|New) Testament \((\d+)\)$/, (which, say, n) => [`${say(which + ' Testament')} (${n})`, `${say(which + ' Testament')} (${n})`]],
  [/^(History|People and places|Hebrew and Greek|Terms|Related studies) \((\d+)\)$/, (name, say, n) => {
    const w = { History: ['Kasaysayan', 'Kasaysayan'], 'People and places': ['Mga tao at lugar', 'Mga tawo ug dapit'], 'Hebrew and Greek': ['Hebreo at Griyego', 'Hebreo ug Griyego'], Terms: ['Mga termino', 'Mga termino'], 'Related studies': ['Kaugnay na pag-aaral', 'May kalabotan nga pagtuon'] }[name];
    return [`${w[0]} (${n})`, `${w[1]} (${n})`];
  }]
];
uiWord = s => { // from here ceb() in js/ceb.js knows these words too
  const at = ({ tl: 0, ceb: 1 })[LANG]; if (at === undefined) return '';
  if (UI_LIST[s]) return UI_LIST[s][at];
  for (const [re, make] of UI_PATTERNS) { const m = re.exec(s); if (m) return make(m[1], x => uiWord(x) || x, m[2])[at]; }
  return '';
};

// The labels written straight into the pages are changed where they appear. The English words are remembered, so
// that changing the language again starts from them. Never inside verses, lesson text, hymns or the drawings.
const UI_SKIP = 'svg, [translate="no"], [data-verse], .vrow, .sv, .jl-item, .jl-row, script, style, textarea';
const UI_OFF = /^#\/(hymnal|control|print)/; // hymn words and what goes on the screen are left as written
const uiSaid = new WeakMap(), UI_ATTRS = ['aria-label', 'title', 'placeholder'];
function uiSay(node, key, now, set) {
  let saved = uiSaid.get(node);
  const was = saved?.[key], english = was && was.shown === now ? was.english : now, trimmed = english.trim();
  const word = trimmed && uiWord(trimmed), shown = word ? english.replace(trimmed, () => word) : english;
  if (shown === now) return;
  if (!saved) uiSaid.set(node, saved = {});
  saved[key] = { english, shown };
  set(shown);
}
function uiTranslate(root) {
  const el = root.nodeType === 3 ? root.parentElement : root;
  if (!el || el.closest(UI_SKIP)) return;
  const text = node => uiSay(node, 'text', node.nodeValue, v => { node.nodeValue = v; });
  if (root.nodeType === 3) return text(root);
  for (const e of [root, ...root.querySelectorAll('*')]) {
    if (e.closest(UI_SKIP)) continue;
    for (const a of UI_ATTRS) if (e.hasAttribute(a)) uiSay(e, a, e.getAttribute(a), v => e.setAttribute(a, v));
    for (const n of e.childNodes) if (n.nodeType === 3) text(n);
  }
}
const uiAll = () => { if (!UI_OFF.test(location.hash)) uiTranslate(document.body); };
function uiStart() {
  new MutationObserver(records => {
    if (LANG === 'en' || UI_OFF.test(location.hash)) return;
    for (const r of records) if (!r.target.closest?.('svg')) for (const n of r.addedNodes) if (n.nodeType === 1 || n.nodeType === 3) uiTranslate(n);
  }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('fot-language', () => setTimeout(uiAll)); // back to English too
  uiAll();
}
if (typeof MutationObserver === 'function') uiStart(); // unit tests read the words without a page
