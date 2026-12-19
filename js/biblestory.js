// The Bible's own story in order: the foundation of the app. Years are human years (negative = BC).
// tell = books that tell this part [book, chapters]; also = books that belong to the same time.
// ev = [year or null, what happened, verses]. Dates before David follow an early Exodus (1446 BC, 1 Kings 6:1).
const BSTORY = [
  { t: 'Creation and the Fall', a: -4004, b: -2348, c: 'disputed', s: 'God makes a good world. Adam sins and death comes in. God promises a Saviour.',
    tell: [['Genesis', '1-5']], ev: [[-4004, 'God creates heaven and earth in six days', 'Genesis 1:1; Exodus 20:11'], [null, 'Adam and Eve sin. God promises the seed of the woman', 'Genesis 3:15'], [null, 'Cain kills Abel', 'Genesis 4:8'], [null, 'Enoch walks with God and is taken', 'Genesis 5:24']] },
  { t: 'The Flood and the nations', a: -2348, b: -2091, c: 'disputed', s: 'God judges the wicked world with a flood and saves Noah. At Babel He scatters the people into nations.',
    tell: [['Genesis', '6-11']], ev: [[-2348, 'The Flood. Eight people are saved in the ark', 'Genesis 7:11-13; 1 Peter 3:20'], [null, 'The rainbow covenant', 'Genesis 9:13'], [-2242, 'The tower of Babel', 'Genesis 11:9']] },
  { t: 'Abraham, Isaac, Jacob and Joseph', a: -2091, b: -1805, c: 'about', s: 'God chooses one family. Through it all the families of the earth will be blessed.',
    tell: [['Genesis', '12-50']], also: ['Job'], ev: [[-2091, 'God calls Abraham', 'Genesis 12:1-3'], [-2066, 'Isaac is born', 'Genesis 21:2-3'], [null, 'Jacob receives the name Israel', 'Genesis 32:28'], [null, 'Joseph is sold into Egypt and later rules there', 'Genesis 37:28; Genesis 41:41'], [-1876, "Jacob's family moves to Egypt", 'Genesis 46:27']] },
  { t: 'Egypt and the Exodus', a: -1805, b: -1446, c: 'about', s: 'Israel becomes a nation of slaves. God sends Moses, ten plagues and the Passover, and brings them out.',
    tell: [['Exodus', '1-15']], ev: [[-1526, 'Moses is born', 'Exodus 2:1-10'], [null, 'God speaks from the burning bush', 'Exodus 3:14'], [-1446, 'The Passover and the Exodus', 'Exodus 12:13; Exodus 12:40-41'], [-1446, 'Israel crosses the Red Sea', 'Exodus 14:21-22']] },
  { t: 'Forty years in the wilderness', a: -1446, b: -1406, c: 'about', s: 'God gives His Law and the tabernacle. Israel will not believe, and walks in the desert for 40 years.',
    tell: [['Exodus', '16-40'], ['Leviticus', '1-27'], ['Numbers', '1-36'], ['Deuteronomy', '1-34']], ev: [[-1446, 'The Ten Commandments at Sinai', 'Exodus 20:1-17'], [-1445, 'The tabernacle is set up', 'Exodus 40:17'], [null, 'Twelve spies. The people refuse to go in', 'Numbers 14:33-34'], [null, 'The brass serpent is lifted up', 'Numbers 21:8-9; John 3:14'], [-1406, 'Moses dies', 'Deuteronomy 34:5']] },
  { t: 'Into the promised land', a: -1406, b: -1380, c: 'about', s: 'Joshua leads Israel over the Jordan. God gives them the land He promised to Abraham.',
    tell: [['Joshua', '1-24']], ev: [[-1406, 'Israel crosses the Jordan, and Jericho falls', 'Joshua 3:17; Joshua 6:20'], [null, 'The land is divided among the tribes', 'Joshua 14:1-2'], [null, 'Joshua calls the people to serve the LORD', 'Joshua 24:15']] },
  { t: 'The time of the Judges', a: -1380, b: -1050, c: 'about', s: 'Israel sins, suffers, cries to God and is saved, again and again. There is no king.',
    tell: [['Judges', '1-21'], ['Ruth', '1-4'], ['1 Samuel', '1-8']], ev: [[null, 'Deborah and Barak', 'Judges 4:4-9'], [null, 'Gideon and his 300 men', 'Judges 7:7'], [null, 'Samson', 'Judges 16:30'], [null, "Ruth marries Boaz and enters David's family line", 'Ruth 4:17'], [null, 'Samuel, the last judge', '1 Samuel 7:15']] },
  { t: 'One kingdom: Saul, David and Solomon', a: -1050, b: -931, c: 'about', s: "Israel has three kings. God promises that David's throne will last for ever.",
    tell: [['1 Samuel', '9-31'], ['2 Samuel', '1-24'], ['1 Kings', '1-11'], ['1 Chronicles', '1-29'], ['2 Chronicles', '1-9']], also: ['Psalms', 'Proverbs', 'Ecclesiastes', 'Song of Solomon'], ev: [[-1050, 'Saul becomes the first king', '1 Samuel 10:24'], [-1010, 'David becomes king', '2 Samuel 5:3-4'], [null, "God's covenant with David", '2 Samuel 7:16'], [-966, 'Solomon begins the Temple', '1 Kings 6:1']] },
  { t: 'Two kingdoms: Israel and Judah', a: -931, b: -586, c: 'about', s: 'The kingdom breaks in two. God sends prophets to both. Israel falls to Assyria, and Judah to Babylon.',
    tell: [['1 Kings', '12-22'], ['2 Kings', '1-25'], ['2 Chronicles', '10-36']], also: ['Joel', 'Jonah', 'Amos', 'Hosea', 'Isaiah', 'Micah', 'Nahum', 'Zephaniah', 'Habakkuk', 'Jeremiah'], ev: [[-931, 'The kingdom divides', '1 Kings 12:16-20'], [-870, 'Elijah on Mount Carmel', '1 Kings 18:38-39'], [-722, 'Assyria takes Samaria, the capital of Israel', '2 Kings 17:6'], [-701, 'God saves Jerusalem in the days of Hezekiah', '2 Kings 19:35-36'], [-605, 'Daniel is taken to Babylon', 'Daniel 1:1-6'], [-586, 'Babylon burns Jerusalem and the Temple', '2 Kings 25:8-10']] },
  { t: 'The exile in Babylon', a: -586, b: -538, c: 'about', s: 'Judah lives as captives for its sin. Daniel sees the kingdoms that are to come.',
    tell: [['Daniel', '1-12'], ['Ezekiel', '1-48']], also: ['Lamentations', 'Obadiah'], ev: [[null, "Nebuchadnezzar's dream of the great image", 'Daniel 2:31-45'], [null, 'Ezekiel sees the dry bones', 'Ezekiel 37:1-14'], [-539, 'Babylon falls in one night', 'Daniel 5:30-31'], [null, 'Daniel in the lions den', 'Daniel 6:22']] },
  { t: 'The return to Jerusalem', a: -538, b: -430, c: 'about', s: 'Persia lets the Jews go home. They build the Temple and the wall again, and wait for Messiah.',
    tell: [['Ezra', '1-10'], ['Esther', '1-10'], ['Nehemiah', '1-13']], also: ['Haggai', 'Zechariah', 'Malachi'], ev: [[-538, 'Cyrus sends the Jews home', 'Ezra 1:1-3'], [-516, 'The second Temple is finished', 'Ezra 6:15'], [-479, 'Esther becomes queen', 'Esther 2:17'], [-444, 'Nehemiah rebuilds the wall', 'Nehemiah 6:15'], [-430, 'Malachi, the last Old Testament prophet', 'Malachi 4:5-6']] },
  { t: 'Between the Testaments', a: -430, b: -4, c: 'about', s: 'For about 400 years no Bible book is written. Daniel had already foretold what would happen.',
    tell: [], ev: [[-332, 'Alexander the Great takes the land, as Daniel had foretold', 'Daniel 8:21'], [-167, 'Antiochus defiles the Temple, and the Maccabees fight back', 'Daniel 11:31-32'], [-63, 'Rome takes Jerusalem', 'Daniel 2:40']] },
  { t: 'The life of Jesus Christ', a: -4, b: 33, c: 'disputed', s: 'The promised Saviour is born, dies for our sins on the cross, and rises again the third day.',
    tell: [['Matthew', '1-28'], ['Mark', '1-16'], ['Luke', '1-24'], ['John', '1-21']], ev: [[-4, 'Jesus is born in Bethlehem', 'Luke 2:4-7; Micah 5:2'], ['baptism', 'Jesus is baptized', 'Matthew 3:16-17'], ['cross', 'The Cross', 'John 19:30; Isaiah 53:5'], ['cross', 'He rises again', 'Matthew 28:6; 1 Corinthians 15:3-4']] },
  { t: 'The church begins', a: 33, b: 95, c: 'about', s: 'The Holy Spirit comes. The gospel goes from Jerusalem to Rome, and the apostles write the New Testament.',
    tell: [['Acts', '1-28']], also: ['James', 'Galatians', '1 Thessalonians', '2 Thessalonians', '1 Corinthians', '2 Corinthians', 'Romans', 'Ephesians', 'Philippians', 'Colossians', 'Philemon', 'Titus', '1 Timothy', '1 Peter', 'Jude', '2 Timothy', '2 Peter', 'Hebrews', '1 John', '2 John', '3 John'], ev: [['cross', 'Pentecost', 'Acts 2:1-4'], [34, 'Saul, later called Paul, meets Christ', 'Acts 9:3-6'], [49, 'The meeting at Jerusalem', 'Acts 15:11'], [60, 'Paul comes to Rome', 'Acts 28:16'], [70, 'The Temple is destroyed, as Jesus said', 'Matthew 24:2'], [95, 'John sees the Revelation on Patmos', 'Revelation 1:9']] },
  { t: 'The church age: today', a: 95, b: 2026, c: 'about', s: 'The gospel goes to all nations while we wait for the Lord. This is where we are now.',
    tell: [['Revelation', '1-3']], ev: [[null, 'Christ speaks to seven churches', 'Revelation 1:11'], [null, 'The gospel to every creature', 'Mark 16:15'], [1948, 'Israel is a nation again', 'Ezekiel 37:21']] },
  { t: 'What is still to come', a: 2026, b: 2100, c: 'future', s: 'The Rapture, the Tribulation, the return of Christ, His Kingdom, and a new heaven and new earth. No dates are given.',
    tell: [['Revelation', '4-22']], ev: [[null, 'The Rapture', '1 Thessalonians 4:16-17'], [null, 'The seven years of Tribulation', 'Daniel 9:27'], [null, 'Christ returns and reigns 1,000 years', 'Revelation 19:11; Revelation 20:4'], [null, 'New heaven and new earth', 'Revelation 21:1-4']] },
];
// When the story inside each book takes place, in Bible order: [first year, last year]. Letters use the year they were written.
// Psalms, the wisdom books and the prophets use the time of their main writer.
const BOOK_STORY = [[-4004, -1805], [-1526, -1445], [-1445, -1445], [-1445, -1406], [-1406, -1406], [-1406, -1380], [-1380, -1050], [-1120, -1100], [-1100, -1010], [-1010, -970], [-970, -853], [-853, -560], [-1010, -970], [-970, -538], [-538, -457], [-445, -430], [-483, -473], [-2000, -1900], [-1010, -450], [-970, -931], [-970, -931], [-970, -931], [-740, -681], [-627, -580], [-586, -586], [-593, -571], [-605, -536], [-755, -715], [-830, -830], [-760, -750], [-586, -586], [-780, -760], [-735, -700], [-650, -612], [-625, -620], [-609, -605], [-520, -520], [-520, -518], [-430, -430],
  [-5, 33], [29, 33], [-5, 33], [29, 33], [33, 62], [57, 57], [55, 55], [56, 56], [49, 49], [62, 62], [62, 62], [62, 62], [51, 51], [51, 51], [64, 64], [67, 67], [63, 63], [62, 62], [68, 68], [48, 48], [64, 64], [67, 67], [90, 90], [90, 90], [90, 90], [65, 65], [95, 95]];
// Genesis 5, 11, 21, 25, 35, 47 and 50: [name, year born after Creation, years lived]
const GENLIVES = [['Adam', 0, 930], ['Seth', 130, 912], ['Enos', 235, 905], ['Cainan', 325, 910], ['Mahalaleel', 395, 895], ['Jared', 460, 962], ['Enoch', 622, 365], ['Methuselah', 687, 969], ['Lamech', 874, 777], ['Noah', 1056, 950], ['Shem', 1558, 600], ['Arphaxad', 1658, 438], ['Salah', 1693, 433], ['Eber', 1723, 464], ['Peleg', 1757, 239], ['Reu', 1787, 239], ['Serug', 1819, 230], ['Nahor', 1849, 148], ['Terah', 1878, 205], ['Abraham', 2008, 175], ['Isaac', 2108, 180], ['Jacob', 2168, 147], ['Joseph', 2259, 110]];
const FLOOD_AM = 1656;

const chYears = h => h.c === 'future' ? 'No dates given' : `${h.a < 0 && h.b < 0 ? fy(astro(h.a)).replace(' BC', '') : fy(astro(h.a))} to ${h.b === 2026 ? 'today' : h.b === 33 ? fy(crossYear()) : fy(astro(h.b))}`;
const chEvYear = y => y === null ? '' : fy(y === 'cross' ? crossYear() : y === 'baptism' ? crossYear() - 4 : astro(y));
const chBook = (n, ch) => { const id = bookId(n), [a, b] = ch ? ch.split('-') : [1]; return `<a class="bk ${id < 40 ? 'ot' : 'nt'}" href="#/bible/${id}/${a}"><b>${esc(bookName(id))}${ch ? ` ${a}${b ? '–' + b : ''}` : ''}</b><span>written about ${bookYear(BOOK_DATES[id - 1][1])}</span></a>`; };
const CH_ART = (() => {
  const A = Art, C = A.C, tent = (x, y, s) => A.path(`M${x - 60 * s},${y} L${x},${y - 72 * s} L${x + 60 * s},${y}Z`, C.cream) + A.path(`M${x - 14 * s},${y} L${x},${y - 46 * s} L${x + 14 * s},${y}Z`, C.brown);
  return [
    () => ERA_ART[0],
    () => A.sky('day') + [['#c8645a', 250], ['#e8a552', 232], ['#f4dd94', 214], ['#8fb36b', 196], ['#7fb3d0', 178]].map(([c, r]) => `<circle cx="400" cy="380" r="${r}" fill="none" stroke="${c}" stroke-width="18" opacity=".85"/>`).join('') + A.mountain(660, 400, 260, 150, '#8d7f6a') + A.sea(350) + A.path('M230,320 H570 L530,400 H270Z', C.brown) + A.rect(300, 262, 200, 60, '#a9773f') + A.path('M286,264 L400,222 L514,264Z', '#6b4529') + A.rect(380, 280, 40, 30, '#3b2416'),
    () => A.sky('night') + A.stars(90, 300, 12) + A.ground(390, '#a88a58', '#86693f') + tent(220, 420, 1.7) + tent(600, 410, 1.2) + A.person(400, 440, 1.5, { robe: '#8e2f2a', beard: true, hair: '#d9d3c3' }) + A.palm(710, 420, 1.3),
    () => ERA_ART[1],
    () => SCENES.brazen(),
    () => A.sky('day') + A.ground(390, '#c9a35e', '#a8824a') + A.city(400, 392, 2.2, '#d9b67c', '#a9814a') + A.crowd(80, 456, 640, 14, .7),
    () => A.sky('dusk') + A.mountain(230, 400, 420, 230, '#6b5a5f') + A.mountain(600, 400, 380, 180, '#7d6474') + A.ground(392, '#7d7a48', '#5c5a34') + A.army(90, 455, 260, 7, .75) + A.army(470, 455, 260, 7, .75) + A.fires(370, 440, 70, 3, .7),
    () => ERA_ART[2],
    () => A.sky('dusk') + A.ground(380, '#8d7f52', '#665a38') + A.city(200, 384, 1.5) + A.city(600, 384, 1.5, '#cdbfa2', '#8f826a') + A.crown(200, 170, 1.7) + A.crown(600, 170, 1.7, '#c5cbd0') + A.path('M385,0 L425,120 L378,240 L420,360 L392,500 L440,500 L456,360 L416,240 L462,120 L425,0Z', '#1f2419') + A.label(200, 460, 'Israel', 32) + A.label(600, 460, 'Judah', 32),
    () => ERA_ART[3],
    () => A.sky('day') + A.ground(380, '#b79a62', '#967b4a') + A.temple(400, 384, 1.7) + A.rect(60, 400, 250, 44, '#a08f6c') + A.rect(490, 400, 250, 44, '#a08f6c') + A.crowd(100, 470, 600, 12, .72),
    () => ERA_ART[4],
    () => ERA_ART[5],
    () => SCENES.pentecost(),
    () => ERA_ART[9],
    () => SCENES.newjerusalem(),
  ];
})();
const livesChart = () => { const max = 2400, p = y => (y / max * 100).toFixed(2) + '%';
  return `<section class="lives" id="lives"><h3>${ceb('Genesis: lives from Adam to Joseph')}</h3><p>Each bar is one life. Where bars stand above each other, the people lived at the same time. Adam was still alive when Lamech, the father of Noah, was born.</p>
    <div class="lrow lhead"><span></span><div>${[0, 500, 1000, 1500, 2000].map(y => `<i style="left:${p(y)}">${y}</i>`).join('')}</div></div>
    ${GENLIVES.map(([n, b, l]) => `<div class="lrow"><span>${n}</span><div><em style="left:${p(FLOOD_AM)}"></em><b class="${b < 1056 ? '' : b < 2008 ? 'after' : 'fam'}" style="left:${p(b)};width:${p(l)}" title="${n}: born in year ${b}, lived ${l} years"></b><u style="${b + l > 1900 ? `right:calc(100% - ${p(b)} + 5px)` : `left:calc(${p(b + l)} + 5px)`}">${l}</u></div></div>`).join('')}
    <p class="hint">The numbers along the top are years after Creation. The number beside each bar is how many years the person lived. Enoch did not die: God took him (Genesis 5:24). The blue line is the Flood, in year ${FLOOD_AM}. These are added up from the ages in Genesis 5 and 11, with Abraham born when Terah was 130 (Genesis 11:32; Acts 7:4). Some Bible teachers believe the lists leave out names, so BC years for this time are disputed.</p></section>`; };

function viewStory(el, [n]) {
  el.innerHTML = `<div class="page"><h1>${ceb('The Bible story in order')}</h1><p class="lead">${ceb('From Creation in Genesis to the New Jerusalem in Revelation, in 16 parts. Each part shows the years, what happened, and the books that tell it.')}</p>${langNote()}
    <p class="hint">The large years tell when things happened. "Written about" tells when the book was written. Moses wrote Genesis long after Creation, so the two are different.</p>
    <div class="chjump" aria-label="Go to a part">${BSTORY.map((h, i) => `<button data-c="${i}" title="${esc(h.t)}" aria-label="Part ${i + 1}, ${esc(h.t)}">${i + 1}</button>`).join('')}</div>
    <ol class="chs">${BSTORY.map((h, i) => `<li id="ch-${i + 1}" class="${i < 12 ? 'ot' : 'nt'}"><span class="chn">${i + 1}</span><div class="chtop"><div class="chpic">${Art.svg(CH_ART[i]())}</div><div><time>${h.c === 'about' ? 'about ' : ''}${chYears(h)}${h.c === 'disputed' ? ' <small>(dates disputed)</small>' : ''}</time><h2>${esc(h.t)}</h2><p>${esc(h.s)}</p></div></div>
      ${h.tell.length ? `<h3>${ceb('Read it in')}</h3><div class="bks">${h.tell.map(([b, c]) => chBook(b, c)).join('')}</div>` : ''}${h.also ? `<h3>${ceb(i === 13 ? 'Letters written in this time' : 'Other books of this time')}</h3><div class="bks">${h.also.map(b => chBook(b)).join('')}</div>${i === 2 ? '<p class="hint">The date of Job is debated. Many place his life in the time of Abraham.</p>' : ''}` : ''}
      <h3>${ceb('What happened')}</h3><ul class="chev">${h.ev.map(([y, x, r]) => `<li><time>${chEvYear(y)}</time><span>${esc(x)}. ${refLinks(r)}</span></li>`).join('')}</ul>${i === 2 ? livesChart() : ''}${i === 15 ? '<a class="btn main" href="#/end">End times chart</a>' : ''}</li>`).join('')}</ol>
    <p class="hint">The years before David follow the early date of the Exodus, 1446 BC, from 1 Kings 6:1. Other Bible teachers give different years.</p></div>`;
  const go = (i, b) => $(`#ch-${i}`, el)?.scrollIntoView({ block: 'start', behavior: b });
  $('.chjump', el).onclick = e => { if (e.target.dataset.c) go(+e.target.dataset.c + 1, calm() ? 'auto' : 'smooth'); };
  if (n) go(n, 'instant');
}
const storyPanel = i => { const h = BSTORY[i]; openPanel(`<h2>${i + 1}. ${esc(h.t)}</h2><p class="meta">${chYears(h)}${h.c === 'disputed' ? ', dates disputed' : ''}</p><span class="pic">${Art.svg(CH_ART[i]())}</span><p>${esc(h.s)}</p>${h.tell.length ? `<h3>${ceb('Read it in')}</h3><div class="bks">${h.tell.map(([b, c]) => chBook(b, c)).join('')}</div>` : ''}<h3>${ceb('What happened')}</h3><ul class="chev">${h.ev.map(([y, x, r]) => `<li><time>${chEvYear(y)}</time><span>${esc(x)}. ${refLinks(r)}</span></li>`).join('')}</ul><a class="btn main" href="#/story/${i + 1}">${ceb('Open the Bible story')}</a><div class="row between">${i ? `<button class="btn" data-act="ch:${i - 1}">‹ ${t('prev')}</button>` : '<span></span>'}${i < 15 ? `<button class="btn" data-act="ch:${i + 1}">${t('next')} ›</button>` : ''}</div>`); };
