// Calendar maths on Julian Day Numbers. Years are astronomical inside: 1 BC = 0.
const Cal = (() => {
  const { floor } = Math;
  const gregToJdn = (y, m, d) => { const a = floor((14 - m) / 12), Y = y + 4800 - a, M = m + 12 * a - 3; return d + floor((153 * M + 2) / 5) + 365 * Y + floor(Y / 4) - floor(Y / 100) + floor(Y / 400) - 32045; };
  const julToJdn = (y, m, d) => { const a = floor((14 - m) / 12), Y = y + 4800 - a, M = m + 12 * a - 3; return d + floor((153 * M + 2) / 5) + 365 * Y + floor(Y / 4) - 32083; };
  const split = (c, b) => { const d = floor((4 * c + 3) / 1461), e = c - floor(1461 * d / 4), m = floor((5 * e + 2) / 153); return { y: 100 * b + d - 4800 + floor(m / 10), m: m + 3 - 12 * floor(m / 10), d: e - floor((153 * m + 2) / 5) + 1 }; };
  const jdnToGreg = j => { const a = j + 32044, b = floor((4 * a + 3) / 146097); return split(a - floor(146097 * b / 4), b); };
  const jdnToJul = j => split(j + 32082, 0);
  const weekday = j => ((j + 1) % 7 + 7) % 7; // 0 = Sunday

  // Hebrew calendar with today's fixed rules (4th century AD). Months: 1 Nisan ... 7 Tishri ... 13 Adar II.
  const EPOCH = 347997;
  const leap = y => (7 * y + 1) % 19 < 7;
  const months = y => leap(y) ? 13 : 12;
  const delay = y => { const m = floor((235 * y - 234) / 19), p = 12084 + 13753 * m; let d = m * 29 + floor(p / 25920); if ((3 * (d + 1)) % 7 < 3) d++; return d; };
  const newYear = y => { const a = delay(y - 1), b = delay(y), c = delay(y + 1); return EPOCH + b + (c - b === 356 ? 2 : b - a === 382 ? 1 : 0); };
  const yearDays = y => newYear(y + 1) - newYear(y);
  const monthDays = (y, m) => [2, 4, 6, 10, 13].includes(m) || (m === 12 && !leap(y)) || (m === 8 && yearDays(y) % 10 !== 5) || (m === 9 && yearDays(y) % 10 === 3) ? 29 : 30;
  function hebToJdn(y, m, d) {
    let j = newYear(y) + d;
    if (m < 7) { for (let i = 7; i <= months(y); i++) j += monthDays(y, i); for (let i = 1; i < m; i++) j += monthDays(y, i); }
    else for (let i = 7; i < m; i++) j += monthDays(y, i);
    return j;
  }
  function jdnToHeb(j) {
    let y = floor((j - EPOCH) / 365.2468) ; while (hebToJdn(y + 1, 7, 1) <= j) y++; while (hebToJdn(y, 7, 1) > j) y--;
    let m = j < hebToJdn(y, 1, 1) ? 7 : 1; while (j >= hebToJdn(y, m, 1) + monthDays(y, m)) m++;
    return { y, m, d: j - hebToJdn(y, m, 1) + 1 };
  }
  const MONTHS = ['', 'Nisan', 'Iyar', 'Sivan', 'Tammuz', 'Av', 'Elul', 'Tishri', 'Cheshvan', 'Kislev', 'Tevet', 'Shevat', 'Adar', 'Adar II'];
  const monthName = (y, m) => m === 12 && leap(y) ? 'Adar I' : MONTHS[m];

  // [name, month, day, length, verses, meaning, part of Leviticus 23]
  const FEASTS = [
    ['Passover', 1, 14, 1, 'Leviticus 23:5; 1 Corinthians 5:7', 'Christ our Passover is slain', 1],
    ['Unleavened Bread', 1, 15, 7, 'Leviticus 23:6; 1 Corinthians 5:8', 'Christ without sin', 1],
    ['Firstfruits', 1, 16, 1, 'Leviticus 23:10-11; 1 Corinthians 15:20', 'Christ is risen (counts differ: Nisan 16, or the Sunday)', 1],
    ['Pentecost (Shavuot)', 3, 6, 1, 'Leviticus 23:15-16; Acts 2:1-4', 'The Holy Spirit comes', 1],
    ['Trumpets (Rosh Hashanah)', 7, 1, 1, 'Leviticus 23:24; Matthew 24:31', 'Israel gathered, still future', 1],
    ['Day of Atonement (Yom Kippur)', 7, 10, 1, 'Leviticus 23:27; Zechariah 12:10', 'Israel repents, still future', 1],
    ['Tabernacles (Sukkot)', 7, 15, 7, 'Leviticus 23:34; Zechariah 14:16', 'God dwells with His people', 1],
    ['Dedication (Hanukkah)', 9, 25, 8, 'John 10:22', 'The Temple cleansed in 164 BC', 0],
    ['Purim', 12, 14, 1, 'Esther 9:26', 'God saves the Jews in Persia', 0],
  ];
  const feastsOf = hy => FEASTS.map(f => ({ name: f[0], jdn: hebToJdn(hy, f[0] === 'Purim' && leap(hy) ? 13 : f[1], f[2]), days: f[3], refs: f[4], meaning: f[5], lev: !!f[6], hd: f[2], hm: monthName(hy, f[0] === 'Purim' && leap(hy) ? 13 : f[1]) }));
  const upcoming = j => { const y = jdnToHeb(j).y; return [...feastsOf(y), ...feastsOf(y + 1)].filter(f => f.jdn + f.days > j).sort((a, b) => a.jdn - b.jdn); };
  return { gregToJdn, julToJdn, jdnToGreg, jdnToJul, weekday, hebToJdn, jdnToHeb, leap, monthName, monthDays, feastsOf, upcoming };
})();
