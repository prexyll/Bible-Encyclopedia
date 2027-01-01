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
    tell: [], ev: [[-332, 'Alexander the Great takes the land, as Daniel had foretold', 'Daniel 8:21'], [-167, 'Antiochus defiles the Temple, a shadow of the Antichrist, and the Maccabees fight back', 'Daniel 11:31-32'], [-63, 'Rome takes Jerusalem', 'Daniel 2:40']] },
  { t: 'The life of Jesus Christ', a: -4, b: 33, c: 'disputed', s: 'The promised Saviour is born, dies for our sins on the cross, and rises again the third day.',
    tell: [['Matthew', '1-28'], ['Mark', '1-16'], ['Luke', '1-24'], ['John', '1-21']], ev: [[-4, 'Jesus is born in Bethlehem', 'Luke 2:4-7; Micah 5:2'], ['baptism', 'Jesus is baptized', 'Matthew 3:16-17'], ['cross', 'The Cross', 'John 19:30; Isaiah 53:5'], ['cross', 'He rises again', 'Matthew 28:6; 1 Corinthians 15:3-4']] },
  { t: 'The church begins', a: 33, b: 95, c: 'about', s: 'The Holy Spirit comes. The gospel goes from Jerusalem to Rome, and the apostles write the New Testament.',
    tell: [['Acts', '1-28']], also: ['James', 'Galatians', '1 Thessalonians', '2 Thessalonians', '1 Corinthians', '2 Corinthians', 'Romans', 'Ephesians', 'Philippians', 'Colossians', 'Philemon', 'Titus', '1 Timothy', '1 Peter', 'Jude', '2 Timothy', '2 Peter', 'Hebrews', '1 John', '2 John', '3 John'], ev: [['cross', 'Pentecost', 'Acts 2:1-4'], [34, 'Saul, later called Paul, meets Christ', 'Acts 9:3-6'], [49, 'The meeting at Jerusalem', 'Acts 15:11'], [60, 'Paul comes to Rome', 'Acts 28:16'], [70, 'The Temple is destroyed, as Jesus said', 'Matthew 24:2'], [95, 'John sees the Revelation on Patmos', 'Revelation 1:9']] },
  { t: 'The church age: today', a: 95, b: NOW, c: 'about', s: 'The gospel goes to all nations while we wait for the Lord. This is where we are now.',
    tell: [['Revelation', '1-3']], ev: [[null, 'Christ speaks to seven churches', 'Revelation 1:11'], [null, 'The gospel to every creature', 'Mark 16:15'], [1948, 'Israel is a nation again', 'Ezekiel 37:21']] },
  { t: 'What is still to come', a: NOW, b: NOW + 74, c: 'future', s: 'The Rapture, the Tribulation, the return of Christ, His Kingdom, and a new heaven and new earth. No dates are given.',
    tell: [['Revelation', '4-22']], ev: [[null, 'The Rapture', '1 Thessalonians 4:16-17'], [null, 'The seven years of Tribulation', 'Daniel 9:27'], [null, 'Armageddon: Christ comes back and defeats the armies', 'Revelation 16:16; Revelation 19:11-16'], [null, 'The Millennium: Christ reigns 1,000 years', 'Revelation 20:4'], [null, 'Satan is released: the final Gog and Magog rebellion, ended by fire from God', 'Revelation 20:7-10'], [null, 'The Great White Throne', 'Revelation 20:11-15'], [null, 'New heaven and new earth', 'Revelation 21:1-4']] },
];
// The last four parts of the timeline. The places on the chart are only an order: the Bible gives no dates.
const ENDS = [
  { t: 'The Rapture', u: 'Rapture', when: 'No date given', pic: 'rapture', s: 'Christ comes in the air and takes His church up to meet Him. The dead in Christ rise first.', tell: [['1 Thessalonians', '4'], ['1 Corinthians', '15'], ['John', '14']], pr: ['rapture', 'bema', 'throne'] },
  { t: 'The Tribulation', u: 'Tribulation', when: '7 years', pic: 'seals', s: 'The Antichrist makes a covenant for seven years and rules by a false peace. The seals are opened across the seven years, and the two witnesses prophesy in the first half. In the middle he defiles the Temple and Israel flees. In the Great Tribulation the trumpets sound, and the bowls of wrath come at the end.', tell: [['Daniel', '9-12'], ['Jeremiah', '30'], ['Matthew', '24'], ['2 Thessalonians', '2'], ['Revelation', '6-18']], pr: ['furnace', 'lions', 'timeend', 'olivet', 'woman', 'seals', 'sealed', 'trumpets', 'witnesses', 'mark', 'angels14', 'vials', 'babylon'] },
  { t: 'Armageddon', u: 'Armageddon', when: 'End of the 7 years', pic: 'coming', s: 'The armies of the world gather at Armageddon. Christ comes back with His saints and defeats them.', tell: [['Joel', '3'], ['Zechariah', '14'], ['Revelation', '16'], ['Revelation', '19']], pr: ['coming', 'olives', 'sheep', 'timeend'] },
  { t: 'The Millennium', u: 'Millennium', when: '1,000 years', pic: 'millennium', s: 'Satan is bound. Christ reigns from Jerusalem in peace for 1,000 years. Then Satan is released, and the final Gog and Magog rebellion is destroyed by fire from God (Revelation 20:7-10).', tell: [['Isaiah', '11'], ['Micah', '4'], ['Ezekiel', '40-48'], ['Revelation', '20-22']], pr: ['millennium', 'ezektemple', 'gog'] },
  { t: 'Eternity', u: 'Eternity', when: 'For ever', pic: 'newjerusalem', s: 'After the 1,000 years the dead stand before the Great White Throne. Death and hell and all whose names are not in the book of life are cast into the lake of fire. God makes a new heaven and a new earth, and the New Jerusalem comes down. God dwells with His people for ever.', tell: [['Revelation', '20-22'], ['Isaiah', '65'], ['2 Peter', '3']], pr: ['whitethrone', 'newjerusalem', 'timeend'] },
];
const FUT = PHASES.length - ENDS.length; // the first future part
// The Tribulation, event by event, in the order this app teaches. The Bible gives the order, not the dates.
// [half: 0 first half, 1 middle, 2 second half, title, verses, prophecy, day 0-2520 (7 years of 360 days; the middle is day 1260; places follow the owner's chart, no dates set)]
// The owner's chart (2027-01-01, Bible Drawing 71): seals across the seven years, trumpets from the middle ending with the seventh
// seal, vials at the end within the seventh trumpet; the two witnesses in the first half. Which day an event stands on is
// only for drawing: no verse dates a seal, trumpet or vial, and the great multitude has no time of its own.
const TRIB = [
  [0, 'Covenant with many for seven years', 'Daniel 9:27', 'weeks', 0],
  [0, 'Seal 1: white horse, Antichrist the false peace-maker', 'Revelation 6:1-2', 'seals', 0],
  [0, 'Two witnesses prophesy 1,260 days', 'Revelation 11:3-6', 'witnesses', 0],
  [0, 'They say: Peace and safety', '1 Thessalonians 5:3', 'weeks', 30],
  [0, 'Temple worship in Jerusalem again', 'Revelation 11:1-2; Daniel 9:27', 'weeks', 60],
  [0, '144,000 Jewish evangelists sealed', 'Revelation 7:1-8', 'sealed', 90],
  [0, 'Seal 2: red horse, war', 'Revelation 6:3-4', 'seals', 360],
  [0, 'Seal 3: black horse, famine', 'Revelation 6:5-6', 'seals', 720],
  [0, 'Seal 4: pale horse, death and hell', 'Revelation 6:7-8', 'seals', 1080],
  [1, 'The two witnesses killed, raised and taken up', 'Revelation 11:7-12', 'witnesses', 1260],
  [1, 'War in heaven, Satan cast down', 'Revelation 12:7-9', 'woman', 1260],
  [1, 'The beast’s deadly wound healed', 'Revelation 13:3', 'mark', 1260],
  [1, 'Antichrist defiles the Temple: abomination of desolation', 'Daniel 9:27; Matthew 24:15; 2 Thessalonians 2:4', 'weeks', 1260],
  [1, 'Israel flees to the wilderness', 'Revelation 12:6; Revelation 12:14; Matthew 24:16', 'woman', 1260],
  [2, 'The Great Tribulation begins', 'Matthew 24:21; Daniel 12:1', 'timeend', 1260],
  [2, 'The beast rules 42 months', 'Revelation 13:5-7', 'mark', 1260],
  [2, 'Trumpet 1: hail and fire, a third burned', 'Revelation 8:7', 'trumpets', 1260],
  [2, 'The false prophet and the image', 'Revelation 13:11-15', 'mark', 1275],
  [2, 'The mark of the beast: 666', 'Revelation 13:16-18', 'mark', 1290],
  [2, 'Three angels warn the earth', 'Revelation 14:6-11', 'angels14', 1320],
  [2, 'Seal 5: the martyrs under the altar', 'Revelation 6:9-11', 'seals', 1440],
  [2, 'Trumpet 2: a burning mountain in the sea', 'Revelation 8:8-9', 'trumpets', 1440],
  [2, 'Trumpet 3: the star Wormwood', 'Revelation 8:10-11', 'trumpets', 1620],
  [2, 'Seal 6: great earthquake, stars fall', 'Revelation 6:12-17', 'seals', 1800],
  [2, 'Trumpet 4: sun, moon, stars a third dark', 'Revelation 8:12', 'trumpets', 1800],
  [2, 'A great multitude saved', 'Revelation 7:9-14', 'sealed', 1980],
  [2, 'Trumpet 5: locusts from the pit', 'Revelation 9:1-11', 'trumpets', 1980],
  [2, 'Trumpet 6: a third of men killed', 'Revelation 9:13-19', 'trumpets', 2160],
  [2, 'Seal 7: silence in heaven', 'Revelation 8:1-2', 'seals', 2160],
  [2, 'Trumpet 7: then come the bowls', 'Revelation 11:15; Revelation 15:1', 'trumpets', 2340],
  [2, 'Bowl 1: sores on those with the mark', 'Revelation 16:2', 'vials', 2350],
  [2, 'Bowl 2: the sea as blood', 'Revelation 16:3', 'vials', 2375],
  [2, 'Bowl 3: rivers as blood', 'Revelation 16:4-7', 'vials', 2400],
  [2, 'Bowl 4: scorching sun', 'Revelation 16:8-9', 'vials', 2425],
  [2, 'Bowl 5: darkness', 'Revelation 16:10-11', 'vials', 2450],
  [2, 'Bowl 6: Euphrates dried up', 'Revelation 16:12-16', 'vials', 2470],
  [2, 'Bowl 7: the great earthquake', 'Revelation 16:17-21', 'vials', 2490],
  [2, 'Babylon falls in one hour', 'Revelation 18:2; Revelation 18:10', 'babylon', 2500],
  [2, 'Marriage of the Lamb in heaven', 'Revelation 19:7-9', 'coming', 2505],
  [2, 'Armies gather at Armageddon', 'Revelation 16:16; Revelation 19:19', 'coming', 2515],
];
// After the 1,000 years, for ever. [title, verses, prophecy]
const ETERNAL = [
  ['The Great White Throne', 'Revelation 20:11-12', 'whitethrone'],
  ['The dead judged by their works', 'Revelation 20:12-13', 'whitethrone'],
  ['The lost cast into the lake of fire', 'Revelation 20:14-15; Revelation 21:8', 'whitethrone'],
  ['A new heaven and a new earth', 'Revelation 21:1; Isaiah 65:17; 2 Peter 3:13', 'newjerusalem'],
  ['The New Jerusalem comes down', 'Revelation 21:2; Revelation 21:10-11', 'newjerusalem'],
  ['God dwells with His people: no more tears', 'Revelation 21:3-4', 'newjerusalem'],
  ['The river and the tree of life', 'Revelation 22:1-2', 'newjerusalem'],
  ['They shall reign for ever and ever', 'Revelation 22:3-5', 'newjerusalem'],
];
// The order of Revelation 19-21 as this app teaches it. [title, verses, prophecy, shorter name for the timeline]
const REV_ORDER = [
  ['The Second Coming', 'Revelation 19:11-21', 'coming'],
  ['Satan bound', 'Revelation 20:1-3', 'millennium'],
  ['The Millennium', 'Revelation 20:4-6', 'millennium'],
  ['Satan released', 'Revelation 20:7', 'millennium'],
  ['Gog and Magog gather against the saints', 'Revelation 20:8-9', 'gog', 'Final Gog and Magog Rebellion'],
  ['Fire from God destroys the rebellion', 'Revelation 20:9', 'gog'],
  ['Satan cast into the lake of fire', 'Revelation 20:10', 'millennium'],
  ['The Great White Throne', 'Revelation 20:11-15', 'whitethrone'],
  ['A new heaven and a new earth', 'Revelation 21:1', 'newjerusalem'],
];
const KINGDOM_END = REV_ORDER.slice(3, 7); // what comes after the 1,000 years and before the Great White Throne
// What the text itself says, and what is interpretation. [heading, words, verses]
const GOG_NOTES = [
  ['What the Bible says', 'When the thousand years are expired, Satan is loosed and gathers Gog and Magog to battle. They surround the camp of the saints and the beloved city, fire comes down from God and devours them, and the devil is cast into the lake of fire. The Great White Throne comes next in John\u2019s vision.', 'Revelation 20:7-11'],
  ['How this chart reads it', 'Biblical Truth \u2014 Rightly Divided is premillennial: the Second Coming of Revelation 19 comes first, then a literal thousand years, then this last rebellion. That reading is interpretation. Other Christians read the thousand years as the present age.', 'Revelation 19:11-16; Revelation 20:4-6'],
  ['Compare Ezekiel 38-39', 'Ezekiel also names Gog and Magog, and fire falls there too. Ezekiel tells of an army from the north against Israel, seven months of burying and seven years of burning weapons, and does not mention the thousand years. Revelation names nations from the four quarters of the earth. The shared names do not by themselves make them one war. Some read them as one; many see two.', 'Ezekiel 38:2; Ezekiel 38:15; Ezekiel 38:22; Ezekiel 39:9; Ezekiel 39:12; Revelation 20:8'],
];
const TRIB_HALF = ['First 3½ years: Antichrist’s false peace, the two witnesses, seals 1 to 4', 'The middle: the Temple defiled, Israel flees', 'Last 3½ years: the Great Tribulation, seals 5 to 7, the trumpets and bowls'];
// The way to the chart of the seven years (Bible Drawing 71), in the reader's language.
const tribLink = () => `<a class="btn trib-link" href="#/study/visuals/71">${({ tl: 'Tsart ng Kapighatian: mga tatak, pakakak at mangkok', ceb: 'Tsart sa Kagul-anan: mga selyo, trompeta ug panaksan' })[LANG] || 'The Tribulation chart: seals, trumpets and vials'}</a>`;
const endMid = id => { const i = Math.max(0, ENDS.findIndex(e => e.pr.includes(id))), p = PHASES[FUT + i]; return (p[1] + p[2]) / 2; };
const endPanel = i => { const e = ENDS[i], back = i === 4 ? 'rv:7' : i ? `end:${i - 1}` : 'ch:14', next = i === 3 ? 'ke:0' : i < 3 ? `end:${i + 1}` : ''; openPanel(`<h2>${esc(tlw(e.t))}</h2><p class="meta">${tlw(e.when)}</p><span class="pic">${Art.svg(SCENES[e.pic]())}</span>${langNote()}<p>${esc(e.s)}</p><h3>${ceb('Read it in')}</h3><div class="bks">${e.tell.map(([b, c]) => chBook(b, c)).join('')}</div><h3>${t('prophecy')}</h3>${e.pr.filter(p => !['furnace', 'lions'].includes(p)).map(p => pChip(pById(p))).join('')}<p class="hint">This order follows Biblical Truth — Rightly Divided, a pretribulation view. Other Christians order some events differently. The Bible gives no dates for these events.</p>${i === 1 ? `<p>${tribLink()}</p>` : ''}<a class="btn main" href="#/end">${t('endtimes')}</a><div class="row between"><button class="btn" data-act="${back}">‹ ${t('prev')}</button>${next ? `<button class="btn" data-act="${next}">${t('next')} ›</button>` : ''}</div>`); };

// When what each book tells about took place, in Bible order: [first year, last year]. It is not when the book was written.
// A prophet's book stands on his ministry, a letter on the time it was sent, and Revelation on John's days at Patmos.
const BOOK_STORY = [[-4004, -1805], [-1805, -1445], [-1445, -1445], [-1445, -1406], [-1406, -1406], [-1406, -1380], [-1380, -1050], [-1120, -1100], [-1100, -1010], [-1010, -970], [-970, -852], [-853, -561], [-1010, -970], [-970, -538], [-538, -457], [-445, -430], [-483, -473], [-2091, -1805], [-1406, -538], [-970, -931], [-970, -931], [-970, -931], [-740, -700], [-627, -585], [-586, -586], [-593, -571], [-605, -536], [-755, -715], [-830, -830], [-767, -753], [-586, -586], [-793, -753], [-740, -700], [-663, -612], [-612, -605], [-640, -612], [-520, -520], [-520, -518], [-430, -430],
  [-5, 33], [29, 33], [-5, 33], [29, 33], [33, 62], [57, 57], [55, 55], [56, 56], [49, 49], [60, 62], [60, 62], [60, 62], [51, 51], [51, 51], [64, 64], [67, 67], [63, 63], [60, 62], [68, 68], [48, 48], [64, 64], [67, 67], [90, 90], [90, 90], [90, 90], [65, 65], [95, 95]];
// How sure those years are, one letter for each book: exact, about or disputed. data/timeline-books.js says why.
const BOOK_SURE = 'dddddddaaaaaaaaaadaaaaaaaeaadadaaaaaeeaaaaaaaaadaaaaaaaaaadaaaaaaa';
// Genesis 5, 11, 21, 25, 35, 47 and 50: [name, year born after Creation, years lived]
const GENLIVES = [['Adam', 0, 930], ['Seth', 130, 912], ['Enos', 235, 905], ['Cainan', 325, 910], ['Mahalaleel', 395, 895], ['Jared', 460, 962], ['Enoch', 622, 365], ['Methuselah', 687, 969], ['Lamech', 874, 777], ['Noah', 1056, 950], ['Shem', 1558, 600], ['Arphaxad', 1658, 438], ['Salah', 1693, 433], ['Eber', 1723, 464], ['Peleg', 1757, 239], ['Reu', 1787, 239], ['Serug', 1819, 230], ['Nahor', 1849, 148], ['Terah', 1878, 205], ['Abraham', 2008, 175], ['Isaac', 2108, 180], ['Jacob', 2168, 147], ['Joseph', 2259, 110]];
const FLOOD_AM = 1656;

const chYears = h => h.c === 'future' ? 'No dates given' : `${h.a < 0 && h.b < 0 ? fy(astro(h.a)).replace(' BC', '') : fy(astro(storyYear(h.a)))} to ${h.b === NOW ? 'today' : fy(astro(storyYear(h.b)))}`;
const chEvYear = y => y === null ? '' : fy(y === 'cross' ? crossYear() : y === 'baptism' ? atCross(29) : astro(y));
const chBook = (n, ch) => { const id = bookId(n), [a, b] = ch ? ch.split('-') : [1]; return `<a class="bk ${id < 40 ? 'ot' : 'nt'}" href="#/bible/${id}/${a}"><b>${esc(bookName(id))}${ch ? ` ${a}${b ? '–' + b : ''}` : ''}</b><span>${bookSpan(id - 1)}</span></a>`; };
// The pictures of the fifteen parts of the Timeline; the front page and the story use them too.
const ERA_ART = (() => {
  const A = Art, sc = (sky, y, inner, g) => A.sky(sky) + A.ground(y, g?.[0], g?.[1]) + inner, r = [];
  r.push(() => sc('day', 380, A.sun(620, 110, 40) + A.tree(260, 420, 2.6, '#6b8741', { fruit: A.C.purple }) + A.palm(560, 420, 2)));
  r.push(() => sc('dusk', 370, A.mountain(400, 390, 420, 290, '#8b6f4c') + A.glow(400, 100, 90) + A.palm(680, 430, 1.6), ['#c7a765', '#9a7b45']));
  r.push(() => sc('day', 380, A.temple(400, 400, 2.2) + A.crown(400, 60, 1.2)));
  r.push(() => sc('dusk', 380, A.city(400, 400, 2.4, '#5d7fb0', '#44639a') + A.lion(130, 430, 1.1)));
  r.push(() => sc('night', 380, A.stars(50, 300, 9) + A.scroll(400, 250, 1.9)));
  r.push(() => sc('dusk', 380, A.rays(400, 190, 230) + A.glow(400, 190, 190) + A.mountain(400, 440, 620, 120, '#59633a') + A.cross(400, 340, 1.35)));
  r.push(() => sc('night', 400, [160, 320, 480, 640].map(x => A.lampstand(x, 420, 1.8)).join('')));
  r.push(() => sc('day', 400, A.book(400, 260, 3)));
  r.push(() => sc('night', 380, A.stars(50, 300, 4) + A.mountain(240, 400, 420, 260, '#48506a', 1) + A.mountain(560, 400, 420, 200, '#39425c', 1) + A.flame(400, 430, 1.6)));
  r.push(() => sc('day', 390, A.globe(400, 230, 150) + A.book(400, 340, 1.6)));
  for (const id of ['rapture', 'seals', 'coming', 'millennium', 'newjerusalem']) r.push(() => SCENES[id]());
  return r.map(f => { try { return f(); } catch { return ''; } });
})();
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
const storyPanel = i => { const h = BSTORY[i]; openPanel(`<h2>${i + 1}. ${esc(tlw(h.t))}</h2><p class="meta">${chYears(h).replace(' to ', ` ${tlw('to')} `).replace('today', tlw('today')).replace('No dates given', tlw('No dates given'))}${h.c === 'disputed' ? ', ' + tlw('dates disputed') : ''}</p><span class="pic">${Art.svg(CH_ART[i]())}</span>${langNote()}<p>${esc(h.s)}</p>${h.tell.length ? `<h3>${ceb('Read it in')}</h3><div class="bks">${h.tell.map(([b, c]) => chBook(b, c)).join('')}</div>` : ''}<h3>${ceb('What happened')}</h3><ul class="chev">${h.ev.map(([y, x, r]) => `<li><time>${chEvYear(y)}</time><span>${esc(x)}. ${refLinks(r)}</span></li>`).join('')}</ul><a class="btn main" href="#/story/${i + 1}">${ceb('Open the Bible story')}</a>${i === 5 ? ` <a class="btn" href="#/map/tribes">${{ tl: 'Mapa ng labindalawang lipi', ceb: 'Mapa sa napulog duha ka banay' }[LANG] || 'Map of the twelve tribes'}</a>` : ''}<div class="row between">${i ? `<button class="btn" data-act="ch:${i - 1}">‹ ${t('prev')}</button>` : '<span></span>'}${i < 15 ? `<button class="btn" data-act="${i === 14 ? 'end:0' : `ch:${i + 1}`}">${t('next')} ›</button>` : ''}</div>`); };
