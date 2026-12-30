// How long an update takes and how much it downloads: a small and a major release, on a fast, a slow and a very slow line,
// and one whose connection breaks halfway. Real Chromium, real service worker, compressed as GitHub Pages sends it.
//   PLAYWRIGHT_MODULE=… node tools/measure-updates.mjs [folder of the version to measure] [--json file] [--only words]
// The version in the folder is on the device; the release that follows it is made here from the same folder. "Not
// usable" is the time in which no page can be read or something covers it; "updated" is when the new version is on the screen.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {slowServer, PROFILES} from '../tests/slow-network-support.mjs';
const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const args = process.argv.slice(2), option = name => { const i = args.indexOf(name); return i < 0 ? null : args.splice(i, 2)[1]; };
const json = option('--json'), only = option('--only');
const base = path.resolve(args[0] || path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'fot-measure-update-'));
process.on('exit', () => fs.rmSync(work, {recursive: true, force: true}));
const N = +fs.readFileSync(path.join(base, 'sw.js'), 'utf8').match(/be-v(\d+)/)[1];
const ITEMS = ['index.html', 'fot-live.html', 'sw.js', 'icon.svg', 'manifest.webmanifest', 'offline-manifest.json', 'css', 'data', 'icons', 'js', 'ministry', 'tools/build-offline.mjs'];
// The files that changed in a real small release (v258) and a real major one (v259).
const RELEASES = {
  small: ['js/map.js'],
  major: ['js/map.js', 'js/timeline.js', 'js/scenes.js', 'js/fot-library.js', 'js/biblestory.js', 'js/prophecy.js', 'js/core.js', 'js/ceb.js', 'js/print-studio.js', 'data/history.js', 'data/teaching-library.js', 'data/timeline-books.js', 'css/app.css', 'css/teaching.css'],
};
function release(name) {
  const dir = path.join(work, name), next = N + 1;
  for (const item of ITEMS) fs.cpSync(path.join(base, item), path.join(dir, item), {recursive: true});
  const edit = (file, change) => { const at = path.join(dir, file); fs.writeFileSync(at, change(fs.readFileSync(at, 'utf8'))); };
  for (const file of RELEASES[name]) edit(file, text => text + `\n/* changed in v${next} */\n`);
  for (const file of ['index.html', 'fot-live.html']) edit(file, text => text.replaceAll(`?v=${N}"`, `?v=${next}"`));
  edit('sw.js', text => text.replaceAll(`be-v${N}`, `be-v${next}`));
  edit('js/main.js', text => text.replaceAll(`'v${N}'`, `'v${next}'`));
  edit('js/study.js', text => text.replaceAll(`>v${N}<`, `>v${next}<`));
  execFileSync(process.execPath, [path.join(dir, 'tools/build-offline.mjs')], {stdio: 'ignore'});
  return dir;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (check, ms) => { const end = Date.now() + ms; for (;;) { if (await check().catch(() => false)) return true; if (Date.now() > end) return false; await sleep(100); } };
const version = page => page.evaluate(() => +document.querySelector('script[src^="js/main.js"]').src.split('v=')[1]);

async function measure(name, dir, profile, cut) {
  const server = await slowServer(base, 'fast', {secure: true}), {net} = server;
  const result = {release: name, line: profile, ...(cut ? {cut: true} : {})};
  const ctx = await chromium.launchPersistentContext(path.join(work, `p-${name}-${profile}-${!!cut}`), {channel: 'chromium', headless: true, args: [server.trust]});
  try {
    let page = await ctx.newPage();
    await page.goto(server.url);
    await until(() => page.evaluate(n => navigator.serviceWorker.controller && caches.open('be-v' + n).then(c => c.match('index.html')).then(Boolean), N), 60000);
    await sleep(6000); // the quiet downloads of a first visit
    await page.goto('about:blank');
    net.dir = dir; server.use(profile); net.sent = 0; net.requests.length = 0;
    const start = Date.now(), seconds = () => +((Date.now() - start) / 1000).toFixed(1);
    await page.goto(server.url, {waitUntil: 'commit'});
    const readable = () => page.evaluate(() => !!document.querySelector('#view h1, #view .home, #view a') && !document.getElementById('updating'));
    let covered = 0, spent = 0;
    // The time during which the reader cannot use the app because something covers the page, or there is no page yet.
    const watching = {on: true}, watcher = (async () => { let last = Date.now(); while (watching.on) { const free = await readable().catch(() => false), now = Date.now(); if (!free) covered += now - last; last = now; await sleep(50); } })();
    if (cut) { // the connection breaks when half of the release has arrived, and comes back 5 seconds later
      await until(async () => net.sent > cut / 2, 60000);
      spent = net.sent; net.offline = true; server.drop();
      await sleep(5000);
      net.offline = false;
      result['KB before the break'] = Math.round(spent / 1024);
    }
    const done = await until(async () => await version(page) === N + 1 && await readable(), 200000), took = seconds();
    watching.on = false; await watcher;
    result['not usable for s'] = +(covered / 1000).toFixed(1);
    result['updated after s'] = done ? took : 'not within 200 s';
    result.KB = Math.round(net.sent / 1024); result.files = net.requests.length;
  } finally { await ctx.close(); await server.close(); }
  return result;
}
const jobs = [];
for (const name of Object.keys(RELEASES)) {
  const dir = release(name);
  for (const profile of Object.keys(PROFILES)) jobs.push([name, dir, profile]);
  if (name === 'major') jobs.push([name, dir, 'verySlow', 370000]);
}
// Three at a time: they mostly wait for the slow line.
const list = jobs.filter(([name, , profile, cut]) => !only || `${name} ${profile}${cut ? ' cut' : ''}`.includes(only)), out = [];
let next = 0;
await Promise.all([1, 2, 3].map(async () => { while (next < list.length) { const i = next++; out[i] = await measure(...list[i]); console.log(JSON.stringify(out[i])); } }));
if (json) fs.writeFileSync(json, JSON.stringify({version: N, results: out}, null, 1));
