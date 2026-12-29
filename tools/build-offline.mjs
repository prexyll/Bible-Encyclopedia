// Makes offline-manifest.json: every public file the app needs without internet, with its size and SHA-256.
// Run after any change to an app or data file:  node tools/build-offline.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT = 'offline-manifest.json';
// The large library folders. sw.js keeps these in their own cache (its CONTENT pattern must match them).
export const LIBRARY_DIRS = ['data/bible', 'data/plus', 'data/strongs', 'data/webster', 'data/tsk', 'js/generated'];

const read = f => {
  const bytes = fs.readFileSync(path.join(root, f));
  // The published site has LF line ends. A Windows checkout may not, and must give the same list.
  return /\.(?:js|css|html|svg|webmanifest|json)$/.test(f) ? Buffer.from(bytes.toString('utf8').replaceAll('\r\n', '\n')) : bytes;
};
const entry = (url, file) => { const b = read(file); return [url, b.length, crypto.createHash('sha256').update(b).digest('hex').slice(0, 16)]; };
const walk = dir => fs.readdirSync(path.join(root, dir), { withFileTypes: true })
  .flatMap(e => e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]);

export function build() {
  const sw = read('sw.js').toString('utf8');
  const { CORE, N } = new Function('self', 'caches', sw + ';return { CORE, N }')({ addEventListener() {} }, {});
  // The app shell, under the same addresses sw.js saves it. The list cannot contain itself.
  const shell = CORE.filter(f => f !== OUTPUT).map(f => entry(/^(js|css|data)\/.*\.(?:css|js)$/.test(f) ? `${f}?v=${N}` : f, f === './' ? 'index.html' : f));
  const library = LIBRARY_DIRS.flatMap(walk).filter(f => f.endsWith('.js')).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).map(f => entry(f, f));
  // About how much a reader downloads for the library: the server sends it compressed.
  const download = library.reduce((n, x) => n + zlib.gzipSync(read(x[0])).length, 0);
  const rows = list => list.map(x => '  ' + JSON.stringify(x)).join(',\n');
  return `{"version":${+N},\n"download":${download},\n"shell":[\n${rows(shell)}\n],\n"library":[\n${rows(library)}\n]}\n`;
}

// The optional ministry pack (ministry/pack.js): for each language its lesson files, the English file where a lesson has
// no translation yet, and the Bible books those lessons quote. Nothing here is in the list above.
export const PACK = 'ministry/pack.json';
export function buildPack() {
  const N = read('sw.js').toString('utf8').match(/const V = 'be-v(\d+)'/)[1];
  const json = f => { const t = read(f).toString('utf8'); return JSON.parse(t.slice(t.indexOf('['), t.lastIndexOf(']') + 1)); };
  const books = json('data/books.js').flatMap(b => [[b.KJV, b.id], ...(b.KJV === 'Psalms' ? [['Psalm', b.id]] : [])]);
  const byName = new Map(books);
  const course = read('ministry/data/course.js').toString('utf8');
  const ready = JSON.parse(course.slice(course.indexOf('{', course.indexOf('"course",')), course.lastIndexOf(')'))).ready;
  const app = f => entry(`${f}?v=${N}`, f);
  const files = {};
  for (const [lang, edition] of [['en', 'KJV'], ['tl', 'ADB'], ['ceb', 'BUGNA']]) {
    const list = ['ministry/view.js', 'ministry/pack.js', 'ministry/games.js', 'ministry/games-more.js', 'ministry/data/course.js'].map(app), quoted = new Map();
    const play = `ministry/data/play.${lang}.js`;
    const more = `ministry/data/more.${lang}.js`;
    list.push(app(play), app(more), app('ministry/classroom.js'), app(`ministry/data/resources.${lang}.js`));
    for (const age of ['LE', 'BA', 'RT']) list.push(app(`ministry/data/quiz.${age}.${lang}.js`), app(`ministry/data/talk.${age}.${lang}.js`));
    for (const [, name] of read(more).toString('utf8').matchAll(/((?:[123] )?(?:Song of Solomon|[A-Z][a-z]+)) \d+:\d+/g))
      if (byName.has(name)) quoted.set(`data/bible/${edition}/${byName.get(name)}.js`, 1);
    for (const [, name] of read(play).toString('utf8').matchAll(/((?:[123] )?(?:Song of Solomon|[A-Z][a-z]+)) \d+:\d+/g))
      if (byName.has(name)) quoted.set(`data/bible/${edition}/${byName.get(name)}.js`, 1);
    for (const [key, langs] of Object.entries(ready)) {
      const shown = langs.includes(lang) ? lang : 'en', file = `ministry/data/${key}.${shown}.js`;
      list.push(app(file));
      // Every verse a lesson names is written "Book chapter:verse", in its text and in the course list.
      const text = read(file).toString('utf8') + course, used = shown === lang ? edition : 'KJV';
      for (const [, name] of text.matchAll(/((?:[123] )?(?:Song of Solomon|[A-Z][a-z]+)) \d+:\d+/g))
        if (byName.has(name)) quoted.set(`data/bible/${used}/${byName.get(name)}.js`, 1);
    }
    files[lang] = [...list, ...[...quoted.keys()].sort().map(f => entry(f, f))];
  }
  // Pictures are a download of their own, asked for separately and shared by all three languages.
  // The picture cards of the games come with them. Coloring sheets are large and only for printing: a third download.
  const drawn = (pack, kinds, ...code) => {
    const lists = walk('ministry/data').filter(f => kinds.test(f)).sort();
    const used = new Set(lists.flatMap(f => [...read(f).toString('utf8').matchAll(/"([^" ]+\.(?:webp|svg))"/g)].map(m => `ministry/art/${m[1]}`)));
    if (used.size) files[pack] = ['ministry/view.js', 'ministry/pack.js', 'ministry/data/course.js', ...code, ...lists, ...[...used].sort()].map(app);
  };
  drawn('art', /\/(?:art|cards)\.\w+\.js$/);
  drawn('coloring', /\/coloring\.\w+\.js$/, 'ministry/classroom.js');
  const rows = list => list.map(x => '  ' + JSON.stringify(x)).join(',\n');
  return `{"version":${+N},\n"files":{\n${Object.entries(files).map(([lang, list]) => `"${lang}":[\n${rows(list)}\n]`).join(',\n')}\n}}\n`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const text = build(), data = JSON.parse(text);
  fs.writeFileSync(path.join(root, OUTPUT), text);
  const pack = buildPack();
  fs.writeFileSync(path.join(root, PACK), pack);
  console.log(`${PACK}: ${Object.entries(JSON.parse(pack).files).map(([l, f]) => `${l} ${f.length} files (${(f.reduce((n, x) => n + x[1], 0) / 1e6).toFixed(1)} MB)`).join(', ')}`);
  const mb = list => (list.reduce((n, x) => n + x[1], 0) / 1e6).toFixed(1);
  console.log(`${OUTPUT}: v${data.version}, ${data.shell.length} app files (${mb(data.shell)} MB), ${data.library.length} library files (${mb(data.library)} MB, about ${(data.download / 1e6).toFixed(1)} MB compressed)`);
}
