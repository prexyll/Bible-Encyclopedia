// The seven dispensations, in human years (negative = BC). No length is given for Innocence, and no date for the Kingdom.
const DISPS = [
  { t: 'Innocence', when: 'Eden. The Bible does not say how long', a: -4004, s: 'Adam and Eve live in the garden without sin. God gives them everything, with one command.', tell: [['Genesis', '1-3']],
    q: [['The test', 'Do not eat from the tree of the knowledge of good and evil', 'Genesis 2:16-17'], ['What man did', 'Adam and Eve ate', 'Genesis 3:6'], ['Judgment', 'Death came in, and they were sent out of Eden', 'Genesis 3:19; Genesis 3:24'], ['God’s grace', 'He promised a Saviour and made them coats of skins', 'Genesis 3:15; Genesis 3:21']] },
  { t: 'Conscience', when: 'From the Fall to the Flood, about 4004 to 2348 BC (dates disputed)', a: -4004, s: 'Now people know good and evil. Each one is to do what is right and to come to God by a blood sacrifice.', tell: [['Genesis', '4-8']],
    q: [['The test', 'Do well, and come to God by faith', 'Genesis 4:7; Hebrews 11:4'], ['What man did', 'Every thought of the heart was evil', 'Genesis 6:5'], ['Judgment', 'The Flood', 'Genesis 7:21-23'], ['God’s grace', 'Noah found grace, and eight people were saved in the ark', 'Genesis 6:8; 1 Peter 3:20']] },
  { t: 'Human Government', when: 'From the Flood to Abraham, about 2348 to 2091 BC (dates disputed)', a: -2348, s: 'God gives people the duty to rule and to punish murder, and tells them to fill the earth.', tell: [['Genesis', '9-11']],
    q: [['The test', 'Rule justly, and fill the earth', 'Genesis 9:1; Genesis 9:6'], ['What man did', 'They stayed together and built the tower of Babel to make a name', 'Genesis 11:4'], ['Judgment', 'God mixed their languages and scattered them', 'Genesis 11:7-9'], ['God’s grace', 'He gave the rainbow promise, and then called Abram', 'Genesis 9:13; Genesis 12:1']] },
  { t: 'Promise', when: 'From Abraham to Sinai, about 2091 to 1446 BC', a: -2091, s: 'God chooses Abraham and promises him a land, a nation and a blessing for all families of the earth.', tell: [['Genesis', '12-50'], ['Exodus', '1-18']],
    q: [['The test', 'Believe the promise, and live in the land', 'Genesis 12:1-3; Genesis 26:2-3'], ['What man did', 'The family often doubted, and settled in Egypt', 'Genesis 12:10; Genesis 47:27'], ['Judgment', 'They became slaves in Egypt', 'Exodus 1:13-14'], ['God’s grace', 'He remembered His promise and brought them out by the blood of the lamb', 'Exodus 2:24; Exodus 12:13']] },
  { t: 'Law', when: 'From Sinai to the Cross, about 1446 BC to the death of Christ', a: -1446, s: 'God gives Israel His Law through Moses. The Law shows sin and leads to Christ. It never saved anyone.', tell: [['Exodus', '19-40'], ['Matthew', '1-27']],
    q: [['The test', 'Obey all that the Lord has said', 'Exodus 19:5-8'], ['What man did', 'Israel broke the Law and rejected the Messiah', '2 Kings 17:15; Acts 2:23'], ['Judgment', 'Exile, and later the nation scattered into all countries', '2 Kings 17:18; Luke 21:24'], ['God’s grace', 'Christ kept the Law and died for our sins', 'Galatians 3:13; Galatians 3:24']] },
  { t: 'Grace', when: 'From the Cross and Pentecost until the Rapture. We live here now', a: 33, s: 'Salvation is offered to every person, Jew and Gentile, through faith in the finished work of Christ. This is the church age.', tell: [['Acts', '2-28'], ['Romans', '1-16'], ['Ephesians', '1-6']],
    q: [['The test', 'Believe on the Lord Jesus Christ', 'John 3:18; Acts 16:31'], ['What man does', 'Many refuse Him, and many keep only a form of godliness', 'John 5:40; 2 Timothy 3:1-5'], ['Judgment', 'After the church is caught up, the Tribulation comes on the world', '1 Thessalonians 4:16-17; Revelation 6:17'], ['God’s grace', 'Whoever believes is saved now, as a gift', 'John 1:17; Ephesians 2:8-9']] },
  { t: 'Kingdom', when: 'The 1,000 years. The Bible gives no date', a: null, s: 'Christ returns and rules the whole earth from Jerusalem for a thousand years, in peace and justice.', tell: [['Isaiah', '11-12'], ['Zechariah', '14-14'], ['Revelation', '20-20']],
    q: [['The test', 'Obey and worship the King', 'Psalms 2:12; Zechariah 14:16-17'], ['What man will do', 'When Satan is let loose, many will follow him', 'Revelation 20:7-8'], ['Judgment', 'Fire from heaven, and then the great white throne', 'Revelation 20:9; Revelation 20:11-15'], ['God’s grace', 'A new heaven and a new earth, with no more death', 'Revelation 21:1-4']] },
];
const DISP_ART = (() => {
  const A = Art, C = A.C, tower = A.rep(6, i => A.rect(290 + i * 20, 340 - i * 50, 220 - i * 40, 52, i % 2 ? '#a9814a' : '#c79d62') + A.rep(Math.max(1, 5 - i), j => A.rect(304 + i * 20 + j * 42, 356 - i * 50, 12, 24, '#5b3a26')));
  const tablet = x => A.path(`M${x},300 V190 A38,38 0 0 1 ${x + 76},190 V300Z`, '#d9d3c3') + A.rep(5, i => A.rect(x + 14, 196 + i * 20, 48, 6, '#8b8169'));
  return [
    () => ERA_ART[0], () => CH_ART[1](),
    () => A.sky('day') + A.ground(380, '#c9a35e', '#a8824a') + tower + A.crowd(60, 462, 200, 5, .8) + A.crowd(540, 462, 200, 5, .8),
    () => CH_ART[2](),
    () => A.sky('dusk') + A.mountain(400, 400, 640, 330, '#8b6f4c') + A.glow(400, 80, 120) + A.ground(390, '#c7a765', '#9a7b45') + tablet(318) + tablet(406) + A.crowd(80, 468, 640, 13, .7),
    () => ERA_ART[5], () => SCENES.millennium(),
  ];
})();
const dispList = d => `<ul class="chev dq">${d.q.map(([k, x, r]) => `<li><time>${ceb(k)}</time><span>${esc(x)}. ${refLinks(r)}</span></li>`).join('')}</ul>`;
const DISP_VIEW = 'This is Biblical Truth — Rightly Divided, a dispensational view. The Bible uses the word "dispensation" (Ephesians 1:10; Ephesians 3:2), but it does not give a list of seven. In every dispensation people are saved by grace through faith, never by works (Genesis 15:6; Romans 4:3-5). Covenant theology reads the Bible as one covenant of grace. Some dispensational teachers count fewer or more than seven.';
function dispPanel(i) {
  const d = DISPS[i];
  openPanel(`<h2>${i + 1}. ${esc(tlw(d.t))}</h2><p class="meta">${esc(tlw(d.when))}</p><span class="pic">${Art.svg(DISP_ART[i]())}</span>${langNote()}<p>${esc(d.s)}</p>${dispList(d)}<p class="hint">${linkify(DISP_VIEW)}</p>
    <a class="btn main" href="#/dispensations/${i + 1}">${ceb('The 7 dispensations')}</a><div class="row between">${i ? `<button class="btn" data-act="disp:${i - 1}">‹ ${t('prev')}</button>` : '<span></span>'}${i < 6 ? `<button class="btn" data-act="disp:${i + 1}">${t('next')} ›</button>` : ''}</div>`);
}
function viewDisps(el, [n]) {
  el.innerHTML = `<div class="page"><h1>${ceb('The 7 dispensations')}</h1><p class="lead">A dispensation is a time when God gives people a certain trust and tests them in it. Each time people fail, God judges, and God shows grace.</p>${langNote()}
    <div class="chjump" aria-label="Go to a dispensation">${DISPS.map((d, i) => `<button data-c="${i}" title="${esc(d.t)}" aria-label="${i + 1}, ${esc(d.t)}">${i + 1}</button>`).join('')}</div>
    <ol class="chs">${DISPS.map((d, i) => `<li id="ch-${i + 1}" class="${i < 5 ? 'ot' : 'nt'}"><span class="chn">${i + 1}</span><div class="chtop"><div class="chpic">${Art.svg(DISP_ART[i]())}</div><div><time>${esc(d.when)}</time><h2>${esc(d.t)}</h2><p>${esc(d.s)}</p></div></div>${dispList(d)}<h3>${ceb('Read it in')}</h3><div class="bks">${d.tell.map(([b, c]) => chBook(b, c.replace(/^(\d+)-\1$/, '$1'))).join('')}</div></li>`).join('')}</ol>
    <h2>Good to know</h2><p>${linkify(DISP_VIEW)}</p><p>The Tribulation stands between Grace and the Kingdom. It is the last week of Daniel 9, when God deals with Israel again (${refLinks('Daniel 9:27')}).</p></div>`;
  const go = (i, b) => $(`#ch-${i}`, el)?.scrollIntoView({ block: 'start', behavior: b });
  $('.chjump', el).onclick = e => { if (e.target.dataset.c) go(+e.target.dataset.c + 1, calm() ? 'auto' : 'smooth'); };
  if (n) go(n, 'instant');
}
