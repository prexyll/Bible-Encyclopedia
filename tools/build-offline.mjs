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

// The optional ministry pack (ministry/pack.js), in parts, so that a teacher saves only what is needed: 'app' (the program
// files and the course list), a language ('en'), one age group in that language ('en.LE': its lessons, the English file
// where a lesson has no translation yet, and the Bible books they quote), and the pictures. A pack is its part and the
// shared ones, each file once. Nothing here is in the list above.
export const PACK = 'ministry/pack.json';
export function buildPack() {
  const N = read('sw.js').toString('utf8').match(/const V = 'be-v(\d+)'/)[1];
  const json = f => { const t = read(f).toString('utf8'); return JSON.parse(t.slice(t.indexOf('['), t.lastIndexOf(']') + 1)); };
  const books = json('data/books.js').flatMap(b => [[b.KJV, b.id], ...(b.KJV === 'Psalms' ? [['Psalm', b.id]] : [])]);
  const byName = new Map(books);
  const text = read('ministry/data/course.js').toString('utf8');
  const course = JSON.parse(text.slice(text.indexOf('{', text.indexOf('"course",')), text.lastIndexOf(')')));
  // The fourth number is what is downloaded: the server sends text compressed.
  const packed = (url, file) => { const row = entry(url, file); return [...row, /\.(?:js|css|html|svg|json)$/.test(file) ? zlib.gzipSync(read(file)).length : row[1]]; };
  const app = f => packed(`${f}?v=${N}`, f);
  // Every verse is written "Book chapter:verse".
  const quoted = (words, edition) => [...words.matchAll(/((?:[123] )?(?:Song of Solomon|[A-Z][a-z]+)) \d+:\d+/g)]
    .filter(([, name]) => byName.has(name)).map(([, name]) => `data/bible/${edition}/${byName.get(name)}.js`);
  const part = (list, verses) => [...list.map(app), ...[...new Set(verses)].sort().map(f => packed(f, f))];
  const files = { app: ['ministry/ministry.css', ...['view', 'pack', 'home', 'icons', 'games', 'games-more', 'scenes', 'stage', 'classroom', 'data/course'].map(f => `ministry/${f}.js`)].map(app) };
  // A public package may hold only some languages (tools/public_release.py).
  for (const [lang, edition] of [['en', 'KJV'], ['tl', 'ADB'], ['ceb', 'BUGNA']].filter(([x]) => !course.langs || course.langs.includes(x))) {
    const shared = [`ministry/ui.${lang}.js`, `ministry/guide.${lang}.js`, ...['titles', 'play', 'more', 'resources'].map(f => `ministry/data/${f}.${lang}.js`)];
    files[lang] = part(shared, shared.flatMap(f => quoted(read(f).toString('utf8'), edition)));
    for (const { id: age } of course.ages) {
      const list = [`ministry/data/quiz.${age}.${lang}.js`, `ministry/data/talk.${age}.${lang}.js`], verses = [];
      for (const lesson of course.lessons) {
        const langs = course.ready[`${age}-${lesson.id}`];
        if (!langs) continue;
        const shown = langs.includes(lang) ? lang : 'en', file = `ministry/data/${age}-${lesson.id}.${shown}.js`;
        list.push(file);
        // The page shows the memory verse in the lesson's language; the activities, in the reader's.
        for (const used of new Set([edition, shown === lang ? edition : 'KJV'])) verses.push(...quoted(`${read(file)} ${lesson.reading[age]} ${lesson.memory[age]}`, used));
      }
      files[`${lang}.${age}`] = part(list, verses);
    }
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
  // A public package without approved lessons has no ministry folder.
  const pack = fs.existsSync(path.join(root, 'ministry')) ? buildPack() : '{"files":{}}';
  if (fs.existsSync(path.join(root, 'ministry'))) fs.writeFileSync(path.join(root, PACK), pack);
  const parts = Object.entries(JSON.parse(pack).files), total = (list, n) => (list.reduce((sum, x) => sum + x[n], 0) / 1e6).toFixed(2);
  for (const [name, list] of parts) console.log(`${PACK}: ${name.padEnd(7)} ${String(list.length).padStart(3)} files, ${total(list, 3)} MB to download, ${total(list, 1)} MB stored`);
  const mb = list => (list.reduce((n, x) => n + x[1], 0) / 1e6).toFixed(1);
  console.log(`${OUTPUT}: v${data.version}, ${data.shell.length} app files (${mb(data.shell)} MB), ${data.library.length} library files (${mb(data.library)} MB, about ${(data.download / 1e6).toFixed(1)} MB compressed)`);
}
