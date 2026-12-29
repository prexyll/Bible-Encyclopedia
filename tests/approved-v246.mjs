// Owner request 2026-12-28, approved 2026-12-29: Colossians 3:17 and 3:23 (KJV) read "what soever", a
// typing error; other public-domain King James copies read "whatsoever". Put exactly those two words back.
// Owner request 2026-12-28, approved 2026-12-29: Cebuano John 6:9 began with its words run together.
// Only spaces were added.
// Owner request 2026-12-29: eleven KJV verses had one word in two pieces; five King James copies have one word there.
const JOINED = {
  44: ['them that dwell in Jerusalem; and we cannot', '"For we cannot but speak', 'if it be of God, ye cannot'],
  54: ['"Whereunto I am ordained', 'they that are otherwise cannot', 'lay hold on eternal life, whereunto'],
  55: ['"Whereunto I am appointed', '"Wherein I suffer trouble', 'abideth faithful: he cannot'],
  58: ['"Wherein God, willing', 'of which we cannot now speak'],
};
const split = text => text.replace(/cannot|(here)(unto|in)/, (word, a, b) => a ? `${a} ${b}` : 'can not');
export const beforeV246 = (file, source) => {
  if (file === 'data/bible/BUGNA/43.js') {
    const spaced = '"May usa dinhi ka bata nga lalake nga adunay';
    if (source.split(spaced).length !== 2) throw new Error('Approved v246 correction changed in ' + file);
    return source.replace(spaced, () => '"Mayusadinhikabatangalalakenga adunay');
  }
  const book = file.match(/^data\/bible\/KJV\/(44|54|55|58)\.js$/)?.[1];
  if (book) return JOINED[book].reduce((text, now) => {
    if (text.split(now).length !== 2) throw new Error('Approved v246 correction changed in ' + file);
    return text.replace(now, () => split(now));
  }, source);
  if (file !== 'data/bible/KJV/51.js') return source;
  const now = '"And whatsoever ye do';
  if (source.split(now).length !== 3) throw new Error('Approved v246 correction changed in ' + file);
  return source.replaceAll(now, () => '"And what soever ye do');
};
