// Owner request 2026-12-28 (v246, waiting for owner approval): Colossians 3:17 and 3:23 (KJV) read "what soever", a
// typing error; other public-domain King James copies read "whatsoever". Put exactly those two words back.
// Owner request 2026-12-28 (v246, waiting for owner approval): Cebuano John 6:9 began with its words run together.
// Only spaces were added.
export const beforeV246 = (file, source) => {
  if (file === 'data/bible/BUGNA/43.js') {
    const spaced = '"May usa dinhi ka bata nga lalake nga adunay';
    if (source.split(spaced).length !== 2) throw new Error('Approved v246 correction changed in ' + file);
    return source.replace(spaced, () => '"Mayusadinhikabatangalalakenga adunay');
  }
  if (file !== 'data/bible/KJV/51.js') return source;
  const now = '"And whatsoever ye do';
  if (source.split(now).length !== 3) throw new Error('Approved v246 correction changed in ' + file);
  return source.replaceAll(now, () => '"And what soever ye do');
};
