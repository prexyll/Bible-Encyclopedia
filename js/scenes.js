// One drawing per prophecy. P(n, ...) is the part of the picture for step n in db/prophecies.txt.
const SCENES = (() => {
  const { C, rep, rnd, G, P, path, line, circ, rect, ell, label, sky, ground, sea, glow, rays, star, stars, sun, moon, cloud, mountain, flame, fires, person, lord, angel, crowd, soldier, army,
    lion, bear, leopard, ram, goat, lamb, horse, rider, bow, sword, scales, monster, serpent, fish, crown, cross, tree, palm, city, temple, throne, lampstand, trumpet, bowl, scroll, book, globe, tomb, altar, hand, chain, key, ship, bone, rock, medal } = Art;
  const S = {};
  const seven = i => i < 3 ? 2 : 1; // ten horns on seven heads
  const dragon = (x, y, s, o = {}) => monster(x, y, s, { c: '#b5322a', d: '#7a1f1b', heads: 7, hornsOn: seven, crowns: true, ...o }); // Revelation 12:3

  // ---------- Messiah ----------
  S.seed = () => sky('day') + sun(690, 70, 26) + ground(390) +
    P(1, tree(150, 420, 2.3, '#6b8741', { fruit: C.purple }), serpent(168, 250, 1.05, '#4f6b2e')) +
    P(2, glow(360, 340, 110), person(360, 430, 1.5, { robe: '#4d87a0', veil: C.cream, arms: 'hold' }), circ(386, 350, 10, '#e3b98f'), path('M372,356 q16,-12 32,2 q-2,26 -18,26 q-14,-4 -14,-28Z', C.white)) +
    P(3, path('M470,410 C520,350 600,350 650,410Z', C.olive2), rays(560, 230, 130, 14), cross(560, 372, 1.15)) +
    P(4, path('M690,300 L738,300 L742,396 C744,410 700,414 676,410 C660,408 664,394 690,388Z', '#d9ab7c'), line('M676,408 H742 M692,372 L740,384 M692,340 L740,350', C.brown, 6), serpent(660, 440, 1.1, '#4f6b2e'));

  S.abraham = () => sky('night') + stars(60, 300, 5) + ground(400, '#8d7f52', '#665a38') +
    P(1, rep(12, i => star(60 + i * 24 + (i % 3) * 12, 60 + (i * 53) % 150, 7 + i % 4, C.gold2, 5, 'tw')), person(170, 440, 1.6, { robe: '#b98e58', beard: true, hair: '#d9d3c3', arms: 'up' })) +
    P(2, mountain(400, 410, 230, 110, '#7c7a4c'), path('M395,500 C380,470 420,450 400,412 L414,412 C440,450 410,470 440,500Z', C.water), palm(320, 430, .9), palm(480, 436, 1), path('M340,470 l34,-44 l34,44Z', C.cream), path('M374,426 l10,44 h-18Z', C.brown)) +
    P(3, rays(650, 250, 150, 16), globe(650, 250, 76), cross(650, 182, .42, C.gold2), crowd(570, 450, 170, 7, .75, { arms: 'up' }));

  S.passover = () => sky('dusk') + stars(30, 200) + moon(720, 70, 26) + ground(410, '#7c6b47', '#58492f') +
    P(1, lamb(130, 440, 1.7, { glow: true })) +
    P(2, rect(250, 190, 170, 240, '#c9a874'), rect(240, 176, 190, 20, '#9c7c4a'), rect(290, 250, 90, 180, C.brown), rect(278, 236, 14, 194, '#86592f'), rect(378, 236, 14, 194, '#86592f'), rect(272, 232, 126, 14, '#86592f'), path('M279,252 q7,30 1,60 q8,-4 11,-30 l-1,-32Z M380,250 q4,40 10,62 q4,-30 1,-62Z M300,234 q30,12 74,0 l-2,10 q-30,10 -70,0Z', C.blood)) +
    P(3, bone(520, 380, 1.9, -14), circ(520, 380, 64, 'none', `stroke="${C.gold}" stroke-width="5"`), label(520, 474, 'Not one broken', 22)) +
    P(4, rays(680, 220, 130), cross(680, 420, 1.35), lamb(672, 448, .9));

  S.brazen = () => sky('dawn') + ground(400, '#b48f58', '#8b6a3d') +
    P(1, person(110, 440, 1.3, { robe: '#8a5f94', rot: -78 }), serpent(90, 466, .7, '#7a4a2c'), serpent(250, 452, .6, '#7a4a2c'), serpent(196, 478, .5, '#5e3a24')) +
    P(2, rect(296, 140, 12, 280, C.brown), rect(256, 168, 92, 11, C.brown), line('M302,350 C346,330 258,306 302,284 C344,264 260,238 302,218 C330,204 316,170 338,160', C.bronze, 14), path('M330,166 C336,146 358,144 366,154 C356,166 342,172 330,166Z', C.bronze), glow(302, 230, 130, C.fire, .4)) +
    P(3, rays(560, 220, 170), cross(560, 420, 1.5)) +
    P(4, person(690, 440, 1.5, { robe: C.olive, arms: 'up', flip: true }), line('M668,300 L590,250', C.gold2, 4, 'stroke-dasharray="4 12" class="dash"'));

  S.sceptre = () => sky('night') + stars(50, 320, 9) + ground(410, '#5c6a3c', '#3d4828') +
    P(1, lion(130, 440, 1.2), G(230, 350, 1, rect(-5, -90, 10, 170, C.gold, 'rx="4"') + circ(0, -98, 15, C.gold2) + circ(0, -98, 7, C.red), { rot: 14 })) +
    P(2, rays(390, 110, 150, 16), star(390, 110, 46, C.gold2, 8, 'tw'), line('M390,160 V330', C.gold2, 3, 'opacity=".6"')) +
    P(3, throne(540, 440, 1.25), crown(540, 218, .9)) +
    P(4, path('M660,440 C672,420 670,396 666,376 H736 C732,396 734,420 748,440Z', C.brown), ell(701, 376, 35, 9, '#c39a64'), line('M700,376 C706,340 694,320 712,286', '#6b8741', 8), rep(6, i => ell(0, 0, 14, 6, '#93ad57', `transform="translate(${[690, 716, 688, 722, 700, 722][i]} ${[346, 336, 318, 306, 290, 280][i]}) rotate(${i % 2 ? -30 : 30})"`)));

  // Two visits, never one scene: shepherds at the manger on the night of the birth (Luke 2:8-20), and later the wise men in a house
  // (Matthew 2:11). No crowns: they are not called kings. Four figures on purpose, with words that the number is not told.
  const staff = (x, y) => line(`M${x},${y} V${y - 104} q0,-14 12,-12 q9,2 7,12`, C.brown, 4);
  const wrap = c => path('M-12,-84 C-14,-101 12,-103 13,-86 C14,-78 16,-68 12,-62 C9,-72 9,-80 6,-87 C-1,-91 -8,-89 -12,-84Z', c);
  const jar = (x, y, c) => path(`M${x - 8},${y} q-5,-13 4,-18 v-5 h8 v5 q9,5 4,18Z`, c);
  const casket = (x, y) => rect(x - 11, y - 14, 22, 14, C.gold, 'rx="2"') + line(`M${x - 11},${y - 9} h22`, C.brown, 2);
  const magus = (x, y, s, robe, skin, cloth, o = {}) => G(x, y, s, person(0, 0, 1, { robe, skin, sash: C.cream, arms: 'hold', ...o }) + wrap(cloth));
  const kneeler = (x, y, robe, skin, cloth, gift) => G(x, y, 1, path('M-30,0 C-30,-18 -16,-46 -2,-52 C10,-55 17,-42 17,-28 L32,-10 L26,0Z', robe) + path('M6,-52 C14,-48 18,-38 17,-28 L32,-10 L26,0 L12,0 C14,-18 12,-38 6,-52Z', 'rgba(0,0,0,.16)') +
    line('M4,-38 Q16,-24 32,-30', robe, 8) + circ(32, -30, 4, skin) + G(9, 21, 1, circ(0, -83, 10, skin) + wrap(cloth)) + gift);
  S.virgin = () => sky('night') + stars(60, 300, 12) + ground(410, '#69623f', '#48422a') +
    P(1, glow(212, 370, 92), person(212, 440, 1.45, { robe: '#4d87a0', veil: C.cream, arms: 'pray' })) +
    P(2, city(455, 392, .62, '#a8905f', '#83703f'), label(455, 312, 'Bethlehem', 24)) +
    P(3, glow(300, 410, 84), G(-70, 0, 1, path('M328,408 H412 L398,446 H342Z', C.brown) + line('M342,446 L330,462 M398,446 L410,462', C.brown, 6) + path('M332,408 q40,-22 78,0Z', C.gold) + ell(372, 398, 24, 9, C.white) + circ(350, 395, 9, '#e3b98f')),
      person(62, 450, 1.15, { robe: '#8a7350', beard: true, arms: 'pray' }), staff(36, 452), person(120, 462, 1.2, { robe: '#6f7a4a', arms: 'hold', skin: '#8a5a3a' }), staff(152, 464), label(150, 298, 'That night: shepherds', 24)) +
    P(4, rays(660, 92, 118, 12), star(660, 92, 30, C.white, 8, 'tw'), line('M660,126 V190', C.gold2, 3, 'opacity=".55"'),
      rect(528, 262, 264, 18, '#b9975f'), rect(540, 278, 244, 180, '#d8c093'), rect(560, 298, 204, 152, '#4a3320'), glow(690, 388, 86, C.gold2, .75), rect(540, 450, 244, 10, '#8f7348'),
      person(752, 449, 1.16, { robe: '#4d87a0', veil: C.cream, arms: 'hold' }), person(718, 449, .7, { robe: C.white }),
      magus(602, 447, 1.06, '#6d5a8c', C.skin, '#d9d3c3'), kneeler(658, 449, '#9a4b3c', '#8a5a3a', '#e3d6b2', casket(40, -28)),
      magus(505, 466, 1.14, '#3f6f6a', '#8a5a3a', '#cdb07a', { beard: true }), jar(527, 406, C.silver), kneeler(566, 478, '#b5793a', C.skin, '#7f8fa6', jar(44, -30, '#c98f5a')),
      label(662, 216, 'Later: the wise men', 22), label(662, 248, 'in a house', 22), label(662, 494, 'Their number is not told', 22));

  S.donkey = () => sky('day') + city(640, 250, 1.1) + ground(330, '#c1a468', '#947a45') +
    P(1, glow(330, 250, 130), G(330, 420, 1.35, path('M-56,-68 C-60,-88 40,-94 59,-66 C58,-44 -40,-38 -56,-68Z', '#8d8071') + rep(4, i => rect([-48, -32, 30, 44][i], -54, 11, 54, i % 2 ? '#8d8071' : '#73675a')) + path('M40,-82 L66,-118 L84,-108 L98,-84 L86,-80 L60,-64Z', '#8d8071') + path('M64,-116 L56,-146 L72,-120Z M72,-118 L74,-146 L82,-114Z', '#73675a') + circ(80, -102, 2.4, C.ink)), G(330, 420, 1.35, rider(C.white, '', { skin: '#f3d9ae', hair: '#b98f55' }))) +
    P(2, crowd(60, 440, 150, 5, 1, { arms: 'up' }), rep(5, i => line(`M${70 + i * 38},${330 + (i % 2) * 14} q10,-34 ${i % 2 ? 26 : -22},-48`, '#6b8741', 8)), crowd(470, 400, 90, 3, .8, { arms: 'up', seed: 8 })) +
    P(3, rep(30, i => circ(548 + (i % 10) * 24, 420 + Math.floor(i / 10) * 24, 10, C.silver, 'stroke="#80868a" stroke-width="2"')), label(656, 402, '30', 26)) +
    P(4, rect(596, 284, 170, 80, '#8a6a3b', 'rx="8"'), rep(4, i => G(626 + i * 38, 352, .8, path('M-10,0 C-22,-16 -14,-34 -8,-38 H8 C14,-34 22,-16 10,0Z', C.clay) + rect(-11, -44, 22, 7, '#8c5236'))));

  S.cross = () => sky('storm') + path('M0,500 V420 C200,400 300,330 400,322 C500,330 600,400 800,420 V500Z', '#3d3a2c') +
    P(1, rays(400, 170, 220, 18, C.gold2, .28), cross(400, 330, 1.55), circ(400, 78, 15, 'none', 'stroke="#8b6b3a" stroke-width="6" stroke-dasharray="5 3"')) +
    P(2, crowd(50, 460, 190, 6, .95, { arms: 'point', seed: 5 }), label(140, 330, 'He trusted on the LORD', 20)) +
    P(3, rep(3, i => G(520 + i * 36, 250, 1.2, path('M-3,0 H3 L1,52 H-1Z', C.silver) + rect(-9, -6, 18, 7, C.iron, 'rx="3"'), { rot: -12 + i * 12 })), line('M326,130 L320,116 M474,130 L480,116', C.red, 5)) +
    P(4, path('M520,440 L548,396 L580,410 L612,396 L640,440 L616,448 L612,486 H548 L544,448Z', '#a8633f'), rep(2, i => rect(656 + i * 28, 448 - i * 16, 22, 22, C.cream, 'rx="4"') + circ(662 + i * 28, 454 - i * 16, 2.4, C.ink) + circ(672 + i * 28, 464 - i * 16, 2.4, C.ink))) +
    P(5, sun(710, 270, 30), rays(710, 270, 110), globe(710, 350, 40));

  S.servant = () => sky('dusk') + ground(400, '#75704a', '#4f4b30') +
    P(1, person(110, 440, 1.5, { robe: '#b9a98a', beard: true }), person(40, 420, 1.1, { robe: C.blood, flip: true }), person(190, 416, 1.1, { robe: C.purple }), person(226, 426, 1.1, { robe: '#5d7f74' })) +
    P(2, cross(330, 420, 1.4), G(330, 250, 1, path('M-54,0 C-62,-40 -20,-60 8,-54 C48,-58 64,-22 50,2 C20,18 -30,16 -54,0Z', '#3c3a34') + label(0, -16, 'our sin', 24))) +
    P(3, lamb(452, 450, 1.25)) +
    P(4, tree(700, 400, .7), tomb(610, 424, .95)) +
    P(5, rays(720, 150, 170), lord(720, 250, 1.5, { arms: 'up' }));

  S.resurrection = () => sky('dawn') + `<rect x="0" y="300" width="250" height="200" fill="${C.water}"/>` + path('M250,500 V360 C400,330 600,350 800,340 V500Z', C.olive) +
    P(1, fish(125, 390, 1.35, '#3f6478', { in: ell(6, -2, 24, 18, '#24485a') + person(6, 14, .32, { robe: C.sand, arms: 'pray' }) }), rep(3, i => line(`M${10 + i * 80},312 q20,-12 40,0 t40,0`, C.white, 3, 'class="wave"'))) +
    P(2, tomb(350, 420, .85), label(350, 446, 'David', 22)) +
    P(3, tomb(540, 420, 1.15, true), angel(460, 420, .95, { arms: 'point' })) +
    P(4, glow(710, 300, 120), G(700, 440, 1.3, rep(9, i => line(`M0,0 Q${(i - 4) * 3},-50 ${(i - 4) * 12},-92`, C.gold, 4) + rep(4, k => ell((i - 4) * 12 + (k % 2 ? 4 : -4), -92 - k * 5, 4, 6, C.gold2))) + rect(-14, -46, 28, 9, C.brown)), crowd(650, 480, 120, 4, .6, { arms: 'up', robe: C.white }));

  S.feasts = () => {
    const X = [62, 158, 254, 350, 486, 594, 712], name = ['Passover', 'Unleavened', 'Firstfruits', 'Pentecost', 'Trumpets', 'Atonement', 'Tabernacles'], month = ['Nisan 14', 'Nisan 15', 'Firstfruits day', '50 days later', 'Tishri 1', 'Tishri 10', 'Tishri 15'];
    const icon = [x => lamb(x - 6, 262, .95), x => ell(x, 236, 36, 24, '#dcb777') + rep(5, i => circ(x - 20 + i * 10, 230 + (i % 2) * 10, 2.4, '#a67c42')), x => G(x, 268, .85, rep(7, i => line(`M0,0 Q${(i - 3) * 3},-40 ${(i - 3) * 11},-74`, C.gold, 4) + ell((i - 3) * 11, -78, 5, 9, C.gold2)) + rect(-12, -38, 24, 8, C.brown)), x => flame(x, 270, 1), x => trumpet(x, 238, .62, { rot: -16 }), x => altar(x, 268, .72) + flame(x, 226, .45), x => rect(x - 34, 214, 68, 52, C.brown, 'opacity=".5"') + path(`M${x - 42},214 L${x},190 L${x + 42},214Z`, '#6b8741') + line(`M${x - 34},214 V266 M${x + 34},214 V266`, C.brown, 5) + rep(4, i => circ(x - 24 + i * 16, 222, 4, C.red))];
    return sky('night') + stars(40, 150) + rect(0, 300, 800, 200, '#2c3320') + line('M30,318 H770', C.gold, 5) +
      rect(398, 170, 42, 150, '#000', 'opacity=".25"') + `<text transform="translate(426 300) rotate(-90)" font-size="21" class="lb">Church age</text>` +
      label(206, 52, 'First coming: fulfilled', 26, { c: C.gold2 }) + line('M30,70 H384', C.gold2, 3) + label(600, 52, 'Israel: still future', 26, { c: '#f0b9a0' }) + line('M452,70 H770', '#f0b9a0', 3) +
      rep(7, i => P(i + 1, rect(X[i] - 45, 88, 90, 236, '#ffffff', 'opacity=".07" rx="12"'), icon[i](X[i]), circ(X[i], 318, 9, i < 4 ? C.gold2 : '#f0b9a0'), label(X[i], 130, i + 1, 32), label(X[i], 356 + (i % 2) * 58, name[i], 20), label(X[i], 380 + (i % 2) * 58, month[i], 16), i % 2 ? line(`M${X[i]},328 V390`, C.gold2, 2, 'opacity=".5"') : ''));
  };

  // ---------- nations ----------
  S.nineveh = () => sky('fire') + ground(400, '#a58851', '#7a6236') +
    P(1, city(190, 410, 1.6, '#c7a566', '#9f7f42'), G(60, 430, .9, lion(0, 0, 1, { wings: true }))) +
    P(2, rect(350, 250, 190, 160, '#b08f52'), rep(6, i => rect(350 + i * 33, 238, 20, 16, '#b08f52')), path('M410,410 V320 A35,35 0 0 1 480,320 V410Z', '#23302f'), path('M414,330 C440,340 470,330 476,322 L500,500 H360Z', C.water), line('M400,440 q30,-12 60,0 M390,470 q40,-12 90,0', C.white, 4, 'class="wave"')) +
    P(3, rep(5, i => rect(590 + i * 38, 340 + (i * 29) % 40, 22, 80, '#8d7a55')), rock(640, 440, .8), rock(730, 450, .6), G(676, 330, 1, ell(0, -14, 13, 18, '#5c4a35') + circ(0, -36, 12, '#5c4a35') + circ(-5, -37, 4, C.gold2) + circ(5, -37, 4, C.gold2) + path('M-10,-46 L-6,-40 L-12,-38Z M10,-46 L6,-40 L12,-38Z', '#5c4a35')), label(680, 270, '612 BC', 26));

  S.tyre = () => sky('day') + sea(300) + path('M0,290 C70,280 150,290 190,320 C210,380 170,440 190,500 H0Z', C.sand) +
    P(1, ship(330, 330, .9), ship(250, 400, .8), rep(3, i => line(`M${230 + i * 50},${440 + i * 14} q25,-40 60,-6 q-14,-8 -22,4`, C.white, 5, 'class="wave"'))) +
    P(2, rect(96, 196, 44, 120, C.brown), line('M96,236 H140 M96,276 H140 M96,196 L140,316', '#4a3019', 4), circ(104, 322, 11, '#4a3019'), circ(132, 322, 11, '#4a3019'), army(20, 400, 110, 5, .75), label(8, 180, 'Nebuchadnezzar', 20, { a: 'start' })) +
    P(3, path('M180,392 L560,372 L566,410 L186,436Z', C.stone), rep(14, i => rock(206 + i * 26, 426 - i * 1.6 + (i % 2) * 8, .3, i % 2 ? C.stone2 : C.stone)), city(650, 400, 1.05), army(300, 400, 120, 4, .5, { robe: '#4d87a0' }), label(400, 356, "Alexander's road, 332 BC", 21)) +
    P(4, rock(690, 478, 1.1), line('M640,440 C670,420 720,424 752,446 M646,452 C680,436 720,440 748,458 M660,430 L668,466 M688,424 L692,466 M716,428 L716,466 M738,436 L736,464', C.cream, 2.5));

  S.seventy = () => sky('dawn') + ground(400, '#a98c55', '#7a6236') +
    P(1, city(110, 330, .9), fires(50, 290, 120, 4, .8), crowd(60, 460, 170, 5, .85, { seed: 4 }), chain(80, 420, 240, 420, 9)) +
    P(2, rect(282, 96, 236, 182, '#2c3320', 'rx="14" opacity=".85"'), rep(70, i => circ(304 + (i % 10) * 21.5, 118 + Math.floor(i / 10) * 23, 7, i % 7 === 6 ? C.gold2 : C.gold, `opacity="${.55 + (i % 7) * .07}"`)), label(400, 80, '70 years', 34)) +
    P(3, path('M330,470 V370 A70,70 0 0 1 470,370 V470Z', '#4b3a28'), path('M344,400 V376 A54,54 0 0 1 400,322', 'none'), person(400, 468, 1.1, { robe: C.purple, beard: true, hair: '#d9d3c3', arms: 'up' }), scroll(452, 448, .3)) +
    P(4, sun(690, 150, 30), temple(690, 330, .75), crowd(560, 464, 190, 6, .85, { arms: 'up', seed: 11 }));

  S.cyrus = () => sky('night') + stars(30, 160) + ground(420, '#86713f', '#5f4f2b') +
    P(1, glow(130, 150, 120), scroll(130, 150, 1.25, 0, { text: 'CYRUS', size: 32 }), label(130, 250, 'about 700 BC', 20)) +
    P(2, rect(230, 230, 250, 190, '#4c6a94'), rep(7, i => rect(230 + i * 36.5, 216, 22, 16, '#4c6a94')), rep(8, i => lionTile(250 + (i % 4) * 62, 262 + Math.floor(i / 4) * 34)), path('M310,420 V330 A45,45 0 0 1 400,330 V420Z', '#1b1b16'), path('M310,420 V330 L278,346 V440Z M400,420 V330 L432,346 V440Z', C.bronze), path('M330,420 H380 L440,500 H270Z', '#8a7a56'), line('M318,470 q30,-8 70,0', C.water, 5), army(330, 486, 60, 3, .6, { robe: '#5d7f74' })) +
    P(3, G(570, 300, 1, rect(-60, 0, 120, 10, C.brown) + rep(4, i => path(`M${-48 + i * 30},0 l4,-18 h10 l4,18Z`, C.gold)) + person(0, 0, .9, { robe: C.purple, crown: true, arms: 'up' })), fires(520, 330, 100, 3, .6), label(650, 190, 'October 539 BC', 21)) +
    P(4, temple(690, 440, .95), person(586, 470, 1, { robe: C.gold, crown: true, beard: true, arms: 'point' }));
  function lionTile(x, y) { return rect(x - 16, y - 12, 32, 24, '#37527a') + `<g transform="translate(${x} ${y + 9}) scale(.2)">${lion(0, 0, 1)}</g>`; }

  S.temple70 = () => sky('fire') + ground(390, '#8a7347', '#5f4d2c') +
    P(1, path('M0,390 C40,300 130,290 190,400Z', C.olive2), lord(100, 318, 1.05, { arms: 'point' })) +
    P(2, army(230, 470, 320, 9, .75), army(250, 400, 60, 2, .5), army(520, 400, 60, 2, .5)) +
    P(3, temple(400, 380, 1.35), fires(310, 270, 180, 6, 1), rep(6, i => rect(300 + i * 40, 396 + (i * 17) % 26, 24, 16, C.stone, `transform="rotate(${i * 23} ${312 + i * 40} 404)"`)), label(400, 80, 'AD 70', 34)) +
    P(4, crowd(610, 440, 160, 5, .8, { seed: 9 }), line('M590,350 L650,300 M640,360 L730,320 M620,470 L700,486', C.gold2, 5, 'stroke-dasharray="3 12" class="dash"'), path('M728,310 l18,4 l-12,14Z M648,290 l18,0 l-8,16Z', C.gold2));

  S.bones = () => sky('dawn') + ground(390, '#b39a66', '#86713f') +
    P(1, rep(12, i => bone(30 + (i * 47) % 160, 400 + (i * 31) % 84, .8, i * 47))) +
    P(2, rep(3, i => G(250 + i * 52, 450 - (i % 2) * 20, 1.25, `<g opacity=".95">${circ(0, -84, 10, '#efe8d2')}${circ(-4, -85, 2.4, C.ink)}${circ(4, -85, 2.4, C.ink)}${line('M0,-72 V-36 M-12,-64 H12 M-10,-56 H10 M-8,-48 H8 M-14,-64 L-18,-36 M14,-64 L18,-36 M0,-36 L-9,0 M0,-36 L9,0', '#efe8d2', 4)}</g>`)), label(302, 300, '1948', 28)) +
    P(3, line('M400,250 C460,210 520,260 570,220 M390,290 C450,260 500,300 560,270 M410,210 C450,180 500,210 540,180', C.white, 6, 'opacity=".8" class="dash" stroke-dasharray="40 14"'), crowd(430, 450, 130, 4, 1.15, { arms: 'up', seed: 6 })) +
    P(4, rays(680, 170, 140), crown(680, 180, 1.3), crowd(620, 460, 130, 5, 1, { seed: 14 }), G(680, 290, 1, rect(-46, -6, 92, 12, C.brown, 'transform="rotate(8)"') + rect(-46, -6, 92, 12, '#8a6238', 'transform="rotate(-8)"')));

  // ---------- Daniel ----------
  S.statue = () => {
    const tag = (n, y, a, b, c) => line(`M${n === 5 ? 330 : 322},${y} H420`, c, 3) + label(430, y - 2, a, 25, { a: 'start', c }) + label(430, y + 21, b, 17, { a: 'start' });
    return sky('dusk') + stars(30, 200) + ground(450, '#5c5a3c', '#3d3c28') + glow(250, 240, 240, '#ffffff', .16) +
  P(6, mountain(738, 462, 150, 190, '#6f7a58'), rays(738, 230, 100, 12), `<g class="strike">${rock(738, 262, 1.15, C.cream)}</g>`, line('M700,270 C640,330 480,470 350,462', C.gold2, 4, 'stroke-dasharray="5 12" class="dash"'), label(738, 336, "Christ's", 22, { c: C.gold2 }), label(738, 360, 'Kingdom', 22, { c: C.gold2 })) +
      P(1, path('M222,66 C218,30 282,30 278,66 C280,90 266,104 250,104 C234,104 220,90 222,66Z', C.gold), path('M216,62 C214,20 286,20 284,62 L276,58 H224Z', '#b88d2c'), path('M236,96 C240,120 260,120 264,96 L258,122 H242Z', '#b88d2c'), circ(240, 70, 3, C.ink), circ(260, 70, 3, C.ink), line('M244,86 H256', C.ink, 2.4), tag(1, 66, 'Gold: Babylon', '605-539 BC', C.gold2)) +
      P(2, path('M238,108 H262 L270,118 C300,118 318,128 320,150 L330,236 L312,240 L300,168 L296,196 H204 L200,168 L188,240 L170,236 L180,150 C182,128 200,118 230,118Z', C.silver), path('M250,122 V194 M214,150 Q232,164 248,150 M252,150 Q268,164 286,150', 'none', 'stroke="#8b9296" stroke-width="3"'), circ(179, 246, 9, C.silver), circ(321, 246, 9, C.silver), tag(2, 152, 'Silver: Medo-Persia', '539-331 BC', C.silver)) +
      P(3, path('M204,198 H296 L306,292 H254 L250,276 L246,292 H194Z', C.bronze), path('M204,198 H296 L297,212 H203Z', '#8a5722'), line('M222,220 L216,286 M278,220 L284,286', '#8a5722', 3), tag(3, 238, 'Brass: Greece', '331 to about 146 BC', '#e0a35c')) +
      P(4, path('M196,295 H246 L240,404 H206Z M254,295 H304 L294,404 H260Z', C.iron), path('M226,295 H246 L240,404 H230Z M284,295 H304 L294,404 H284Z', '#000', 'opacity=".2"'), tag(4, 330, 'Iron: Rome', 'about 146 BC to AD 476', '#b9c0c5')) +
      P(5, path('M204,407 H242 L244,430 C240,442 184,444 176,436 C176,422 196,420 204,407Z M258,407 H296 C304,420 324,422 324,436 C316,444 260,442 256,430Z', C.iron), rep(10, i => ell(i < 5 ? 180 + i * 13 : 268 + (i - 5) * 13, 438, 7, 6, i % 2 ? C.iron : C.clay)), path('M210,412 l14,6 l-8,10Z M270,414 l16,4 l-12,10Z', C.clay), tag(5, 424, 'Iron + clay: ten kings', 'still future', '#e0a285')) ;
  };

  S.tree = () => sky('day') + ground(400) +
    P(1, tree(180, 430, 2.7, '#5f7d3c', { fruit: C.red }), rep(4, i => line(`M${40 + i * 60},${70 + (i % 2) * 24} q8,-9 14,0 q8,-9 14,0`, C.ink, 3)), crown(180, 80, .8)) +
    P(2, angel(400, 210, 1.3, { arms: 'point', flip: true, air: true }), G(330, 300, 1.4, rect(-4, -60, 8, 90, C.brown) + path('M4,-58 C30,-64 34,-30 4,-34Z', C.silver), { rot: -42 })) +
    P(3, path('M470,440 C482,424 480,404 476,388 H556 C552,404 554,424 568,440Z', C.brown), ell(516, 388, 40, 10, '#c39a64'), rect(474, 404, 84, 9, C.iron), rect(474, 420, 88, 9, C.bronze), G(600, 462, .9, person(0, 0, 1, { robe: '#8b7a66', hair: '#6f5a3c', beard: true, rot: 70 })), line('M590,470 l4,-14 M612,474 l2,-14 M640,470 l5,-14', '#6b8741', 4)) +
    P(4, rays(710, 80, 180, 14), person(710, 440, 1.6, { robe: C.purple, crown: true, beard: true, arms: 'up' }));

  S.furnace = () => sky('day') + ground(400, '#c1a468', '#8b6f3c') +
    P(1, rect(96, 396, 110, 26, C.stone), path('M128,396 L132,190 C120,170 124,140 151,136 C178,140 182,170 170,190 L174,396Z', C.gold), circ(151, 116, 22, C.gold), path('M151,116 m4,-22 a22,22 0 0 1 0,44Z M156,138 L170,190 L174,396 H156Z', '#000', 'opacity=".14"'), circ(144, 113, 2.6, C.ink), circ(158, 113, 2.6, C.ink), line('M146,125 H156', C.ink, 2.4), rays(151, 116, 90, 12)) +
    P(2, rep(6, i => G(236 + (i % 3) * 46, 470 - Math.floor(i / 3) * 34, .7, path('M-34,0 C-34,-30 0,-34 14,-18 L30,-4 V0Z', ['#b5483c', '#7d8c4f', '#8a5f94', '#4d87a0', '#d08a45', '#5d7f74'][i]) + circ(34, -6, 9, C.skin))), rep(3, i => person(248 + i * 40, 396, 1.15, { robe: ['#4d87a0', '#e6d3a6', '#7d8c4f'][i] }))) +
    P(3, path('M400,440 V240 A110,110 0 0 1 620,240 V440Z', '#6f4a35'), path('M426,440 V260 A84,84 0 0 1 594,260 V440Z', '#3a1512'), fires(440, 440, 140, 6, 1.4), rep(3, i => person(452 + i * 34, 420, .95, { robe: ['#4d87a0', '#e6d3a6', '#7d8c4f'][i], arms: 'up' })), lord(562, 420, 1.1), fires(440, 452, 140, 5, .6)) +
    P(4, rect(650, 120, 140, 320, '#241416', 'rx="14"'), glow(720, 250, 80, '#c43c2a', .6), path('M690,400 L696,240 C690,210 750,210 744,240 L750,400Z', '#3a3d42'), G(720, 226, .5, crown(0, 0, 1, C.red)), circ(712, 224, 3, '#ff7a5c'), circ(728, 224, 3, '#ff7a5c'), label(720, 164, 'Rev 13', 24), label(720, 428, 'future image', 20));

  S.lions = () => sky('dusk') + stars(24, 150) + rect(0, 400, 800, 100, '#4a3d2c') +
    P(1, scroll(110, 130, 1, 1, { text: '30 days', size: 24 }), person(110, 400, 1.25, { robe: C.purple, crown: true, beard: true, arms: 'hold' }), label(110, 226, 'the decree', 21)) +
    P(2, rect(210, 150, 170, 250, '#b79a62'), path('M240,330 V220 A55,55 0 0 1 350,220 V330Z', '#f5d77f'), G(300, 326, .34, city(0, 0, 1)), person(292, 400, 1.35, { robe: '#4d87a0', beard: true, hair: '#d9d3c3', arms: 'up' })) +
    P(3, path('M400,500 V250 C430,180 600,180 620,250 V500Z', '#1d1812'), glow(510, 350, 130), angel(548, 420, 1.05, { arms: 'out' }), person(492, 424, 1.05, { robe: '#4d87a0', beard: true, hair: '#d9d3c3', arms: 'pray' }), lion(454, 482, .6), lion(574, 486, .6, { flip: true })) +
    P(4, sun(710, 120, 34), rays(710, 120, 110, 14), person(690, 400, 1.35, { robe: '#4d87a0', beard: true, hair: '#d9d3c3', arms: 'up' }), person(752, 400, 1.15, { robe: C.purple, crown: true, beard: true, arms: 'one' }), label(712, 432, 'delivered', 23));

  S.wall = () => sky('room') + rect(150, 40, 500, 220, '#c9b184', 'rx="6"') + rep(4, i => rect([60, 110, 660, 710][i], 30, 34, 400, i % 2 ? '#8a6a44' : '#a07e53')) + rect(0, 420, 800, 80, '#3b2a1d') +
    P(1, person(250, 400, 1.3, { robe: C.purple, crown: true, beard: true, arms: 'one' }), rect(150, 384, 500, 20, '#5a3a20'), rect(176, 404, 16, 60, '#4a2f19'), rect(608, 404, 16, 60, '#4a2f19'), rep(7, i => path(`M${300 + i * 46},384 l-8,-26 h30 l-8,26Z`, i % 2 ? C.silver : C.gold)), crowd(390, 400, 200, 4, .95, { seed: 13 }), rect(150, 384, 500, 20, '#5a3a20')) +
    P(2, glow(560, 120, 100), hand(590, 116, 1.5, { flip: true }), lampstand(700, 420, 1.2)) +
    P(3, label(330, 112, 'MENE, MENE', 44, { dark: 1 }), label(330, 138, 'numbered, finished', 18, { dark: 1 })) +
    P(4, label(330, 184, 'TEKEL', 44, { dark: 1 }), scales(470, 206, .75), label(330, 208, 'weighed', 18, { dark: 1 })) +
    P(5, label(330, 240, 'UPHARSIN (PERES): divided', 25, { dark: 1 }), rect(570, 180, 30, 44, C.silver, 'rx="4"'), rect(606, 180, 30, 44, C.red, 'rx="4"'));

  S.beasts = () => sky('storm') + sea(385, '#3c6074', '#1d3846') +
    P(1, lion(92, 426, .96, { wings: true }), label(92, 482, 'Babylon', 23)) +
    P(2, bear(262, 426, .9, { raised: true, ribs: true }), label(268, 482, 'Medo-Persia', 23)) +
    P(3, leopard(452, 426, .88, { wings: true, heads: 4 }), label(450, 482, 'Greece', 23)) +
    P(4, monster(640, 426, .95, { c: '#8b939a', d: '#4b5054', heads: 1, hornsOn: () => 10 }), label(650, 482, 'Rome', 23)) +
    P(5, glow(722, 262, 30, '#ff5a3c', .7), G(720, 284, 1, path('M-6,0 L0,-40 L8,0Z', C.gold) + circ(1, -10, 5, C.white) + circ(2, -10, 2.6, C.ink) + line('M-3,0 H7', C.red, 3)), label(716, 214, 'little horn', 21)) +
    P(6, glow(300, 110, 210, C.gold2, .95), rays(300, 100, 200, 18), throne(210, 190, .85, C.white), cloud(350, 172, 1.2), lord(350, 162, 1.1, { arms: 'out' }), rep(6, i => star(450 + i * 18, 60 + (i % 3) * 26, 6, C.white)));

  S.ramgoat = () => sky('day') + ground(390, '#a3a05b', '#73733f') + line('M0,470 C120,450 200,480 320,470', C.water, 12) +
    P(1, ram(150, 430, 1.35, { long: true }), label(150, 474, 'Persia', 24)) +
    P(2, goat(400, 366, 1.25, { horns: 1, run: true, flip: true }), line('M500,330 H580 M490,300 H560 M510,360 H590', C.white, 5, 'class="dash" stroke-dasharray="30 10"'), label(420, 414, 'Greece', 24)) +
    P(3, line('M230,250 l18,34 M256,236 l-6,30 M214,236 l14,20', C.red, 5), star(246, 238, 30, C.gold2, 8, 'pulse'), G(300, 470, .9, line('M-20,0 C-40,-20 -30,-40 -10,-38 M20,4 C44,-10 46,-34 30,-40', '#c8ad78', 8))) +
    P(4, goat(640, 440, 1.2, { horns: 4 }), label(640, 474, 'four kingdoms', 22)) +
    P(5, temple(700, 190, .62), glow(728, 232, 40, '#ff5a3c', .9), path('M722,250 L730,212 L740,250Z', C.ink), fires(676, 120, 60, 3, .4), label(440, 62, 'Antiochus: a shadow', 20), label(440, 88, 'Antichrist: the fulfilment', 20));

  S.weeks = () => {
    const bar = (x, w, c, t, u) => rect(x, 200, w, 66, c, 'rx="8"') + label(x + w / 2, 230, t, w < 110 ? 21 : 27, { dark: 1 }) + label(x + w / 2, 254, u, w < 110 ? 15.5 : 19, { dark: 1 });
    return sky('night') + stars(40, 140) + rect(0, 330, 800, 170, '#2c3320') + label(400, 46, '70 weeks of years = 490 years', 29, { c: C.gold2 }) + line('M30,300 H770', C.gold, 4) +
      P(1, scroll(62, 130, .62), line('M62,166 V300', C.gold, 3), circ(62, 300, 9, C.gold2), label(16, 338, '444 BC', 23, { a: 'start' }), label(16, 362, 'decree', 18, { a: 'start' })) +
      P(2, bar(64, 92, '#e2bb62', '7 weeks', '49 years'), city(112, 420, .36)) +
      P(3, bar(160, 240, '#c9a04a', '62 weeks', '434 years'), label(278, 400, '69 x 7 x 360 =', 21), label(278, 428, '173,880 days', 25, { c: C.gold2 })) +
      P(4, rays(408, 140, 90, 12), cross(408, 300, .95, C.cream), label(408, 338, 'AD 33', 23), label(408, 362, 'Messiah cut off', 17)) +
      P(5, rect(432, 200, 160, 66, 'none', `stroke="${C.cream}" stroke-width="3" stroke-dasharray="8 8" rx="8"`), label(512, 230, 'Church age', 24), label(512, 254, 'a gap in the count', 16), globe(512, 410, 34)) +
      P(6, bar(606, 160, '#d97b5c', 'week 70', '7 years'), line('M686,180 V205', C.white, 4), label(646, 190, '3½', 21), label(726, 190, '3½', 21), label(686, 338, 'Tribulation', 23), label(686, 362, 'future, no date', 17), path('M598,200 V266', 'none', `stroke="${C.white}" stroke-width="5"`), label(598, 152, 'Rapture before', 17), line('M598,160 V196', C.white, 3));
  };

  S.kings = () => sky('room') +
    P(1, medal(140, 130, 92, person(130, 222, 1.5, { robe: C.gold, crown: true, beard: true, arms: 'up' }) + rep(8, i => circ(172 + (i % 4) * 14, 196 - Math.floor(i / 4) * 14, 7, C.gold2)), 'Persia')) +
    P(2, medal(400, 130, 92, G(400, 160, 1, rep(4, i => G([-42, 42, -42, 42][i], [-34, -34, 40, 40][i], .7, crown(0, 0, 1), { rot: [-16, 16, 12, -12][i] })) + line('M0,-70 V60 M-70,-8 H70', C.red, 5)), 'Greece in four')) +
    P(3, medal(660, 130, 92, mountain(690, 216, 150, 120, C.sand) + sun(600, 90, 18) + person(626, 222, 1.2, { robe: '#b5793a', crown: true, arms: 'hold' }), 'South: Egypt', { bg: '#a9814b' })) +
    P(4, medal(140, 370, 92, mountain(90, 460, 170, 130, '#6f7a86', true) + person(164, 462, 1.25, { robe: '#4d87a0', crown: true, arms: 'one' }) + sword(190, 366, .7), 'North: Syria')) +
    P(5, medal(400, 370, 92, altar(410, 462, 1) + fires(388, 402, 44, 3, .5) + person(344, 462, 1.1, { robe: C.blood, crown: true, arms: 'point' }), 'Antiochus: shadow', { bg: '#5a2f27' })) +
    P(6, medal(660, 370, 92, glow(660, 370, 110, '#c43c2a', .7) + throne(660, 466, 1.05, '#3a3a3a') + person(660, 440, 1.15, { robe: '#17181a', crown: C.red, skin: '#6d5a4a', arms: 'up' }), 'Antichrist', { bg: '#241416' }));

  S.timeend = () => sky('storm') + ground(400, '#5a5c3c', '#3b3d28') +
    P(1, glow(140, 230, 170), Art.michael(140, 300, 1.7), label(140, 388, 'Michael', 24), label(140, 414, 'shown as light: a symbol', 16)) +
    P(2, cloud(350, 90, 1.2, '#3a3d45'), cloud(440, 70, 1, '#4a4d55'), line('M340,110 L322,170 L350,166 L330,232 M430,90 L412,150 L438,146 L424,200', C.gold2, 6, 'class="fk"'), city(380, 400, .9, '#8d8063', '#6f6348'), fires(330, 340, 110, 4, .7)) +
    P(3, rep(3, i => path(`M${500 + i * 54},452 v-30 a16,16 0 0 1 32,0 v30Z`, C.stone)), glow(566, 360, 90), person(516, 410, .95, { robe: C.white, arms: 'up' }), person(570, 396, .95, { robe: C.white, arms: 'up' })) +
    P(4, person(626, 430, .95, { robe: '#4a4038', arms: 'down' })) +
    P(5, scroll(706, 240, 1, 4), chain(640, 210, 772, 210, 10), chain(640, 270, 772, 270, 10), label(706, 336, 'sealed', 26));

  // ---------- church ----------
  S.pentecost = () => sky('day') + ground(410, '#b49d67', '#86713f') +
    P(1, path('M300,0 H500 L620,300 H180Z', C.gold2, 'opacity=".55"'), glow(400, 70, 150), G(400, 90, 1.5, path('M0,0 C-16,-6 -44,-30 -60,-26 C-50,-6 -30,10 -10,14 L-6,30 L0,22 L6,30 L10,14 C30,10 50,-6 60,-26 C44,-30 16,-6 0,0Z', C.white) + circ(0, -6, 8, C.white) + path('M-2,-13 L0,-22 L3,-13Z', C.gold))) +
    P(2, crowd(270, 420, 260, 8, 1.15, { arms: 'up', flame: true, seed: 5 })) +
    P(3, ell(150, 462, 130, 32, C.water), person(140, 462, 1.15, { robe: C.white, arms: 'pray' }), person(180, 466, 1.2, { robe: C.olive, arms: 'up', beard: true }), ell(160, 474, 70, 14, C.water, 'opacity=".9"'), label(150, 336, '3,000', 30)) +
    P(4, rect(610, 0, 190, 250, '#231a2a', 'opacity=".85" rx="18"'), circ(665, 80, 32, '#14110f', `stroke="${C.fire}" stroke-width="4"`), circ(745, 130, 26, C.blood), rep(5, i => star(640 + i * 32, 190 + (i % 2) * 20, 7, C.gold2)), label(705, 284, 'future', 24));

  S.olivet = () => sky('dusk') +
    P(1, medal(140, 130, 92, person(90, 224, 1.2, { robe: C.gold, crown: true, arms: 'up' }) + person(190, 224, 1.2, { robe: C.white, halo: true, arms: 'up' }) + path('M116,120 h48 v26 c0,22 -48,22 -48,0Z', C.cream) + circ(130, 136, 4, C.ink) + circ(150, 136, 4, C.ink) + line('M130,156 q10,-8 20,0', C.ink, 3), 'False christs')) +
    P(2, medal(400, 130, 92, rect(308, 170, 184, 60, '#6f5a3c') + path('M392,166 L408,190 L394,202 L414,232 H380 L378,200Z', C.ink) + sword(370, 140, 1.15, 38) + sword(430, 140, 1.15, -38), 'Wars, earthquakes', { bg: '#5a2f27' })) +
    P(3, medal(660, 130, 92, globe(660, 140, 58) + book(660, 146, .95, C.blood) + rays(660, 130, 110, 12, C.gold2, .25), 'Gospel to all')) +
    P(4, medal(140, 370, 92, temple(140, 456, .8) + person(140, 440, .9, { robe: '#17181a', crown: C.red }), 'Abomination', { bg: '#3b1d1b' })) +
    P(5, medal(400, 370, 92, glow(400, 350, 110) + rays(400, 340, 120, 14) + lord(400, 410, 1.15) + cloud(400, 430, 1.1), 'He appears', { bg: '#7fa2b0' })) +
    P(6, medal(660, 370, 92, rect(560, 440, 200, 40, C.olive2) + tree(660, 452, 1.15, '#7c9a48', { fruit: C.purple }), 'The fig tree: watch', { bg: '#a9c3c0' }));

  S.rapture = () => sky('heaven') + ground(410) +
    P(1, rays(330, 90, 260, 20), cloud(220, 130, 1.3), cloud(440, 140, 1.3), lord(330, 150, 1.35), angel(150, 140, .9, { arms: 'one', air: true }), trumpet(206, 62, .7, { rot: -12 }), cloud(330, 160, 1.5)) +
    P(2, rep(4, i => path(`M${50 + i * 64},456 v-32 a18,18 0 0 1 36,0 v32Z`, C.stone) + path(`M${62 + i * 64},420 h12 M${68 + i * 64},412 v24`, 'none', 'stroke="#7b7259" stroke-width="4"')), rep(4, i => `<g class="rise">${person(68 + i * 64, 380 - i * 26, .85, { robe: C.white, arms: 'up', glow: i % 2 === 0 })}</g>`)) +
    P(3, rep(6, i => `<g class="rise">${person(350 + i * 34, 420 - i * 30 + (i % 2) * 34, .8, { robe: ['#4d87a0', '#d08a45', '#8a5f94', '#7d8c4f', '#b5483c', '#e6d3a6'][i], arms: 'up', skin: ['#c99a6f', '#5f3d29', '#e3b98f', '#8a5a3a', '#b98254', '#c99a6f'][i] })}</g>`), crowd(340, 470, 90, 3, .7, { arms: 'up' })) +
    P(4, rect(600, 0, 200, 500, '#2c1013', 'opacity=".72"'), cloud(690, 90, 1.2, '#4a4d55'), line('M680,110 L664,170 L690,166 L672,230', C.gold2, 6, 'class="fk"'), fires(630, 420, 140, 5, 1), label(700, 300, 'Tribulation', 25), label(700, 326, 'after', 20), line('M600,0 V500', C.gold2, 5, 'stroke-dasharray="10 8"'));

  S.bema = () => sky('heaven') + rays(400, 120, 330, 22, C.gold2, .3) + rect(0, 410, 800, 90, '#e6d5a8') +
    P(1, rep(4, i => rect(310 - i * 16, 300 + i * 22, 180 + i * 32, 22, i % 2 ? '#cdb888' : C.cream)), throne(400, 300, 1.15), lord(400, 280, 1.15), person(400, 470, 1.15, { robe: C.white, arms: 'pray' })) +
    P(2, G(150, 420, 1, path('M-70,0 h60 l-10,-24 h-40Z', C.gold) + path('M0,0 h56 l-10,-22 h-36Z', C.silver) + path('M-30,-26 h56 l-10,-22 h-36Z', C.gold2) + path('M-58,-34 l14,-20 l14,20 l-14,16Z', '#b5483c') + path('M32,-30 l12,-18 l12,18 l-12,14Z', '#4d87a0') + star(0, -72, 18, C.white, 4, 'tw')), label(150, 452, 'gold, silver, stones', 22, { dark: 1 })) +
    P(3, G(650, 420, 1, rep(4, i => rect(-60 + i * 8, -14 - i * 14, 110 - i * 16, 12, C.brown, 'rx="5"')) + rep(7, i => line(`M${-40 + i * 14},-60 l${i % 2 ? 10 : -8},-26`, C.gold, 4))), fires(600, 400, 100, 5, 1), label(650, 452, 'wood, hay, stubble', 22, { dark: 1 })) +
    P(4, rep(5, i => crown(90 + i * 155, 70 + (i % 2) * 22, .9, i % 2 ? C.gold2 : C.gold)));

  // ---------- Revelation ----------
  S.candlesticks = () => {
    const N = ['Ephesus', 'Smyrna', 'Pergamos', 'Thyatira', 'Sardis', 'Philadelphia', 'Laodicea'], X = [64, 164, 264, 400, 536, 636, 736], Y = [430, 380, 350, 450, 350, 380, 430];
    return sky('night') + stars(50, 220) + rect(0, 440, 800, 60, '#2c3320') + rep(7, i => star(316 + i * 28, 40 + Math.abs(i - 3) * 9, 10, C.gold2, 5, 'tw')) + P(1, rays(400, 190, 190, 16), lord(400, 340, 2.2, { arms: 'out' })) +
      rep(7, i => P(i + 2, `<g opacity="${[1, 1, 1, 1, .55, 1, .75][i]}">${lampstand(X[i], Y[i], 1.35)}</g>`, label(X[i], Y[i] + 26, N[i], i === 5 ? 18 : 20)));
  };

  S.throne = () => sky('glory') +
    rect(0, 400, 800, 100, '#bfe0de') +
    P(1, rep(5, i => `<path d="M${190 + i * 16},330 A${210 - i * 16},${230 - i * 16} 0 0 1 ${610 - i * 16},330" fill="none" stroke="${['#b5483c', '#e88a35', '#f4dd94', '#7fae6a', '#4d87a0'][i]}" stroke-width="15" opacity=".8"/>`), rays(400, 190, 160, 20), throne(400, 330, 1.45, C.white), glow(400, 190, 120, '#ffffff', 1)) +
    P(2, rep(24, i => { const L = i < 12, k = i % 12; return person((L ? 30 : 590) + (k % 6) * 36, 330 + Math.floor(k / 6) * 62, .6, { robe: C.white, crown: true, arms: 'pray' }); })) +
    P(3, medal(290, 426, 40, G(264, 506, 1, lion(0, 0, 1)), '', { bg: '#7d8c4f' }), medal(364, 444, 40, G(320, 520, 1, goat(0, 0, 1, { c: '#b98254', horns: 0 })), '', { bg: '#a9c3c0' }), medal(438, 444, 40, person(438, 500, .8, { robe: C.red }), '', { bg: '#d9c28d' }), medal(512, 426, 40, G(512, 440, .9, path('M-34,20 C-30,-20 -6,-34 12,-24 C26,-18 26,-4 18,-2 L36,8 L14,10 C10,26 -10,34 -34,20Z', C.white) + path('M18,-14 L38,-2 L20,4Z', C.gold) + circ(10, -14, 3, C.ink)), '', { bg: '#4d87a0' })) +
    P(4, lamb(392, 330, 1.25, { glow: true }), scroll(470, 296, .45, 7));

  S.seals = () => {
    const R = [[100, C.white, '#cfc6ad', C.cream, bow, 'conquest'], [300, '#b5483c', '#7c2a22', C.ink, '', 'war'], [500, '#2b2926', '#111', C.brown, '', 'famine'], [694, '#b9c0a0', '#8d9478', '#6c7360', '', 'death']];
    const item = [null, G(40, -96, .9, path('M-4,0 L-4,-58 L0,-68 L4,-58 L4,0Z', C.silver) + rect(-13, 0, 26, 5, C.gold)), G(52, -74, .62, scales(0, 0, 1)), line('M34,-104 L48,-176 M48,-176 C80,-180 92,-160 94,-146', C.silver, 4)];
    return sky('fire') + ground(440, '#4a3b28', '#2f2519') +
      R.map((r, i) => P(i + 1, horse(r[0], 440, 1.02, { c: r[1], mane: r[2], rider: rider(r[3], i ? item[i] : r[4], { crown: i === 0, skin: i === 3 ? '#c9cdb5' : C.skin }) }), label(r[0], 478, `${i + 1} ${r[5]}`, 23))).join('') +
      P(5, altar(130, 130, 1), rep(6, i => person(70 + i * 24, 220, .52, { robe: C.white, arms: 'up' })), label(130, 46, '5 martyrs', 23)) +
      P(6, circ(370, 110, 34, '#14110f', `stroke="${C.fire}" stroke-width="4"`), circ(450, 120, 26, C.blood), rep(5, i => star(340 + i * 34, 180 + (i % 2) * 18, 8, C.gold2) + line(`M${340 + i * 34},${168 + (i % 2) * 18} l8,-26`, C.gold2, 2)), label(410, 46, '6 sky shaken', 23)) +
      P(7, scroll(670, 130, .85, 7), label(670, 46, '7 silence', 23));
  };

  S.sealed = () => sky('day') + ground(410) +
    P(1, globe(140, 190, 72), rep(4, i => angel([60, 220, 50, 230][i], [120, 120, 320, 320][i], .75, { arms: 'out' })), line('M96,80 q20,-16 44,0 M150,320 q20,-16 44,0', C.white, 4, 'class="wave"')) +
    P(2, rep(12, i => { const x = 320 + (i % 4) * 58, y = 60 + Math.floor(i / 4) * 66; return path(`M${x - 22},${y} h44 v26 c0,18 -22,26 -22,26 s-22,-8 -22,-26Z`, ['#b5483c', '#4d87a0', '#7d8c4f', '#d9b24c', '#8a5f94', '#b5793a'][i % 6], `stroke="${C.gold2}" stroke-width="3"`) + star(x, y + 22, 10, C.white, 6); }), label(407, 286, '12 x 12,000', 28)) +
    P(3, crowd(40, 400, 640, 18, .8, { seed: 21, robe: C.white, arms: 'up' }), crowd(60, 460, 660, 17, .95, { seed: 17, robe: C.white, arms: 'up' }), rep(8, i => line(`M${80 + i * 84},350 q8,-26 ${i % 2 ? 20 : -18},-36`, '#5f7d3c', 7))) +
    P(4, rays(690, 130, 130, 16), throne(690, 210, .85, C.white), lamb(684, 206, 1, { glow: true }), path('M680,212 C660,260 720,280 700,330 H730 C750,280 700,262 708,212Z', C.water));

  const SEVEN_X = i => 62 + i * 112.6;
  S.trumpets = () => {
    const fx = [
      x => tree(x, 420, .62, '#5f7d3c') + fires(x - 26, 420, 52, 3, .8) + rep(4, i => circ(x - 30 + i * 20, 270 + (i % 2) * 22, 6, C.white)),
      x => rect(x - 50, 370, 100, 60, C.water) + rect(x - 50, 370, 50, 60, C.blood) + mountain(x, 384, 76, 74, '#5c3a2a') + fires(x - 12, 324, 24, 2, .6),
      x => star(x, 300, 24, C.gold2, 6, 'pulse') + line(`M${x + 12},280 L${x + 40},236`, C.fire, 8) + path(`M${x - 18},430 C${x - 40},390 ${x + 34},380 ${x + 4},336 L${x + 16},336 C${x + 50},384 ${x - 8},392 ${x + 18},430Z`, '#6f8a4a'),
      x => sun(x - 20, 310, 20) + path(`M${x - 20},290 a20,20 0 0 1 0,40Z`, C.ink) + moon(x + 22, 372, 18) + circ(x - 22, 400, 4, C.gold2) + star(x - 6, 416, 8, C.gold2),
      x => ell(x, 418, 46, 14, '#100c0a') + rep(3, i => G(x - 24 + i * 24, 380 - i * 34, .9, ell(0, 0, 17, 7, '#8a7a2e') + path('M-4,-4 C-20,-26 -30,-16 -22,-6Z', C.cream) + circ(15, -5, 6, C.skin) + crown(15, -10, .18) + line('M-16,2 q-12,-4 -10,-16', '#8a7a2e', 4))) + line(`M${x},400 C${x - 20},340 ${x + 24},320 ${x},270`, '#555', 9, 'opacity=".4"'),
      x => rep(3, i => horse(x - 6 + (i % 2) * 14, 330 + i * 50, .46, { c: ['#5e1d1b', '#34405a', '#b88d2c'][i], mane: '#2b2926', rider: rider(C.iron) }) + flame(x + 44 + (i % 2) * 10, 296 + i * 50, .3)),
      x => rays(x, 350, 66, 12) + crown(x, 372, 1.15)];
    return sky('fire') + ground(440, '#4a3b28', '#2f2519') + rep(7, i => { const x = SEVEN_X(i); return P(i + 1, rect(x - 53, 14, 106, 440, '#fff', 'opacity=".06" rx="12"'), angel(x - 14, 186, .95, { arms: 'point', air: true }), trumpet(x + 24, 106, .5, { rot: -20 }), label(x, 46, i + 1, 30, { c: C.gold2 }), fx[i](x), label(x, 478, ['trees', 'sea', 'rivers', 'lights', 'woe 1', 'woe 2', 'reign'][i], 22)); });
  };

  S.vials = () => {
    const col = ['#a8b06a', C.blood, '#a53f35', C.fire, '#15131a', '#d9c28d', '#8c96a8'];
    const fx = [
      x => person(x, 430, 1.05, { robe: '#8d8063' }) + rep(5, i => circ(x - 8 + (i * 7) % 18, 360 + i * 12, 3.4, C.red)),
      x => rect(x - 50, 350, 100, 80, C.blood) + G(x, 392, .4, fish(0, 0, 1, '#4b2b2b'), { rot: 180 }),
      x => mountain(x, 350, 84, 60, '#6f6348') + path(`M${x - 10},350 C${x - 30},380 ${x + 30},390 ${x - 20},430 H${x + 24} C${x + 50},392 ${x - 6},380 ${x + 10},350Z`, C.blood),
      x => sun(x, 350, 26, '#ffb04a') + rays(x, 350, 60, 12, C.fire) + person(x, 436, .55, { robe: C.sand, arms: 'up' }),
      x => rect(x - 48, 290, 96, 140, '#0c0b10', 'rx="8"') + `<g opacity=".7">${throne(x, 424, .6, '#4a4a4a')}</g>`,
      x => path(`M${x - 50},340 H${x + 50} V430 H${x - 50}Z`, '#b08f52') + line(`M${x - 40},372 l20,14 l-8,20 M${x + 4},360 l16,18 l-12,24 M${x - 30},416 h50`, '#6b5228', 3) + army(x - 32, 400, 64, 3, .42),
      x => city(x, 430, .46) + path(`M${x - 4},380 l12,18 l-14,16 l14,18Z`, C.ink) + line(`M${x - 30},286 l-8,30 l14,-2 l-8,28`, C.gold2, 5, 'class="fk"')];
    return sky('storm') + ground(440, '#3f3a2c', '#28241a') + rep(7, i => { const x = SEVEN_X(i); return P(i + 1, rect(x - 53, 14, 106, 440, '#fff', 'opacity=".06" rx="12"'), angel(x - 14, 180, .95, { arms: 'hold', air: true }), fx[i](x), bowl(x + 16, 136, .72, col[i]), label(x, 46, i + 1, 30, { c: C.gold2 }), label(x, 478, ['sores', 'sea', 'rivers', 'heat', 'darkness', 'Euphrates', 'quake'][i], i === 5 ? 20 : 22)); });
  };

  S.witnesses = () => sky('dusk') + city(400, 400, 1.5, '#8d8063', '#6f6348') + ground(400, '#7a6a47', '#54482f') +
    P(1, tree(50, 440, .95, '#8a9a5b'), tree(250, 440, .95, '#8a9a5b'), lampstand(98, 446, .95), lampstand(202, 446, .95), person(130, 450, 1.3, { robe: '#4a3b28', beard: true, arms: 'one' }), person(170, 450, 1.3, { robe: '#54452f', beard: true, hair: '#d9d3c3', arms: 'up' })) +
    P(2, flame(310, 330, 1.2), flame(340, 310, .9), cloud(340, 90, 1.1, '#d9c28d'), line('M300,120 l120,0', C.red, 5), path('M290,440 q40,-16 90,0 v26 q-44,12 -90,0Z', C.blood)) +
    P(3, monster(520, 400, .9, { c: '#5e1d1b', d: '#3c1211', heads: 7, hornsOn: seven }), person(470, 466, 1, { robe: '#4a3b28', beard: true, rot: -84 }), person(580, 480, 1, { robe: '#54452f', rot: -84, hair: '#d9d3c3' }), label(530, 494, '3½ days', 22)) +
    P(4, rays(700, 90, 170, 16), cloud(700, 130, 1.3), `<g class="rise">${person(676, 300, 1.15, { robe: C.white, beard: true, arms: 'up', glow: true })}${person(728, 280, 1.15, { robe: C.white, arms: 'up' })}</g>`, label(700, 60, 'Come up hither', 23));

  S.woman = () => sky('night') + stars(70, 330) + path('M0,440 C200,420 400,450 800,430 V500 H0Z', '#8f7a4c') +
    P(1, glow(140, 200, 170), rays(140, 200, 160, 20), circ(140, 196, 74, C.gold2), moon(140, 296, 0), path('M74,290 C100,330 180,330 206,290 C180,312 100,312 74,290Z', C.cream), person(140, 300, 1.6, { robe: '#4d87a0', veil: C.white, arms: 'hold' }), rep(12, i => star(140 + 46 * Math.cos(Math.PI + i / 11 * Math.PI), 164 + 46 * Math.sin(Math.PI + i / 11 * Math.PI) - 4, 6.5, C.white))) +
    P(2, dragon(372, 440, 1.12), line('M232,398 C204,372 226,330 214,290 C204,252 216,214 250,206', '#b5322a', 9), [[258, 214], [236, 246], [268, 262], [246, 300]].map(a => line(`M${a[0] - 4},${a[1] - 22} l3,14`, C.gold2, 2) + star(a[0], a[1], 7, C.gold2)).join(''), label(352, 488, '7 heads · 10 horns · 7 crowns', 18), label(316, 232, 'a third of the stars', 16)) +
    P(3, rays(330, 60, 120, 14), throne(330, 130, .6, C.white), `<g class="rise">${glow(260, 160, 50)}${circ(262, 150, 9, '#e3b98f')}${path('M248,158 q14,-10 28,0 q0,26 -14,28 q-14,-2 -14,-28Z', C.white)}</g>`, line('M270,140 L306,104', C.gold2, 4, 'class="dash" stroke-dasharray="4 10"'), line('M284,176 L312,140', C.iron, 5), label(330, 172, 'rod of iron', 16)) +
    P(4, Art.michael(548, 168, 1.1), dragon(694, 150, .5, { rot: 24 }), label(552, 216, 'Michael and his angels', 20), label(552, 236, 'sword and light are symbols', 15)) +
    P(5, path('M560,440 C600,360 660,350 700,440Z', '#7b6a42'), G(706, 360, .95, wingsBrown()), person(706, 440, 1.2, { robe: '#4d87a0', veil: C.cream, arms: 'pray' }), label(706, 478, '1,260 days', 23));
  function wingsBrown() { return Art.wings(0, 0, 1.1, '#8a6238'); }

  S.mark = () => sky('storm') + sea(330, '#345466', '#1a3240') + path('M430,500 V350 C520,330 700,340 800,330 V500Z', '#6f5f3c') +
    P(1, monster(180, 410, 1.45, { c: '#a97e38', d: '#6b4a24', heads: 7, hornsOn: seven, crowns: 'horns' }), label(180, 468, 'the beast', 24)) +
    P(2, glow(282, 204, 52, '#ff7a5c', .85), G(282, 204, 1, line('M-16,-12 L16,12 M-12,14 L12,-14', C.cream, 7)), label(312, 168, 'healed', 20)) +
    P(3, rect(350, 40, 150, 120, C.cream, 'rx="8"'), rect(350, 40, 150, 30, C.red, 'rx="8"'), rep(42, i => rect(360 + (i % 7) * 19, 78 + Math.floor(i / 7) * 13, 13, 8, C.stone)), label(425, 188, '42 months', 24)) +
    P(4, ram(560, 440, 1.15, { c: '#d8cdb2' }), G(560, 440, 1.15, line('M92,-74 C112,-80 116,-60 132,-66 l-6,-8 m6,8 l-10,4', C.red, 4)), label(560, 478, 'false prophet', 23)) +
    P(5, glow(710, 180, 110, '#ff5a3c', .5), person(710, 400, 2.4, { robe: '#5a5548', arms: 'down' }), rect(690, 168, 42, 18, C.ink, 'rx="4"'), label(711, 183, '666', 17, { c: '#ff9a7a' }), hand(650, 290, 1, { flip: false }), label(634, 296, '666', 15, { dark: 1 }));

  S.angels14 = () => sky('dawn') + globe(400, 640, 260) +
    P(1, angel(140, 260, 1.55, { arms: 'hold', air: true }), book(190, 170, .6), label(140, 300, 'the gospel', 24)) +
    P(2, angel(340, 210, 1.4, { arms: 'point', air: true }), G(340, 380, .7, city(0, 0, 1, '#8d8063', '#6f6348') + path('M-10,-100 l16,40 l-18,30 l14,30Z', C.ink)), fires(300, 350, 80, 3, .7), label(340, 246, 'Babylon is fallen', 22)) +
    P(3, angel(530, 270, 1.4, { arms: 'one', air: true }), circ(566, 120, 26, 'none', `stroke="${C.red}" stroke-width="7"`), line('M548,138 L584,102', C.red, 7), label(566, 127, '666', 16), label(530, 306, 'a warning', 22)) +
    P(4, cloud(690, 190, 1.2), lord(690, 180, 1.25, { crown: true, arms: 'point' }), line('M736,94 C776,96 780,130 758,146 M736,94 L724,112', C.silver, 7), rep(12, i => line(`M${640 + i * 13},460 q2,-40 ${i % 2 ? 6 : -4},-74`, C.gold, 4) + ell(640 + i * 13 + (i % 2 ? 6 : -4), 382, 4, 10, C.gold2)));

  S.babylon = () => sky('fire') + ground(400, '#6d5a39', '#473a24') + `<rect x="560" y="430" width="240" height="70" fill="${C.deep}"/>` +
    P(2, rep(7, i => mountain(40 + i * 62, 410, 92, 70 + (i % 3) * 18, i % 2 ? '#5b5238' : '#6b6143')), rep(10, i => crown(30 + i * 44, 300 - (i % 2) * 14, .36))) +
    P(1, monster(170, 440, 1.3, { c: '#b5322a', d: '#7a1f1b', heads: 7, hornsOn: seven }), G(170, 330, 1.25, rider(C.purple, G(44, -104, .7, path('M-14,-20 C-14,4 14,4 14,-20Z M-3,-2 H3 V14 H-3Z M-12,14 H12 V19 H-12Z', C.gold)), { crown: true }).replace(/-86/g, '-70'), {})) +
    P(3, fires(60, 450, 230, 8, 1.15)) +
    P(4, G(560, 420, 1.15, city(0, 0, 1, '#c9a24c', '#9c7c34'), { rot: 9 }), fires(480, 350, 150, 5, 1.1), rock(700, 452, .9), line('M700,300 V380', C.white, 5, 'class="dash" stroke-dasharray="20 10"'), line('M640,462 q60,-24 120,0', C.white, 4), label(500, 256, 'one hour', 27)) +
    P(5, sun(730, 120, 26), crowd(640, 250, 120, 5, .8, { arms: 'up', robe: C.white }), path('M620,256 C680,246 740,262 800,250 V270 H620Z', C.olive), label(706, 296, 'Come out of her', 20));

  // ---------- the end ----------
  // Two accounts, side by side. Left: Ezekiel 38-39 (parts 1-5). Right: Revelation 20:7-10 (parts 6-7).
  // Scripture does not say that they are the same battle, so nothing crosses the line between them.
  S.gog = () => sky('storm') + ground(330, '#8a8a55', '#5f6238') + mountain(100, 250, 200, 110, '#6f7a86', true) + mountain(270, 250, 180, 90, '#5f6a76', true) +
    label(200, 36, 'Ezekiel 38–39', 30) + label(200, 62, 'timing debated', 19) + label(600, 36, 'Revelation 20:7–10', 30) + label(600, 62, 'after the 1,000 years', 19) +
    P(1, rep(4, i => horse(62 + i * 72, 292 + (i % 2) * 16, .48, { c: ['#4b3a2a', '#2b2926', '#6b5238', '#8d8063'][i], mane: '#1d1a17', rider: rider(C.iron, bow) })), label(200, 334, 'Gog, of the land of Magog', 21)) +
    P(2, [['Persia', 68, 100], ['Ethiopia', 200, 100], ['Libya', 332, 100], ['Gomer', 134, 156], ['Togarmah', 266, 156]].map((a, i) => line(`M${a[1] - 46},${a[2] + 44} V${a[2] - 14}`, C.brown, 5) + path(`M${a[1] - 44},${a[2] - 14} H${a[1] + 50} L${a[1] + 40},${a[2] + 4} L${a[1] + 50},${a[2] + 22} H${a[1] - 44}Z`, ['#7d8c4f', '#b5793a', '#b5483c', '#4d87a0', '#8a5f94'][i]) + label(a[1] + 1, a[2] + 11, a[0], 18)).join('')) +
    P(3, city(200, 420, .62), palm(128, 424, .5), palm(272, 424, .5), label(200, 446, 'Israel, back in the land', 20)) +
    P(4, rep(6, i => line(`M${96 + i * 46},${184 + (i % 2) * 18} l-14,36`, C.fire, 6) + circ(78 + i * 46, 230 + (i % 2) * 18, 6, C.white)), line('M150,200 l-14,38 l18,-3 l-12,38 M262,200 l-14,38 l18,-3 l-12,38', C.gold2, 5, 'class="fk"')) +
    P(5, G(346, 446, .7, rep(5, i => rect(-50 + i * 7, -8 - i * 9, 100 - i * 12, 7, C.brown, `transform="rotate(${i % 2 ? 12 : -12})"`)) + fires(-30, -20, 60, 3, .9)), rep(3, i => path(`M${22 + i * 30},446 v-18 a9,9 0 0 1 18,0 v18Z`, C.stone)), label(66, 478, '7 months', 20), label(346, 478, '7 years', 20)) +
    P(6, dragon(470, 226, .4), label(470, 251, 'Satan loosed', 20), city(600, 340, .7), army(424, 336, 80, 4, .55, { robe: '#3c2b26' }), army(696, 336, 80, 4, .55, { robe: '#3c2b26' }), label(600, 368, 'the beloved city', 20), label(560, 396, 'Gog and Magog gather', 22)) +
    P(7, rep(5, i => line(`M${556 + i * 26},${88 + (i % 2) * 14} l-6,${112 + (i % 3) * 14}`, C.fire, 8)), fires(548, 236, 108, 5, .8), ell(520, 452, 92, 20, '#b8431f'), fires(448, 452, 144, 6, .7), G(520, 446, .26, dragon(0, 0, 1), { rot: 22 }), label(520, 490, 'the lake of fire', 20), throne(714, 446, .4, C.white), label(714, 470, 'then the', 18), label(714, 491, 'White Throne', 19)) +
    line('M400,0 V500', C.gold, 6);

  S.coming = () => sky('glory') + path('M0,400 C200,380 600,390 800,400 V500 H0Z', '#4a3b28') +
    P(2, rays(420, 180, 300, 22), horse(420, 320, 1.5, { c: '#ffffff', mane: '#efe6cf', rider: rider(C.white, G(40, -120, 1, path('M-4,0 L-4,-58 L0,-68 L4,-58 L4,0Z', C.silver) + rect(-13, 0, 26, 5, C.gold)), { skin: '#f3d9ae', hair: '#b98f55', crown: true }) }), rect(330, 336, 200, 30, C.blood, 'rx="8"'), label(430, 358, 'KING OF KINGS', 22)) +
    P(1, G(120, 250, 1, rect(-90, 0, 180, 12, C.cream) + rep(5, i => path(`M${-72 + i * 34},0 l3,-16 h10 l3,16Z`, C.gold)) + person(-34, 0, 1, { robe: C.white, veil: '#fff', halo: true }) + person(24, 0, 1, { robe: C.white, hair: '#b98f55', sash: C.gold })), cloud(120, 280, 1.4), label(120, 120, 'marriage of the Lamb', 21, { dark: 1 })) +
    P(3, rep(6, i => horse(590 + (i % 3) * 78, 130 + Math.floor(i / 3) * 90, .52, { c: '#fff', mane: '#e6dcc2', rider: rider(C.white) })), cloud(660, 246, 1.5)) +
    P(4, army(40, 470, 330, 10, .78, { robe: '#3c2b26' }), soldier(400, 480, .95, { robe: C.purple }), crown(400, 388, .3), label(190, 362, 'Armageddon', 25)) +
    P(5, ell(660, 460, 130, 30, '#b8431f'), fires(560, 462, 200, 8, .9), G(620, 430, .4, monster(0, 0, 1, { c: '#3c1211', d: '#200908', heads: 7 }), { rot: 24 }), person(710, 452, .7, { robe: '#2b2926', rot: 30, arms: 'up' }));

  S.olives = () => sky('dawn') + ground(420, '#8a7a4c', '#5f5430') +
    P(1, city(130, 400, 1.05), army(20, 460, 210, 7, .7, { robe: '#3c2b26' })) +
    P(3, path('M270,430 C290,300 350,250 400,244 L384,320 L406,360 L386,430Z', '#7d8c4f'), path('M434,430 L424,364 L446,322 L432,246 C490,254 550,310 570,430Z', '#6d7b43'), tree(320, 350, .42, '#9aa877'), tree(520, 350, .42, '#9aa877'), tree(350, 400, .4, '#9aa877'), tree(490, 400, .4, '#9aa877'), path('M400,244 L384,320 L406,360 L386,430 H434 L424,364 L446,322 L432,246Z', '#e8d9a8'), line('M330,440 H260 M500,440 H580', C.gold2, 5)) +
    P(2, rays(416, 130, 230, 20), lord(416, 246, 1.6, { arms: 'out' })) +
    P(4, crowd(590, 440, 120, 4, .95, { arms: 'pray', seed: 8 }), label(650, 320, 'They shall look', 22), label(650, 344, 'on me', 22)) +
    P(5, path('M390,430 C360,460 200,460 0,490 V500 H800 V480 C620,460 460,462 430,430Z', C.water), line('M100,486 q30,-8 60,0 M560,480 q30,-8 60,0 M360,474 q30,-8 60,0', C.white, 4, 'class="wave"'));

  S.sheep = () => sky('glory') + ground(400) +
    P(1, rays(400, 150, 300, 22), throne(400, 350, 1.5), lord(400, 326, 1.5, { arms: 'out', crown: true }), angel(290, 300, .95), angel(510, 300, .95)) +
    P(2, glow(150, 400, 170), [[70, 400], [160, 380], [240, 410], [100, 456], [200, 462]].map(a => lamb(a[0], a[1], 1.15)).join(''), label(150, 300, 'Come, ye blessed', 24, { dark: 1 })) +
    P(3, rect(560, 330, 240, 170, '#2c1013', 'opacity=".4"'), [[620, 400], [720, 410], [660, 468], [750, 474]].map((a, i) => goat(a[0], a[1], .7, { flip: false, c: i % 2 ? '#5f5242' : '#7a6a58' })).join(''), label(680, 300, 'Depart from me', 24, { dark: 1 }));

  S.millennium = () => sky('day') + sun(400, 60, 30) + ground(380) +
    P(1, ell(110, 450, 92, 30, '#15100d'), dragon(112, 452, .62, { crowns: false }), chain(40, 400, 190, 410, 11), angel(120, 330, 1.2, { arms: 'one' }), key(146, 196, .8)) +
    P(2, mountain(400, 390, 330, 170, '#7d8c4f'), temple(400, 246, .85), rays(400, 150, 130, 16), lord(400, 236, .8), crowd(300, 400, 200, 9, .5, { arms: 'up', seed: 31 }), label(400, 116, 'Jerusalem', 25, { dark: 1 })) +
    P(3, lion(560, 462, .85), lamb(470, 470, 1), person(628, 478, .72, { robe: C.gold2, arms: 'out' }), G(384, 474, .7, leopard(0, 0, 1, {}))) +
    P(4, rep(4, i => throne(580 + i * 60, 300, .42) + person(580 + i * 60, 292, .5, { robe: C.white, crown: true }))) +
    P(5, rep(3, i => flame(700 + i * 30, 400 + i * 14, 1.1)), line('M690,320 l20,46 M724,318 l16,50 M756,324 l10,44', C.fire, 8), dragon(720, 470, .46, { crowns: false }), label(716, 494, 'last rebellion', 20));

  S.ezektemple = () => sky('dawn') + ground(330, '#9aa35a', '#6d7a3f') +
    P(1, temple(200, 330, 1.4), line('M60,350 H340', C.gold2, 5), line('M60,340 V360 M340,340 V360 M130,344 V356 M200,344 V356 M270,344 V356', C.gold2, 4), angel(380, 350, .9, { arms: 'hold' }), rect(404, 250, 5, 100, C.gold)) +
    P(2, rays(690, 130, 250, 22), sun(690, 130, 34), line('M640,160 C520,120 380,150 260,220', C.gold2, 8, 'opacity=".7" class="dash" stroke-dasharray="30 12"')) +
    P(3, path('M190,330 H210 C300,380 420,390 560,430 C640,450 720,460 800,470 V500 H420 C400,440 280,380 190,330Z', C.water), rep(4, i => G([290, 370, 460, 560][i], [380, 410, 446, 492][i], .85, person(0, [10, 26, 44, 74][i], 1, { robe: ROBE4[i], arms: i === 3 ? 'up' : 'down' }) + rect(-24, 0, 48, 80, C.water))), rep(4, i => label([290, 370, 460, 560][i] + 44, [366, 392, 424, 462][i], ['ankles', 'knees', 'loins', 'swim'][i], 18, { a: 'start' }))) +
    P(4, G(690, 484, .4, fish(0, 0, 1, '#c98f2e')), G(760, 490, .35, fish(0, 0, 1, '#50748a')), G(640, 494, .3, fish(0, 0, 1, '#b5483c')), tree(640, 420, .85, '#6b8741', { fruit: C.gold }), tree(740, 430, .95, '#6b8741', { fruit: C.red }));
  const ROBE4 = ['#b5483c', '#4d87a0', '#d08a45', '#8a5f94'];

  S.whitethrone = () => sky('storm') + rect(0, 400, 800, 100, '#33313a') +
    P(1, rays(400, 120, 340, 24, '#ffffff', .25), glow(400, 130, 210, '#ffffff', 1), throne(400, 260, 1.55, '#ffffff'), glow(400, 120, 80, '#ffffff', 1)) +
    P(2, crowd(40, 430, 250, 10, .85, { seed: 41, robe: '#6b675f' }), crowd(60, 480, 260, 9, .95, { seed: 43, robe: '#57534b' })) +
    P(3, book(330, 320, .95, '#57534b'), book(470, 320, .95, C.gold), label(330, 384, 'works', 22), label(470, 384, 'life', 22)) +
    P(4, ell(660, 460, 130, 34, '#b8431f'), fires(560, 466, 200, 9, 1.15), label(660, 352, 'the second death', 22)) +
    P(5, rect(590, 40, 190, 190, C.gold2, 'opacity=".9" rx="16"'), cross(650, 218, .85), person(730, 218, 1.1, { robe: C.white, arms: 'up', flip: true }), label(684, 262, 'Saved now: John 5:24', 18));

  S.newjerusalem = () => sky('heaven') +
    P(1, sun(90, 70, 0), cloud(120, 90, .9), cloud(690, 80, 1), path('M0,420 C200,390 600,400 800,410 V500 H0Z', '#8fae5a'), path('M0,460 C260,440 560,470 800,450 V500 H0Z', '#6b8741'), mountain(70, 420, 180, 70, '#8fa97a'), mountain(740, 414, 190, 80, '#8fa97a')) +
    P(2, rays(400, 170, 330, 26), path('M260,130 L400,90 L540,130 V330 L400,376 L260,330Z', '#f2d98a'), path('M260,130 L400,170 V376 L260,330Z', '#e7c566'), path('M400,170 L540,130 V330 L400,376Z', '#f6e3a4'), path('M260,130 L400,90 L540,130 L400,170Z', '#fff6d8'), rep(12, i => rect(i < 6 ? 262 + i * 23 : 402 + (i - 6) * 23, 0, 20, 9, ['#4d87a0', '#b5483c', '#7fae6a', '#8a5f94', '#e88a35', '#5d7f74'][i % 6], `transform="translate(0 ${i < 6 ? 334 + i * 7.4 : 378 - (i - 6) * 7.4}) skewY(${i < 6 ? 0 : 0})"`))) +
    P(3, rep(6, i => { const L = i < 3, k = i % 3, x = L ? 284 + k * 40 : 430 + k * 40, y = L ? 318 + k * 13 : 344 - k * 13; return path(`M${x - 11},${y} v-30 a11,11 0 0 1 22,0 v30Z`, C.white, `stroke="${C.gold}" stroke-width="3"`) + circ(x, y - 16, 4, '#e8e2f0'); })) +
    P(4, glow(400, 120, 130, '#ffffff', 1), lamb(394, 146, .95, { glow: true })) +
    P(5, path('M392,372 C360,410 440,430 380,500 H470 C500,430 420,410 412,368Z', '#7fc0d6'), tree(310, 460, 1, '#5f8a3c', { fruit: C.red }), tree(520, 462, 1, '#5f8a3c', { fruit: C.gold })) +
    P(6, crowd(60, 480, 200, 7, .85, { arms: 'up', seed: 51 }), crowd(580, 480, 180, 6, .85, { arms: 'up', seed: 52 }));

  return S;
})();
