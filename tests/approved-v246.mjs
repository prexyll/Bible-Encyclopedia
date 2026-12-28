// Owner request 2026-12-28 (v246, waiting for owner approval): Colossians 3:17 and 3:23 (KJV) read "what soever", a
// typing error; other public-domain King James copies read "whatsoever". Put exactly those two words back.
export const beforeV246 = (file, source) => {
  if (file !== 'data/bible/KJV/51.js') return source;
  const now = '"And whatsoever ye do';
  if (source.split(now).length !== 3) throw new Error('Approved v246 correction changed in ' + file);
  return source.replaceAll(now, () => '"And what soever ye do');
};
