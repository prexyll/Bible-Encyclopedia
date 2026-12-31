// The front page of Foundation of Truth (owner approved, 2026-12-27). Loaded apart from the first page (SPEED.md).
// The words and buttons are drawn first. Every picture is then made by the app's own drawing code, one at a time, as it
// comes near the screen, so no picture is downloaded.

// Each card: the page it opens and its picture. The words are in HOME_WORDS under the same name.
const HOME_BEGIN = [['story', '#/story', 'eden'], ['jesus', '#/study/lesson/jesus', 'donkey'], ['gospel', '#/study/gospel-roads', 'brazen']];
const HOME_GROUPS = [
  ['explore', 'book', [43, 5, 39], [['read', '#/bible', 'bible'], ['links', '#/links', 'links'], ['survey', '#/survey', 'scroll'], ['map', '#/map', 'map'], ['words', '#/words', 'words'], ['people', '#/study/name', 'tents']],
    [['harmony', '#/gospel'], ['terms', '#/study/term'], ['hebrew', '#/study/word'], ['search', '']]],
  ['discover', 'lamp', [55, 2, 15], [['prophecy', '#/prophecy', 'sceptre'], ['end', '#/end', 'city'], ['ages', '#/dispensations', 'ark'], ['theology', '#/study/theo', 'theology'], ['lines', '#/lines', 'lines'], ['compare', '#/study/comparative', 'compare']],
    [['five', '#/study/lesson/five-things-to-know-to-be-saved']]],
  ['history', 'clock', [5, 32, 7], [['bhistory', '#/study/bible-history', 'globe'], ['church', '#/study/church-history', 'church'], ['mission', '#/study/missionary-history', 'ship'], ['philippines', '#/study/philippine-history', 'islands'], ['bcad', '#/study/bc-ad', 'bcad'], ['calendar', '#/calendar', 'calendar']],
    [['stories', '#/study/story'], ['callessons', '#/calendar-lessons'], ['trail', '#/trail']]],
  ['grow', 'leaf', [61, 3, 18], [['lessons', '#/study/lesson', 'tree'], ['reading', '#/reading', 'reading'], ['tracts', '#/print/tracts', 'tracts'], ['hymnal', '#/hymnal', 'harp'], ['present', '#/control', 'screen'], ['drawings', '#/study/visuals', 'babel']],
    [['tools', '#/study'], ['about', '#/about']]]
];
// Scripture words shown on the page: [book, chapter, verse] -> the exact words of each language's Bible (a test checks).
const HOME_VERSES = {
  '19.119.105': ['Thy word is a lamp unto my feet, and a light unto my path.', 'Ang salita mo\'y ilawan sa aking mga paa, at liwanag sa aking landas.', 'Ang imong pulong maoy lamparahan sa akong mga tiil, Ug kahayag sa akong alagianan.'],
  '43.5.39': ['Search the scriptures', 'Saliksikin ninyo ang mga kasulatan', 'Kamo nagasusi sa mga Kasulatan'],
  '55.2.15': ['rightly dividing the word of truth.', 'gumagamit na matuwid ng salita ng katotohanan.', 'mobahinbahin sa pulong sa kamatuoran.'],
  '5.32.7': ['Remember the days of old', 'Alalahanin mo ang mga araw ng una', 'Hinumduman mo ang mga adlaw sa kanhi'],
  '61.3.18': ['But grow in grace', 'magsilago kayo sa biyaya', 'managtubo kamo diha sa gracia']
};
// [question, title, what is there]; groups: [title, line under it]; small links: one word or phrase.
const HOME_WORDS = {
  en: {
    cont: 'Continue where you stopped', read1: 'Read the Bible', walk: 'Walk the Timeline', start: 'Where would you like to begin?', also: 'Also here:',
    story: ['New to the Bible?', 'The Bible story in order', 'Genesis to Revelation in 16 short parts.'],
    jesus: ['Who is Jesus?', 'Jesus’ life and ministry', '52 lessons, in the order the events happened.'],
    gospel: ['How can a person be saved?', 'How to share the Gospel', 'Seven Gospel paths from Scripture.'],
    timeline: ['The Timeline', 'The Bible, the nations and church history on one line, from Creation to the New Heaven and Earth.', 'Open the Timeline'],
    marks: ['Creation', 'Flood', 'Exodus', 'The Cross', 'Jesus returns', 'no date given', '* the date is disputed'],
    explore: ['Explore the Bible', 'Read it, search it and see how it fits together.'],
    discover: ['Discover Biblical Truth', 'Prophecy and doctrine, rightly divided.'],
    history: ['Biblical History', 'How the Bible, the churches and the calendar came to us.'],
    grow: ['Grow and Serve', 'Grow in the Lord, and help your church.'],
    read: ['What does God say?', 'Read the Bible', 'King James Version, Tagalog and Cebuano.'],
    links: ['Which verses belong together?', 'Links', 'See how verses across the Bible connect.'],
    survey: ['Who wrote it, and when?', 'Bible survey', 'Writer, date, outline and key verses of all 66 books.'],
    map: ['Where did it happen?', 'Bible map', 'Bible events, with each place’s name today.'],
    words: ['What did that word mean?', 'Word dictionaries', 'Strong’s Hebrew and Greek, and Webster 1828.'],
    people: ['Who was that?', 'People and places', 'Look up Bible names and places.'],
    prophecy: ['What did God foretell?', 'Prophecy', 'Follow each prophecy: fulfilled, or still to come.'],
    end: ['What happens in the last days?', 'End times chart', 'All the last-day events on one chart.'],
    ages: ['How has God dealt with man?', 'The 7 dispensations', 'From Innocence to the Kingdom, with drawings.'],
    theology: ['What does the Bible teach?', 'Theology', 'Bible doctrines, with the verses that teach them.'],
    lines: ['Where did your Bible come from?', 'Two lines of Bible text', 'From Antioch to the King James, and from Alexandria.'],
    compare: ['What do others teach?', 'Comparative studies', '14 studies compared with the King James Bible.'],
    bhistory: ['How did the Bible reach us?', 'History of the Bible', '14 lessons.'],
    church: ['What happened after Acts?', 'Church history', 'People and events of the churches, on a timeline.'],
    mission: ['Who carried the message?', 'Missionary history', '12 studies on Jesuits and missionaries.'],
    philippines: ['How did the faith come to us?', 'Christianity in the Philippines', '12 studies on Philippine Christianity and Baptists.'],
    bcad: ['Why BC and AD?', 'History of BC and AD', '9 lessons.'],
    calendar: ['What time was the third hour?', 'Calendars and Bible time', 'Jewish date, feasts, hours and watches.'],
    lessons: ['Where do I start growing?', 'Lessons', 'New Believers course, Bible lessons and study notes.'],
    reading: ['Can I read a little each day?', '52-week Bible reading', 'A daily reading schedule for one year.'],
    tracts: ['Who needs to hear?', 'Gospel tracts', '20 tracts to print in English, Tagalog and Cebuano.'],
    hymnal: ['What shall we sing?', 'Hymnal', 'Your English and Cebuano hymn collection.'],
    present: ['Leading a service?', 'Presentation', 'Show the Bible, lessons, hymns and media.'],
    drawings: ['Can you picture it?', 'Bible drawings', '78 teaching drawings with Scripture references.'],
    harmony: 'Gospel harmony', terms: 'Bible terms', hebrew: 'Hebrew and Greek', search: 'Search every verse', five: 'Five Things study',
    stories: 'History stories', callessons: 'Calendar lessons', trail: 'Baptist trail', tools: 'All study tools', about: 'About this app',
    foot: ['A Bible study app for the church and the home.', 'Once it is saved on this device, it works without the internet.', 'Designed by']
  },
  tl: {
    cont: 'Magpatuloy kung saan ka huminto', read1: 'Basahin ang Biblia', walk: 'Tingnan ang Timeline', start: 'Saan mo gustong magsimula?', also: 'Narito rin:',
    story: ['Bago ka pa sa Biblia?', 'Ang salaysay ng Biblia ayon sa pagkakasunod', 'Genesis hanggang Apocalipsis sa 16 na maikling bahagi.'],
    jesus: ['Sino si Jesus?', 'Buhay at ministeryo ni Jesus', '52 aralin, ayon sa pagkakasunod ng mga pangyayari.'],
    gospel: ['Paano maliligtas ang tao?', 'Paano ibahagi ang Ebanghelyo', 'Pitong landas ng Ebanghelyo mula sa Kasulatan.'],
    timeline: ['Ang Timeline', 'Ang Biblia, mga bansa at kasaysayan ng iglesia sa iisang guhit, mula Paglalang hanggang sa Bagong Langit at Bagong Lupa.', 'Buksan ang Timeline'],
    marks: ['Paglalang', 'Baha', 'Exodo', 'Ang Krus', 'Pagbabalik ni Jesus', 'walang petsa', '* pinagtatalunan ang petsa'],
    explore: ['Tuklasin ang Biblia', 'Basahin, saliksikin at tingnan kung paano ito magkakaugnay.'],
    discover: ['Alamin ang Katotohanan ng Biblia', 'Propesiya at doktrina, wastong pinaghahati.'],
    history: ['Kasaysayan ng Biblia', 'Kung paano dumating sa atin ang Biblia, ang mga iglesia at ang kalendaryo.'],
    grow: ['Lumago at Maglingkod', 'Lumago sa Panginoon at tumulong sa iyong iglesia.'],
    read: ['Ano ang sinasabi ng Dios?', 'Basahin ang Biblia', 'King James Version, Tagalog at Cebuano.'],
    links: ['Aling mga talata ang magkakaugnay?', 'Ugnayan', 'Tingnan kung paano magkakaugnay ang mga talata sa Biblia.'],
    survey: ['Sino ang sumulat, at kailan?', 'Pagsusuri ng mga aklat', 'Manunulat, petsa, balangkas at mahahalagang talata ng 66 na aklat.'],
    map: ['Saan ito nangyari?', 'Mapa ng Biblia', 'Mga pangyayari sa Biblia, kasama ang pangalan ng lugar ngayon.'],
    words: ['Ano ang kahulugan ng salitang iyon?', 'Mga diksyunaryo', 'Strong’s Hebreo at Griyego, at Webster 1828.'],
    people: ['Sino iyon?', 'Mga tao at lugar', 'Hanapin ang mga pangalan at lugar sa Biblia.'],
    prophecy: ['Ano ang inihula ng Dios?', 'Propesiya', 'Sundan ang bawat propesiya: natupad na o mangyayari pa.'],
    end: ['Ano ang mangyayari sa mga huling araw?', 'Tsart ng huling panahon', 'Lahat ng pangyayari sa huling araw sa iisang tsart.'],
    ages: ['Paano nakitungo ang Dios sa tao?', 'Ang 7 dispensasyon', 'Mula sa Kawalang-sala hanggang sa Kaharian, may mga drawing.'],
    theology: ['Ano ang itinuturo ng Biblia?', 'Teolohiya', 'Mga doktrina ng Biblia at ang mga talatang nagtuturo nito.'],
    lines: ['Saan nagmula ang iyong Biblia?', 'Dalawang linya ng teksto ng Biblia', 'Mula Antioquia hanggang King James, at mula Alejandria.'],
    compare: ['Ano ang itinuturo ng iba?', 'Paghahambing ng mga aral', '14 na pag-aaral na inihambing sa King James Bible.'],
    bhistory: ['Paano nakarating sa atin ang Biblia?', 'Kasaysayan ng Biblia', '14 na aralin.'],
    church: ['Ano ang nangyari pagkatapos ng Mga Gawa?', 'Kasaysayan ng iglesia', 'Mga tao at pangyayari ng mga iglesia, sa timeline.'],
    mission: ['Sino ang nagdala ng mensahe?', 'Kasaysayan ng mga misyonero', '12 pag-aaral tungkol sa mga Heswita at misyonero.'],
    philippines: ['Paano dumating sa atin ang pananampalataya?', 'Kristiyanismo sa Pilipinas', '12 pag-aaral tungkol sa Kristiyanismo at mga Baptist sa Pilipinas.'],
    bcad: ['Bakit BC at AD?', 'Kasaysayan ng BC at AD', '9 na aralin.'],
    calendar: ['Anong oras ang ikatlong oras?', 'Kalendaryo at panahon sa Biblia', 'Petsang Judio, mga pista, oras at pagbabantay.'],
    lessons: ['Saan ako magsisimulang lumago?', 'Mga aralin', 'Kurso para sa bagong mananampalataya, mga aralin at tala.'],
    reading: ['Puwede bang magbasa nang kaunti araw-araw?', '52 linggong pagbasa ng Biblia', 'Araw-araw na iskedyul ng pagbasa sa loob ng isang taon.'],
    tracts: ['Sino ang kailangang makarinig?', 'Mga tract ng Ebanghelyo', '20 tract na mai-print sa Ingles, Tagalog at Cebuano.'],
    hymnal: ['Ano ang aawitin natin?', 'Himnaryo', 'Ang iyong koleksyon ng himno sa Ingles at Cebuano.'],
    present: ['Mangunguna sa gawain?', 'Presentasyon', 'Ipakita ang Biblia, mga aralin, himno at media.'],
    drawings: ['Gusto mo bang makita ito?', 'Mga drawing sa Biblia', '78 drawing sa pagtuturo na may mga talata.'],
    harmony: 'Pagkakatugma ng mga Ebanghelyo', terms: 'Mga termino sa Biblia', hebrew: 'Hebreo at Griyego', search: 'Hanapin sa lahat ng talata', five: 'Pag-aaral ng Limang Bagay',
    stories: 'Mga kuwento ng kasaysayan', callessons: 'Mga aralin sa kalendaryo', trail: 'Landas ng mga Baptist', tools: 'Lahat ng kagamitan sa pag-aaral', about: 'Tungkol sa app',
    foot: ['App sa pag-aaral ng Biblia para sa iglesia at sa tahanan.', 'Kapag na-save na sa device na ito, gumagana kahit walang internet.', 'Dinisenyo ni']
  },
  ceb: {
    cont: 'Padayon diin ka mihunong', read1: 'Basaha ang Biblia', walk: 'Tan-awa ang Timeline', start: 'Asa nimo gustong magsugod?', also: 'Ania usab:',
    story: ['Bag-o ka pa sa Biblia?', 'Ang istorya sa Biblia sumala sa pagkasunodsunod', 'Genesis hangtod Pinadayag sa 16 ka mubo nga bahin.'],
    jesus: ['Kinsa si Jesus?', 'Kinabuhi ug ministeryo ni Jesus', '52 ka leksyon, sumala sa pagkasunodsunod sa mga panghitabo.'],
    gospel: ['Unsaon pagkaluwas sa tawo?', 'Unsaon pagpaambit sa Maayong Balita', 'Pito ka agianan sa Maayong Balita gikan sa Kasulatan.'],
    timeline: ['Ang Timeline', 'Ang Biblia, mga nasod ug kasaysayan sa iglesia sa usa ka linya, gikan sa Paglalang hangtod sa Bag-ong Langit ug Bag-ong Yuta.', 'Ablihi ang Timeline'],
    marks: ['Paglalang', 'Lunop', 'Paggawas', 'Ang Krus', 'Pagbalik ni Jesus', 'walay petsa', '* gilalisan ang petsa'],
    explore: ['Susiha ang Biblia', 'Basaha, susiha ug tan-awa kon giunsa kini pagkadugtong.'],
    discover: ['Hibaloi ang Kamatuoran sa Biblia', 'Propesiya ug doktrina, husto nga gibahinbahin.'],
    history: ['Kasaysayan sa Biblia', 'Giunsa pag-abot kanato ang Biblia, ang mga iglesia ug ang kalendaryo.'],
    grow: ['Motubo ug Moalagad', 'Motubo diha sa Ginoo ug motabang sa imong iglesia.'],
    read: ['Unsa ang giingon sa Dios?', 'Basaha ang Biblia', 'King James Version, Tagalog ug Cebuano.'],
    links: ['Unsang mga bersikulo ang may kalabotan?', 'Koneksyon', 'Tan-awa kon giunsa pagkadugtong ang mga bersikulo sa Biblia.'],
    survey: ['Kinsa ang misulat, ug kanus-a?', 'Pagsusi sa mga basahon', 'Magsusulat, petsa, balangkas ug importanteng bersikulo sa 66 ka basahon.'],
    map: ['Asa kini nahitabo?', 'Mapa sa Biblia', 'Mga panghitabo sa Biblia, uban ang ngalan sa dapit karon.'],
    words: ['Unsa ang kahulogan niadtong pulonga?', 'Mga diksiyonaryo', 'Strong’s Hebreo ug Griyego, ug Webster 1828.'],
    people: ['Kinsa kadto?', 'Mga tawo ug dapit', 'Pangitaa ang mga ngalan ug dapit sa Biblia.'],
    prophecy: ['Unsa ang gitagna sa Dios?', 'Propesiya', 'Sundi ang matag propesiya: natuman na o mahitabo pa.'],
    end: ['Unsa ang mahitabo sa kataposang mga adlaw?', 'Tsart sa kataposang panahon', 'Tanang panghitabo sa kataposang adlaw sa usa ka tsart.'],
    ages: ['Giunsa pagpakiglabot sa Dios sa tawo?', 'Ang 7 ka dispensasyon', 'Gikan sa Pagkawalay-sala hangtod sa Gingharian, uban ang mga drowing.'],
    theology: ['Unsa ang gitudlo sa Biblia?', 'Teolohiya', 'Mga doktrina sa Biblia ug ang mga bersikulo nga nagtudlo niini.'],
    lines: ['Diin gikan ang imong Biblia?', 'Duha ka linya sa teksto sa Biblia', 'Gikan Antioquia ngadto sa King James, ug gikan Alejandria.'],
    compare: ['Unsa ang gitudlo sa uban?', 'Pagtandi sa mga pagtulon-an', '14 ka pagtuon nga gitandi sa King James Bible.'],
    bhistory: ['Giunsa pag-abot kanato ang Biblia?', 'Kasaysayan sa Biblia', '14 ka leksyon.'],
    church: ['Unsa ang nahitabo human sa Mga Buhat?', 'Kasaysayan sa iglesia', 'Mga tawo ug panghitabo sa mga iglesia, sa timeline.'],
    mission: ['Kinsa ang nagdala sa mensahe?', 'Kasaysayan sa mga misyonero', '12 ka pagtuon mahitungod sa mga Heswita ug misyonero.'],
    philippines: ['Giunsa pag-abot kanato ang pagtuo?', 'Kristiyanismo sa Pilipinas', '12 ka pagtuon mahitungod sa Kristiyanismo ug mga Baptist sa Pilipinas.'],
    bcad: ['Nganong BC ug AD?', 'Kasaysayan sa BC ug AD', '9 ka leksyon.'],
    calendar: ['Unsang orasa ang ikatulong takna?', 'Kalendaryo ug panahon sa Biblia', 'Petsa sa Judio, mga pista, takna ug pagbantay.'],
    lessons: ['Asa ko magsugod sa pagtubo?', 'Mga leksyon', 'Kurso alang sa bag-ong magtutuo, mga leksyon ug nota.'],
    reading: ['Mahimo ba nga magbasa og diyutay kada adlaw?', '52 ka semana nga pagbasa sa Biblia', 'Adlaw-adlaw nga iskedyul sa pagbasa sulod sa usa ka tuig.'],
    tracts: ['Kinsa ang kinahanglang makadungog?', 'Mga tract sa Maayong Balita', '20 ka tract nga ma-print sa English, Tagalog ug Cebuano.'],
    hymnal: ['Unsa ang atong awiton?', 'Himnaryo', 'Imong koleksyon sa himno sa English ug Cebuano.'],
    present: ['Ikaw ba ang mangulo sa panagtigom?', 'Presentasyon', 'Ipakita ang Biblia, mga leksyon, himno ug media.'],
    drawings: ['Gusto ba nimo kining makita?', 'Mga drowing sa Biblia', '78 ka drowing sa pagtudlo nga adunay mga bersikulo.'],
    harmony: 'Pagtakdo sa mga Ebanghelyo', terms: 'Mga termino sa Biblia', hebrew: 'Hebreo ug Griyego', search: 'Pangitaa sa tanang bersikulo', five: 'Pagtuon sa Lima ka Butang',
    stories: 'Mga sugilanon sa kasaysayan', callessons: 'Mga leksyon sa kalendaryo', trail: 'Agianan sa mga Baptist', tools: 'Tanang himan sa pagtuon', about: 'Mahitungod sa app',
    foot: ['App sa pagtuon sa Biblia alang sa iglesia ug sa panimalay.', 'Kon natipigan na niining device, molihok bisan walay internet.', 'Gidisenyo ni']
  }
};

// ---------- Pictures ----------
// The story, prophecy and dispensation drawings the app already has, and a few simple ones made with the same kit.
function homeDrawing(name) {
  const A = Art, C = A.C;
  const bible = (x, y, s) => A.G(x, y, s, A.path('M0,8 C-60,-22 -150,-22 -196,0 V150 C-150,128 -60,128 0,160 C60,128 150,128 196,150 V0 C150,-22 60,-22 0,8Z', C.blood) +
    A.path('M0,0 C-56,-32 -138,-32 -182,-10 V132 C-138,112 -56,112 0,142 C56,112 138,112 182,132 V-10 C138,-32 56,-32 0,0Z', C.cream) + A.line('M0,2 V140', '#b9a878', 3) +
    [0, 1, 2, 3, 4, 5].map(i => A.line(`M-160,${8 + i * 19} C-122,${-6 + i * 19} -66,${-4 + i * 19} -20,${16 + i * 19}`, '#9c875a', 4) + A.line(`M20,${16 + i * 19} C66,${-4 + i * 19} 122,${-6 + i * 19} 160,${8 + i * 19}`, '#9c875a', 4)).join(''));
  const pin = (x, y) => A.path(`M${x},${y} C${x - 26},${y - 30} ${x - 18},${y - 58} ${x},${y - 58} C${x + 18},${y - 58} ${x + 26},${y - 30} ${x},${y}Z`, C.red) + A.circ(x, y - 38, 8, C.cream);
  const words = (x, y, size, text, fill) => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" fill="${fill}">${text}</text>`;
  const draw = {
    eden: () => CH_ART[0](), ark: () => CH_ART[1](), tents: () => CH_ART[2](), scroll: () => CH_ART[11](), globe: () => CH_ART[14](), city: () => CH_ART[15](),
    donkey: () => SCENES.donkey(), brazen: () => SCENES.brazen(), sceptre: () => SCENES.sceptre(), babel: () => DISP_ART[2](),
    front: homeFront,
    bible: () => A.sky('dusk') + A.stars(34, 190, 11) + A.glow(400, 250, 280, C.gold2, .85) + A.rays(400, 250, 380, 18, C.gold2, .22) + A.ground(400) + bible(400, 250, 1.18),
    links: () => A.sky('night') + A.stars(50, 300, 9) + [[70, 730], [120, 420], [180, 690], [260, 540], [330, 740], [430, 640], [90, 250], [500, 720]].map(([a, b], i) => A.line(`M${a},420 C${a},${420 - (b - a) * .62} ${b},${420 - (b - a) * .62} ${b},420`, i % 3 === 0 ? '#7fb3d0' : C.gold, 4, 'opacity=".85"') + A.circ(a, 420, 8, C.gold2) + A.circ(b, 420, 8, C.gold2)).join('') + A.rect(40, 420, 720, 18, C.gold, 'rx="9"'),
    map: () => A.sky('day') + A.sun(660, 90, 30) + A.mountain(200, 330, 340, 150, C.stone2) + A.mountain(420, 330, 260, 100, C.stone) + A.sea(330) + A.path('M0,360 C160,330 300,372 430,356 C520,344 560,380 600,500 H0Z', C.sand) + A.ship(690, 390, 1.5) + A.palm(96, 420, 1.1) +
      A.line('M150,450 C220,420 250,400 330,404 C420,408 430,372 520,372', C.brown, 5, 'stroke-dasharray="3 15"') + pin(150, 456) + pin(330, 408) + pin(520, 376),
    words: () => A.sky('room') + A.glow(400, 220, 260, C.gold2, .7) + A.rect(180, 110, 440, 280, '#efe0b4') + A.rect(146, 88, 44, 324, C.brown, 'rx="20"') + A.rect(610, 88, 44, 324, C.brown, 'rx="20"') +
      [150, 184, 340, 366].map(y => A.line(`M222,${y} H578`, '#9c875a', 5)).join('') + words(300, 285, 112, 'א', C.brown) + words(410, 285, 112, 'Α', C.brown) + words(512, 285, 112, 'Ω', C.brown),
    theology: () => A.sky('room') + A.glow(400, 190, 260, C.gold2, .75) + A.lampstand(400, 330, 2.1) + A.rect(0, 392, 800, 108, '#4a3326') + bible(400, 350, .62),
    lines: () => A.sky('dusk') + A.stars(30, 150, 41) + A.ground(420) + A.line('M20,190 C200,110 330,200 430,200 S640,150 780,190', C.gold, 9) + A.line('M20,330 C200,420 330,320 430,320 S640,370 780,330', '#7fb3d0', 9) + A.scroll(250, 176, 1.25) + A.scroll(250, 344, 1.25) + bible(600, 140, .42) + bible(600, 320, .42),
    compare: () => A.sky('day') + A.sun(670, 96, 30) + A.ground(400) + A.scales(400, 318, 2.3) + bible(400, 356, .55),
    church: () => A.sky('day') + A.sun(660, 100, 34) + A.cloud(180, 96, 1) + A.ground(390) + A.rect(300, 230, 200, 180, C.cream) + A.path('M286,236 L400,156 L514,236Z', C.blood) + A.rect(374, 110, 52, 90, C.cream) + A.path('M366,114 L400,56 L434,114Z', C.blood) + A.cross(400, 62, .24, C.brown) +
      A.path('M376,410 V352 a24,24 0 0 1 48,0 V410Z', C.brown) + [322, 452].map(x => A.path(`M${x},330 v-44 a14,14 0 0 1 28,0 v44Z`, '#5a93ab')).join('') + A.crowd(150, 470, 130, 3, 1.1, { seed: 6 }) + A.crowd(530, 470, 130, 3, 1.1, { seed: 8 }),
    ship: () => A.sky('dawn') + A.glow(400, 290, 250, C.gold2, .9) + A.rays(400, 290, 360, 16, C.gold2, .25) + A.sea(318) + A.ship(400, 380, 3.1),
    islands: () => A.sky('day') + A.sun(140, 96, 34) + A.cloud(600, 90, 1) + A.sea(300) + A.path('M40,372 C90,300 230,296 300,372Z', C.olive) + A.path('M480,350 C540,262 690,268 770,350Z', C.olive2) + A.path('M220,462 C300,372 520,376 610,462Z', C.olive) +
      A.palm(130, 340, .95) + A.palm(196, 344, .7) + A.palm(656, 308, 1) + A.rect(380, 350, 66, 52, C.cream) + A.path('M372,354 L413,320 L454,354Z', C.blood) + A.cross(413, 324, .2, C.brown) + A.palm(520, 436, 1) + A.ship(140, 440, 1.2),
    bcad: () => A.sky('dusk') + A.stars(36, 200, 21) + A.glow(400, 220, 210, C.gold2, .85) + A.ground(420) + A.cross(400, 360, 1.25, C.brown) + A.rect(60, 372, 680, 12, C.gold, 'rx="6"') + words(200, 330, 92, 'BC', C.cream) + words(600, 330, 92, 'AD', C.cream),
    calendar: () => A.sky('night') + A.stars(44, 300, 31) + A.moon(130, 120, 46) + A.sun(680, 130, 34) + A.rect(250, 130, 300, 290, C.cream, 'rx="18"') + A.rect(250, 130, 300, 70, C.blood, 'rx="18"') + A.rect(250, 176, 300, 26, C.blood) + [310, 490].map(x => A.rect(x - 9, 104, 18, 52, C.stone, 'rx="9"')).join('') +
      [0, 1, 2].map(r => [0, 1, 2, 3, 4].map(c => A.rect(276 + c * 52, 228 + r * 58, 38, 40, r === 1 && c === 3 ? C.gold : '#d9ceae', 'rx="7"')).join('')).join(''),
    tree: () => A.sky('day') + A.sun(120, 100, 36) + A.cloud(590, 100, 1) + A.ground(380) + A.sea(428) + A.tree(420, 420, 2.2) + bible(196, 378, .5),
    reading: () => A.sky('dawn') + A.glow(400, 200, 240, C.gold2, .8) + A.ground(400) + bible(400, 250, .95) + A.path('M488,226 h34 v150 l-17,-20 l-17,20Z', C.gold),
    tracts: () => A.sky('day') + A.ground(420) + [[-18, 232, '#4f5b34'], [-6, 326, '#7d3b33'], [6, 420, '#2f4b6e'], [18, 514, '#6b4c36']].map(([r, x, c]) => `<g transform="rotate(${r} ${x} 420)">${A.rect(x - 74, 130, 148, 270, C.cream, 'rx="10"')}${A.rect(x - 62, 142, 124, 120, c, 'rx="6"')}${A.glow(x, 196, 62, C.gold2, .7)}${A.cross(x, 250, .48, C.gold2)}${[0, 1, 2, 3].map(i => A.rect(x - 56, 284 + i * 24, [112, 96, 108, 70][i], 8, '#9c875a', 'rx="4"')).join('')}</g>`).join(''),
    harp: () => A.sky('glory') + A.rays(400, 250, 420, 18, C.gold, .25) + A.ground(420) + A.path('M322,430 C270,330 268,200 318,96 L352,108 C316,200 316,316 362,412Z', C.brown) + A.path('M318,96 C380,64 432,140 520,104 L534,136 C450,190 394,108 352,108Z', C.bronze) + A.path('M520,104 L534,136 L404,424 L362,412Z', C.brown) +
      [0, 1, 2, 3, 4, 5, 6].map(i => A.line(`M${344 + i * 25},${112 + [0, 2, 10, 20, 26, 20, 12][i]} L${356 + i * 21},${392 - i * 33}`, '#8a6a2a', 3)).join('') + words(580, 250, 72, '♪', C.olive2) + words(648, 190, 72, '♫', C.olive2) + words(196, 210, 72, '♪', C.olive2),
    screen: () => A.sky('room') + A.rect(150, 60, 500, 280, '#1b2233', 'rx="14"') + A.rect(166, 76, 468, 248, C.night, 'rx="6"') + A.glow(400, 200, 190, C.gold2, .45) + A.cross(400, 196, .55, C.gold) +
      [0, 1, 2].map(i => A.rect(246 + i * 14, 220 + i * 30, 308 - i * 28, 12, C.cream, 'rx="6" opacity=".9"')).join('') + A.rect(392, 340, 16, 40, C.stone2) + A.crowd(70, 500, 660, 11, 1.25, { seed: 4 })
  };
  return draw[name]();
}
// The welcome picture, 1200 x 480 (owner, 2026-12-27). Psalm 119:105: the open Bible is the centre, with a lamp,
// a lighted path to the sunrise, hills and an olive tree. The words stand on the darker left side or above it.
function homeFront() {
  const A = Art, C = A.C, { path, line, circ, rect, ell, glow, G } = A;
  const grad = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const many = (list, f) => list.map(f).join('');
  const defs = `<defs>${grad('sk', [[0, '#1b2147'], [.42, '#4f4a7c'], [.72, '#d98f72'], [1, '#ffe3a8']])}
    ${grad('way', [[0, '#fff3c4'], [.5, '#ecd193'], [1, '#c9a66a']])}${grad('lp', [[0, '#e9dcb6'], [.55, '#fbf5e2'], [1, '#fffdf4']], 1, 0)}${grad('rp', [[0, '#fffdf4'], [.45, '#fbf5e2'], [1, '#e9dcb6']], 1, 0)}
    ${grad('rock', [[0, '#8d8272'], [1, '#423c36']])}${grad('lamp', [[0, '#e0a25a'], [1, '#7d4a1f']])}</defs>`;
  // Sky, first light and soft clouds.
  const sky = rect(0, 0, 1200, 480, 'url(#sk)') + A.stars(46, 150, 5) + A.stars(20, 120, 23).replace(/cx="([\d.]+)"/g, (_, x) => `cx="${+x + 420}"`) +
    glow(1040, 200, 320, C.gold2, .95) + A.rays(1040, 200, 560, 22, '#fff0c0', .12) + circ(1040, 184, 30, '#fff6d8') +
    many([[250, 150, 190, 9], [620, 104, 130, 6], [1080, 140, 170, 10], [1010, 178, 90, 5], [760, 190, 110, 5]], ([x, y, rx, ry]) => ell(x, y, rx, ry, '#f4b58c', 'opacity=".22"'));
  // Mountains and hills, far to near.
  const land =
    path('M-10,300 L90,232 L150,262 L255,188 L372,272 L470,236 L560,282 L660,226 L742,262 L816,214 L872,252 L900,246 L962,262 L1045,196 L1120,246 L1210,214 V480 H-10Z', '#6f628f') +
    path('M255,188 L300,232 L280,230 L262,252 L245,224 L222,230Z', '#c9b7cf', 'opacity=".7"') + path('M1045,196 L1086,224 L1062,224 L1050,238 L1032,218 L1018,221Z', '#d6c2cf', 'opacity=".7"') +
    path('M-10,318 C90,268 190,300 290,276 C390,252 470,306 590,286 C700,268 800,246 900,252 C990,258 1080,306 1210,266 V480 H-10Z', '#59557c') +
    path('M-10,340 C130,300 250,346 390,318 C520,292 640,330 750,306 C850,282 940,250 1030,286 C1100,312 1160,296 1210,304 V480 H-10Z', '#647446') +
    path('M-10,388 C150,346 300,404 470,372 C620,344 720,372 880,362 C1010,352 1110,380 1210,362 V480 H-10Z', '#4d6136');
  // The lighted path, from the reader's feet to the sunrise.
  const way = '<g transform="translate(30 0)">' + path('M560,492 C740,450 960,452 1070,420 C1140,398 1122,366 1056,348 C990,330 984,298 1001,252 L1011,252 C1012,290 1038,308 1096,320 C1184,342 1206,398 1132,438 C1064,476 960,478 912,492Z', 'url(#way)') +
    line('M736,490 C884,460 1050,460 1124,420 C1180,386 1130,346 1060,330 C1012,316 998,292 1006,256', '#fffbe6', 5, 'opacity=".5"') +
    many([[1056, 414, 5], [1118, 424, 6], [1128, 366, 4], [1040, 338, 3], [1006, 292, 2], [968, 466, 6], [720, 472, 6]], ([x, y, r]) => ell(x, y, r * 1.5, r * .8, '#a98c5c', 'opacity=".7"')) + '</g>';
  // Cypresses on the hill and an olive tree at the edge.
  const cypress = (x, y, h) => path(`M${x},${y - h} C${x + h * .16},${y - h * .66} ${x + h * .15},${y - h * .18} ${x},${y} C${x - h * .15},${y - h * .18} ${x - h * .16},${y - h * .66} ${x},${y - h}Z`, '#2f4230') + rect(x - 1.5, y - 4, 3, 10, '#2f2418');
  const leaves = (list, c) => many(list, ([x, y, r]) => ell(x, y, r * 1.18, r * .82, c));
  const olive = cypress(975, 306, 60) + cypress(995, 314, 44) + cypress(806, 296, 34) + cypress(822, 300, 25) + cypress(360, 326, 40) + cypress(134, 330, 56) + cypress(158, 336, 38);
  const trees = olive, tree = path('M1140,452 C1152,414 1130,392 1142,356 C1150,336 1138,320 1124,306 C1146,310 1156,322 1160,334 C1166,312 1178,300 1196,296 C1180,316 1172,334 1172,356 C1184,344 1196,342 1212,344 C1186,362 1166,374 1168,400 C1170,424 1166,440 1178,452Z', '#4a3424') +
    leaves([[1100, 296, 40], [1140, 262, 48], [1196, 268, 46], [1176, 318, 36], [1120, 330, 30], [1208, 322, 34]], '#566b40') + leaves([[1112, 276, 30], [1156, 244, 34], [1194, 254, 28], [1166, 298, 26], [1108, 312, 20]], '#7c9158') + leaves([[1122, 262, 16], [1164, 232, 18], [1200, 244, 14]], '#9db073');
  // Meadow grass and flowers.
  let seed = 97;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, tufts = Array.from({ length: 46 }, () => { const x = rnd() * 1200, y = 404 + rnd() * 76; return line(`M${x},${y} q-3,-9 -8,-12 M${x},${y} q0,-11 1,-15 M${x},${y} q4,-8 9,-11`, '#6f8749', 2.4); }).join('');
  const flowers = Array.from({ length: 30 }, (_, i) => { const x = i < 15 ? 30 + rnd() * 500 : 1000 + rnd() * 190, y = 424 + rnd() * 50; return circ(x, y, 3.2, ['#f6efdb', '#f4dd94', '#e58a78', '#c9a4d8'][i % 4]) + circ(x, y, 1.1, '#8a5a1f'); }).join('');
  // A flat stone for the Bible and the lamp.
  const stone = (x, y, w, h) => path(`M${x - w / 2},${y} C${x - w * .42},${y - h * .5} ${x + w * .4},${y - h * .55} ${x + w / 2},${y - 2} L${x + w * .44},${y + h * .55} C${x + w * .2},${y + h} ${x - w * .3},${y + h} ${x - w * .46},${y + h * .5}Z`, 'url(#rock)') +
    path(`M${x - w / 2},${y} C${x - w * .42},${y - h * .5} ${x + w * .4},${y - h * .55} ${x + w / 2},${y - 2} C${x + w * .2},${y + h * .2} ${x - w * .2},${y + h * .25} ${x - w / 2},${y}Z`, '#a89c88', 'opacity=".75"');
  // The open Bible.
  const lines = side => Array.from({ length: 8 }, (_, i) => {
    const y = -62 + i * 15.5, k = 1 + i * .022, a = 24 * k * side, b = 92 * k * side, c = 104 * k * side, d = (i === 7 ? 140 : 182) * k * side;
    return line(`M${a},${y + 14} C${a * 2},${y + 1} ${b * .72},${y - 6} ${b},${y - 1}`, '#8d7a55', 3.6) + line(`M${c},${y - 1} C${c * 1.18},${y - 3} ${d * .9},${y - 4} ${d},${y + 1}`, '#8d7a55', 3.6);
  }).join('');
  const page = side => `M0,-66 C${40 * side},-96 ${140 * side},-100 ${204 * side},-78 L${232 * side},66 C${160 * side},48 ${52 * side},54 0,86Z`;
  const bible = glow(0, -60, 250, '#fff3c4', .8) +
    path('M-250,84 L-222,-76 L-204,-82 C-120,-92 -40,-84 0,-62 C40,-84 120,-92 204,-82 L222,-76 L250,84 C172,62 56,68 0,100 C-56,68 -172,62 -250,84Z', '#5d1f1b') +
    path('M-250,84 C-172,62 -56,68 0,100 C56,68 172,62 250,84 L248,96 C172,76 60,82 6,114 H-6 C-60,82 -172,76 -248,96Z', '#7a2a23') + line('M-240,91 C-166,72 -60,77 -4,106 M240,91 C166,72 60,77 4,106', C.gold, 2, 'opacity=".8"') +
    many([14, 9, 4], (dy, i) => path(`M0,${86 + dy} C-52,${54 + dy} -160,${48 + dy} -232,${66 + dy} L-231,${62 + dy} L0,${74 + dy} L231,${62 + dy} L232,${66 + dy} C160,${48 + dy} 52,${54 + dy} 0,${86 + dy}Z`, ['#b8912f', '#efe2b8', '#d9b24c'][i])) +
    path(page(-1), 'url(#lp)') + path(page(1), 'url(#rp)') + line('M0,-64 L0,84', '#b9a474', 3) + lines(-1) + lines(1) +
    path('M-4,-62 C14,-30 4,20 16,60 C22,86 20,104 30,128 L19,121 L12,136 C6,110 8,92 4,70 C-2,30 6,-20 -10,-60Z', C.blood) +
    glow(0, -92, 92, '#fffbe6', .95) + many([[-86, -130, 4], [-34, -158, 3], [28, -138, 4.5], [74, -164, 3], [118, -122, 3.5], [-134, -112, 2.6]], ([x, y, r]) => A.star(x, y, r * 1.6, '#fff3c4', 4));
  // The oil lamp: a clay and bronze lamp with its flame.
  const lamp = glow(34, -40, 112, '#ffcf6a', .95) + ell(0, 14, 62, 12, '#2c2118', 'opacity=".5"') +
    path('M-52,-6 C-54,-34 -16,-40 8,-32 C24,-27 34,-38 52,-34 C48,-22 34,-18 30,-10 C20,10 -40,14 -52,-6Z', 'url(#lamp)') + path('M-52,-12 C-68,-30 -74,4 -48,2', 'none', 'stroke="#a5662e" stroke-width="7"') +
    ell(-10, -28, 20, 6.5, '#5a3417') + ell(-10, -31, 13, 4, '#d99c55') + path('M-32,8 H8 L2,18 H-24Z', '#6b4020') + line('M-40,-10 C-20,2 4,0 22,-12', '#f0c884', 2.5, 'opacity=".8"') + A.flame(47, -32, .72);
  return defs + sky + land + trees + way + `<g transform="translate(26 0)">${tree}</g>` + tufts + flowers +
    stone(780, 446, 520, 44) + G(780, 348, .94, bible) + stone(528, 446, 150, 34) + G(520, 424, 1.02, lamp);
}
// A drawing as a picture. Each is drawn once, then reused while the app is open. Small labels inside the older drawings
// would not be readable at card size, so they are left out.
const homeDrawn = {};
function homeSource(name) {
  const [w, h] = name === 'front' ? [1200, 480] : [800, 500];
  const inner = homeDrawing(name).replace(/<text [^>]*class="lb[^>]*>[^<]*<\/text>/g, '');
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${inner}</svg>`);
}
function homePicture(name) {
  const img = new Image();
  img.alt = ''; img.decoding = 'async';
  img.src = homeDrawn[name] ||= homeSource(name);
  return img;
}
// One picture at a time, and only those near the screen: the words and buttons are always usable first.
function homePictures(el) {
  const queue = [];
  let timer = 0, watch = null;
  const next = () => {
    const box = queue.shift();
    if (box?.isConnected) box.append(homePicture(box.dataset.art));
    timer = queue.length ? setTimeout(next, 30) : 0;
  };
  const add = box => { queue.push(box); if (!timer) timer = setTimeout(next, 30); };
  const boxes = $$('[data-art]', el);
  requestAnimationFrame(() => {
    if (!el.isConnected || !boxes[0]?.isConnected) return;
    if (typeof IntersectionObserver !== 'function') return boxes.forEach(add);
    watch = new IntersectionObserver(seen => seen.forEach(x => { if (x.isIntersecting) { watch.unobserve(x.target); add(x.target); } }), { root: el, rootMargin: '300px' });
    boxes.forEach(box => watch.observe(box));
  });
  return () => { watch?.disconnect(); clearTimeout(timer); queue.length = 0; };
}

// ---------- The page ----------
const HOME_ICONS = {
  book: '<path d="M12 6C9 4 5.5 4 3 5v14c2.5-1 6-1 9 1 3-2 6.5-2 9-1V5c-2.5-1-6-1-9 1Z"/><path d="M12 6v14"/>',
  lamp: '<path d="M4 15c0-3 4-4 8-3l5-2c-1 5-4 8-8 8s-5-1-5-3Z"/><path d="M18 8c-2-2 0-3 1-5 2 2 2 4-1 5Z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
  leaf: '<path d="M12 21v-9"/><path d="M12 13c-5 0-7-3-7-7 4 0 7 2 7 7Z"/><path d="M12 11c0-5 3-7 7-7 0 4-2 7-7 7Z"/>'
};
const homeIcon = name => `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${HOME_ICONS[name]}</svg>`;
// Where "Continue where you stopped" leads: the last page read (main.js), or the last Bible chapter of an earlier version.
function homeStop() {
  let s = store.get('be-stop', null);
  if (!s) { const last = store.get('be-last', null); if (last) s = { h: `#/bible/${last.b}/${last.c}`, v: 'bible' }; }
  if (!s || !/^#\/[a-z]/.test(s.h)) return null;
  const chapter = s.h.match(/^#\/bible\/(\d+)\/(\d+)/), book = chapter && BIBLE_BOOKS[+chapter[1] - 1];
  return { ...s, label: book ? `${book[ED()]} ${chapter[2]}` : (s.v === 'time' ? t('time') : s.n || t(s.v)) };
}
function viewHome(el) {
  const at = ({ tl: 1, ceb: 2 })[LANG] || 0, w = HOME_WORDS[LANG] || HOME_WORDS.en, stop = homeStop();
  try { localStorage.setItem('be-nohint', '1'); } catch {} // Home has been seen: the Timeline no longer points to it
  if (!$('#home-css')) { const style = document.createElement('style'); style.id = 'home-css'; style.textContent = HOME_CSS; document.head.append(style); }
  const verse = ref => `<span lang="${['en', 'fil', 'ceb'][at]}" translate="no">“${esc(HOME_VERSES[ref.join('.')][at])}”</span>`;
  const where = ([b, c, v]) => `${b === 19 && ED() === 'KJV' ? 'Psalm' : bookName(b)} ${c}:${v}`; // one psalm
  const card = ([key, href, art], cls = '') => `<a class="hcard ${cls}" href="${href}" data-card="${key}"><span class="hpic" data-art="${art}" aria-hidden="true"></span><span class="htext"><span class="hq">${w[key][0]}</span><b>${w[key][1]}</b><span class="hd">${w[key][2]}</span></span></a>`;
  const small = ([key, href]) => href ? `<a class="hchip" href="${href}">${w[key]}</a>` : `<button type="button" class="hchip" data-search>${w[key]}</button>`;
  const place = y => ((y + 4004) / 6700 * 100).toFixed(1); // BC left, AD right, on one straight scale
  const mark = (cls, x, name, date) => `<span class="hmark ${cls}" style="left:${x}%"><b>${name}</b><small>${date}</small></span>`;
  el.innerHTML = `<div class="home">
    <section class="hhero"><span class="hpic" data-art="front" aria-hidden="true"></span>
      <div class="hwords"><p class="hmotto">Biblical Truth — Rightly Divided</p><h1>Foundation of Truth</h1>
        <p class="hverse">${verse([19, 119, 105])}</p><p class="href">${where([19, 119, 105])} · ${ED() === 'KJV' ? 'King James Version' : ED_SHORT[ED()]}</p>
        <div class="hbtns${stop ? ' three' : ''}">${stop ? `<button type="button" class="hbtn main" data-continue><span>${w.cont}</span><small>${esc(stop.label)}</small></button>` : ''}<a class="hbtn ${stop ? '' : 'main'}" href="#/bible">${w.read1}</a><a class="hbtn" href="#/time">${w.walk}</a></div></div></section>
    <section class="rp" id="home-reading"></section>
    <section><h2>${w.start}</h2><div class="hgrid hbegin">${HOME_BEGIN.map(c => card(c, 'big')).join('')}</div></section>
    <section class="htime"><div class="htimehead"><div><h2>${w.timeline[0]}</h2><p>${w.timeline[1]}</p></div><a class="hbtn main" href="#/time">${w.timeline[2]} →</a></div>
      <div class="hline" aria-hidden="true"><i style="width:${place(crossYear())}%"></i>${mark('up first', 0, w.marks[0], '4004 BC*')}${mark('down', place(-2348), w.marks[1], '2348 BC*')}${mark('up', place(-1446), w.marks[2], '1446 BC*')}${mark('down cross', place(crossYear()), w.marks[3], fy(crossYear()) + '*')}${mark('up last', 100, w.marks[4], w.marks[5])}</div>
      <p class="hsmall">${w.marks[6]}</p></section>
    <nav class="hjump" aria-label="${w.start}">${HOME_GROUPS.map(([key, icon]) => `<button type="button" data-go="h-${key}">${homeIcon(icon)}<span>${w[key][0]}</span></button>`).join('')}</nav>
    ${HOME_GROUPS.map(([key, icon, ref, cards, chips]) => `<section id="h-${key}" class="hgroup"><div class="hhead"><div><h2>${homeIcon(icon)}<span>${w[key][0]}</span></h2><p>${w[key][1]}</p></div><p class="hquote">${verse(ref)}<small>${where(ref)}</small></p></div>
      <div class="hgrid hlist">${cards.map(c => card(c)).join('')}</div><p class="halso"><span>${w.also}</span>${chips.map(small).join('')}</p></section>`).join('')}
    <footer class="hfoot"><b>Foundation of Truth · Biblical Truth — Rightly Divided</b><span>${w.foot[0]}</span><span>${w.foot[1]}</span><span>${w.foot[2]} <b>Prexyll Palma</b></span></footer></div>`;
  ReadingPlan.home($('#home-reading'));
  el.onclick = e => {
    const go = e.target.closest('[data-go]');
    if (go) return $('#' + go.dataset.go).scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' });
    if (e.target.closest('[data-search]')) return $('#q').focus();
    if (e.target.closest('[data-continue]')) {
      const since = Date.now();
      location.hash = stop.h;
      if (stop.top > 0) setTimeout(returnTo, 50, { hash: stop.h, top: stop.top }, 80, since);
    }
  };
  if (LANG !== 'en') loadLater(['uiWords']).catch(() => {}); // the labels around the page; this page has its own words
  return homePictures(el);
}

// Colours come from the chosen theme. Large words and buttons for elderly readers.
const HOME_CSS = `@font-face{font-family:"FOT Heading";src:url("css/fonts/print-serif-regular.woff2") format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"FOT Heading";src:url("css/fonts/print-serif-bold.woff2") format("woff2");font-weight:600 900;font-display:swap}
.home{max-width:1240px;margin:0 auto;padding:24px 30px 44px;display:flex;flex-direction:column;gap:36px}
.home section{margin:0;min-width:0}
.home h1,.home h2,.hq,.hverse,.hquote>span{font-family:"FOT Heading",Georgia,"Times New Roman",serif}
.home h2{font-size:1.85rem;line-height:1.15;margin:0 0 12px}
.home p{margin:0}
.hpic{display:block;position:relative;overflow:hidden;background:var(--p2)}
.hpic img{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover}
.hhero{position:relative;display:flex;min-height:470px;border-radius:16px;overflow:hidden;background:#1b2147;color:#fffaf0}
.hhero>.hpic{position:absolute;top:0;left:0;right:0;bottom:0;background:none}
.hhero>.hpic img{object-position:65% 100%}
.hwords{position:relative;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:10px;padding:30px 44px;width:54%;background:linear-gradient(90deg,rgba(16,18,34,.76) 55%,rgba(16,18,34,0))}
.hmotto{font-weight:700;color:#f4dd94}
.hwords h1{font-size:3.3rem;line-height:1.05;margin:0}
.hverse{font-size:1.45rem;line-height:1.35;max-width:26em}
.href{font-size:.92rem;opacity:.92}
.hbtns{display:flex;flex-wrap:wrap;gap:12px;margin-top:10px}
/* With Continue there are three buttons: it takes one line, the other two share the next one evenly. */
.hbtns.three{display:grid;grid-template-columns:repeat(2,1fr);width:max-content;max-width:100%}.hbtns.three [data-continue]{grid-column:1/-1}
.home .hbtn{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:54px;padding:6px 22px;border-radius:10px;border:2px solid var(--gold);background:var(--panel);color:var(--ink);font:inherit;font-size:1.08rem;font-weight:700;line-height:1.25;text-align:center;text-decoration:none;cursor:pointer}
.hhero .hbtn{border-color:#fffaf0;background:rgba(20,18,30,.55);color:#fffaf0}
.home .hbtn.main{background:var(--gold);border-color:var(--gold);color:var(--bg)}
.hbtn small{font-size:.92rem;font-weight:400}
.hgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
.hcard{display:flex;flex-direction:column;background:var(--panel);border:1px solid var(--line);border-radius:14px;overflow:hidden;color:var(--ink);text-decoration:none}
.hcard:hover,.hcard:focus-visible{border-color:var(--gold);background:var(--p2)}
.hcard .hpic{padding-top:52%}
.htext{display:flex;flex-direction:column;gap:4px;padding:12px 14px 16px}
.hq{color:var(--gold);font-size:1.25rem;line-height:1.2}
.htext b{font-size:1.14rem;line-height:1.3}
.hd{color:var(--mut);font-size:.98rem;line-height:1.45}
.hcard.big .hq{font-size:1.5rem;font-weight:700}
.hcard[data-card=jesus] img{object-position:50% 70%}
.htime{padding:22px 24px;background:var(--panel);border:2px solid var(--gold);border-radius:16px}
.htimehead{display:flex;gap:20px;align-items:center;justify-content:space-between}
.htimehead h2{margin-bottom:6px}
.htimehead p{color:var(--mut)}
.htimehead .hbtn{flex:none}
.hline{position:relative;height:104px;margin:14px 8px 0}
.hline:before,.hline i{content:"";position:absolute;left:0;top:49px;height:6px;border-radius:3px}
.hline:before{right:0;background:var(--line)}
.hline i{background:var(--gold)}
.hmark{position:absolute;display:flex;flex-direction:column;align-items:center;transform:translateX(-50%);white-space:nowrap;line-height:1.2;font-size:.86rem}
.hmark small{color:var(--mut);font-size:.8rem}
.hmark:after{content:"";position:absolute;left:50%;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:var(--gold)}
.hmark.up{bottom:59px}.hmark.up:after{top:calc(100% + 2px)}
.hmark.down{top:61px}.hmark.down:after{bottom:calc(100% + 2px)}
.hmark.first{transform:none;align-items:flex-start}.hmark.first:after{left:7px}
.hmark.last{transform:translateX(-100%);align-items:flex-end}.hmark.last:after{left:auto;right:0;margin:0}
.hmark.cross:after{content:"✝";bottom:calc(100% - 8px);width:auto;height:auto;margin-left:-.45em;background:none;color:var(--gold);font-size:2.1rem;line-height:1}
.hsmall{color:var(--mut);font-size:.82rem}
.hjump{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.hjump button{display:flex;align-items:center;gap:10px;min-height:60px;padding:8px 14px;background:var(--p2);border:1px solid var(--line);border-radius:12px;color:var(--ink);font:inherit;font-weight:700;line-height:1.2;text-align:left;cursor:pointer}
.hjump svg,.hhead svg{flex:none;color:var(--gold)}
.hhead{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;margin-bottom:14px}
.hhead h2{display:flex;align-items:center;gap:10px;margin-bottom:4px}
.hhead p{color:var(--mut)}
.hhead .hquote{color:var(--ink);font-size:1.25rem;text-align:right}
.hquote small{display:block;color:var(--mut);font-size:.82rem}
.halso{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:14px!important;color:var(--mut)}
.hchip{display:flex;align-items:center;min-height:46px;padding:4px 16px;border:1px solid var(--line);border-radius:23px;background:none;color:var(--ink);font:inherit;font-size:.95rem;text-decoration:none;cursor:pointer}
.hfoot{display:flex;flex-direction:column;gap:4px;padding-top:18px;border-top:1px solid var(--line);color:var(--mut)}
.hfoot>b{color:var(--ink)}
@media (max-width:1100px){.hhero{min-height:600px}.hhero>.hpic img{object-position:76% 100%}.hwords{width:100%;justify-content:flex-start;padding:26px 30px;background:linear-gradient(180deg,rgba(16,18,34,.8) 36%,rgba(16,18,34,0) 56%)}}
@media (max-width:1000px){.home{padding:20px 20px 40px}.hwords h1{font-size:2.8rem}.hjump{grid-template-columns:repeat(2,minmax(0,1fr))}.htimehead{flex-wrap:wrap}}
@media (max-width:700px){.home{padding:0 14px 30px;gap:28px}.home h2{font-size:1.55rem}
  .hhero{flex-direction:column;min-height:0;margin:0 -14px;border-radius:0;background:none;color:var(--ink)}
  .hhero>.hpic{position:relative;height:232px;background:#1b2147}.hhero>.hpic img{object-position:90% 100%}
  .hwords{width:auto;padding:14px 14px 0;gap:6px;background:none;align-items:stretch}.hmotto{color:var(--gold);font-size:.9rem}.hwords h1{font-size:2.2rem}.hverse{font-size:1.24rem}
  .hbtns{flex-direction:column;gap:8px;margin-top:6px}.hbtns.three{display:flex;width:auto}.hhero .hbtn{border-color:var(--gold);background:var(--panel);color:var(--ink)}.hhero .hbtn.main{background:var(--gold);color:var(--bg)}
  .hgrid{grid-template-columns:minmax(0,1fr);gap:12px}.hlist{gap:10px}
  .hlist .hcard{flex-direction:row;min-height:108px}.hlist .hcard .hpic{flex:none;width:108px;padding-top:0}.hlist .htext{flex:1;justify-content:center;padding:10px 12px;gap:2px}.hlist .hq{font-size:1.12rem}.hlist .htext b{font-size:1.05rem}.hlist .hd{font-size:.9rem}
  .htime{padding:16px 14px}.htimehead .hbtn{width:100%}.hmark{font-size:.76rem}.hmark small{font-size:.72rem}.hjump{gap:10px}.hjump button{font-size:.94rem;padding:8px 10px}
  .hhead{flex-direction:column;align-items:flex-start;gap:6px}.hhead .hquote{text-align:left;font-size:1.12rem}}
@media (max-height:500px) and (orientation:landscape){.home{padding:10px 14px 24px;gap:22px}.home h2{font-size:1.35rem}
  .hhero{flex-direction:row;min-height:0;margin:0;border-radius:12px;background:#1b2147;color:#fffaf0}.hhero>.hpic{position:relative;order:2;flex:1;height:auto;min-width:0}.hhero>.hpic img{object-position:96% 100%}
  .hwords{width:56%;justify-content:center;padding:12px 16px;gap:4px;align-items:flex-start;background:none}.hmotto{color:#f4dd94;font-size:.85rem}.hwords h1{font-size:1.8rem}.hverse{font-size:1.05rem}.href{font-size:.8rem}
  .hbtns{flex-direction:row;flex-wrap:wrap;gap:8px;margin-top:4px}.home .hbtn{min-height:46px;padding:4px 12px;font-size:.95rem}.hhero .hbtn{border-color:#fffaf0;background:rgba(20,18,30,.55);color:#fffaf0}.hhero .hbtn.main{background:var(--gold);border-color:var(--gold);color:var(--bg)}
  .hbegin{grid-template-columns:repeat(3,minmax(0,1fr))}.hbegin .hcard .hpic{padding-top:40%}.hcard.big .hq{font-size:1.1rem}
  .hlist{grid-template-columns:repeat(2,minmax(0,1fr))}.hjump{grid-template-columns:repeat(4,minmax(0,1fr))}.hjump button{font-size:.85rem;min-height:48px}.hjump svg{display:none}}`;
