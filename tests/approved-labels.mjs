// Owner request 2026-12-22: the app's own view is labelled "Biblical Truth — Rightly Divided".
// Preservation tests apply exactly these approved replacements to the older baseline; any other change still fails.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const PAIRS = JSON.parse(fs.readFileSync(new URL('./approved-labels.json', import.meta.url), 'utf8'));
export const relabel = s => PAIRS.reduce((t, [from, to]) => t.replaceAll(from, () => to), s);
const lf = s => s.replaceAll('\r\n', '\n');
// `undo` takes back a file's recorded approved changes first, so that only a label may differ beyond them.
export const onlyRelabelled = (commit, file, undo = (f, source) => source) => {
  try {
    const old = execFileSync('git', ['show', commit + ':' + file], {encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore']});
    return beforeV194(file, undo(file, lf(fs.readFileSync(file, 'utf8')))) === relabel(lf(old));
  } catch { return false; }
};
// Owner request 2026-12-22: Genesis does not name the forbidden fruit, so the two Eden drawings show it purple, not apple-red.
// Put the earlier colour back; all other code must match the baseline.
export const eden = (file, source) => {
  const changes = {'js/scenes.js': ['{ fruit: C.purple }), serpent', '{ fruit: C.red }), serpent'], 'js/timeline.js': ['fruit: A.C.purple }) + A.palm', 'fruit: A.C.red }) + A.palm']};
  if (!changes[file]) return source;
  const [now, before] = changes[file];
  if (source.split(now).length !== 2) throw new Error('Approved Eden change missing in ' + file);
  return source.replace(now, () => before);
};
// Owner requests 2026-12-22 (v189-v190): whole names on the angel, Satan and demon bars and every era, whole era drawings,
// and King James results when a Tagalog or Cebuano verse search finds nothing. Put the v188 lines back; all other code must match.
const V189 = JSON.parse(fs.readFileSync(new URL('./approved-v189.json', import.meta.url), 'utf8'));
// Owner request 2026-12-23 (v194): angel and beast drawings follow their passages, and the Revelation 12 text names both periods.
const V194 = JSON.parse(fs.readFileSync(new URL('./approved-v194.json', import.meta.url), 'utf8'));
// Unseen world timeline alignment (v197, waiting for owner approval): the undated fall of Satan is off the years,
// ministry and Cross dates line up, and names no longer cover each other. Put the v196 lines back; all other code must match.
const V197 = JSON.parse(fs.readFileSync(new URL('./approved-v197.json', import.meta.url), 'utf8'));
// Owner approval 2026-12-23 (v203): Scripture follows the chosen language. Put the v200 lines back; all other code must match.
const V203 = JSON.parse(fs.readFileSync(new URL('./approved-v203.json', import.meta.url), 'utf8'));
// Owner approval 2026-12-24 (v204): Gospel chronology. A data file loaded later, the why-it-is-here slide and the version
// number. Put the v203 lines back; all other code must match.
const V204 = JSON.parse(fs.readFileSync(new URL('./approved-v204.json', import.meta.url), 'utf8'));
// v232 (review): the comparisons of the remaining studies. Only the version number is raised. Put the v231 lines back.
const V232 = JSON.parse(fs.readFileSync(new URL('./approved-v232.json', import.meta.url), 'utf8'));
export const beforeV232 = (file, source) => (V232[file] || []).reduce((text, [now, before]) => {
  if (text.split(now).length !== 2) throw new Error('Approved v232 change missing in ' + file);
  return text.replace(now, () => before);
}, source.replaceAll('\r\n', '\n'));
// v231 (waiting for owner approval): more doctrinal comparisons. Only the version number changes in the frozen files.
const V231 = JSON.parse(fs.readFileSync(new URL('./approved-v231.json', import.meta.url), 'utf8'));
export const beforeV231 = (file, source) => (V231[file] || []).reduce((text, [now, before]) => {
  if (text.split(now).length !== 2) throw new Error('Approved v231 change missing in ' + file);
  return text.replace(now, () => before);
}, beforeV232(file, source));
// Owner approval 2026-12-26 (v230): the doctrinal comparisons of Comparative Religion. Presentation names the part of a
// comparison on each of its slides and treats the list of Roman Catholic subjects as a list, not a lesson. The version
// number is raised. Put the v229 lines back; all other code must match.
const V230 = JSON.parse(fs.readFileSync(new URL('./approved-v230.json', import.meta.url), 'utf8'));
export const beforeV230 = (file, source) => (V230[file] || []).reduce((text, [now, before]) => {
  if (text.split(now).length !== 2) throw new Error('Approved v230 change missing in ' + file);
  return text.replace(now, () => before);
}, beforeV231(file, source));
// v229 (waiting for owner approval): Back and Next go through the end of the story in order: Millennium, Satan
// released, the rebellion and its end, the Great White Throne, Eternity. Put the v228 lines back; all else must match.
const V229 = JSON.parse(fs.readFileSync(new URL('./approved-v229.json', import.meta.url), 'utf8'));
export const beforeV229 = (file, source) => (V229[file] || []).reduce((text, [now, before]) => {
  if (text.split(now).length !== 2) throw new Error('Approved v229 change missing in ' + file);
  return text.replace(now, () => before);
}, beforeV230(file, source));
// Owner approval 2026-12-26 (v228): a tap on empty space under Eternity opens the Eternity panel, not the Millennium
// or Rapture panel. Put the v227 lines back; all else must match.
const V228 = JSON.parse(fs.readFileSync(new URL('./approved-v228.json', import.meta.url), 'utf8'));
export const beforeV228 = (file, source) => (V228[file] || []).reduce((text, [now, before]) => {
  if (text.split(now).length !== 2) throw new Error('Approved v228 change missing in ' + file);
  return text.replace(now, () => before);
}, beforeV229(file, source));
// v227 (waiting for owner approval): the Timeline's picture line has Satan's release, the final Gog and Magog rebellion
// and the Great White Throne between the Millennium and Eternity. Put the v225 lines back; all else must match.
const V227 = JSON.parse(fs.readFileSync(new URL('./approved-v227.json', import.meta.url), 'utf8'));
export const beforeV227 = (file, source) => (V227[file] || []).reduce((text, [now, before]) => {
  if (text.split(now).length !== 2) throw new Error('Approved v227 change missing in ' + file);
  return text.replace(now, () => before);
}, beforeV228(file, source));
// v225 (waiting for owner approval): the End Times charts show Satan's release and the final Gog and Magog rebellion
// after the 1,000 years (Revelation 20:7-10), and lesson 44, theology 212 and the Gog prophecy keep Ezekiel 38-39 apart
// from it. Put the v224 lines and words back; everything else must match.
const V225 = JSON.parse(fs.readFileSync(new URL('./approved-v225.json', import.meta.url), 'utf8'));
export const beforeV225 = (file, source) => (V225[file] || []).reduce((text, [now, before]) => {
  if (text.split(now).length !== 2) throw new Error('Approved v225 change missing in ' + file);
  return text.replace(now, () => before);
}, beforeV227(file, source));
// v224 (waiting for owner approval): Isaiah 60:3 is a possible connection of the wise men, not a named fulfilment.
// Put the v223 prophecy step, link kind, its test list and the drawing of that step back (owner request: the wise men are
// not drawn as three kings at the manger); all other code must match.
const V224 = JSON.parse(fs.readFileSync(new URL('./approved-v224.json', import.meta.url), 'utf8'));
const beforeV224 = (file, source) => (V224[file] || []).reduce((text, [now, before]) => {
  if (text.split(now).length !== 2) throw new Error('Approved v224 change missing in ' + file);
  return text.replace(now, () => before);
}, beforeV225(file, source));
// v222 (waiting for owner approval): the lesson on Biblical prayer. Its two files load with the course; the lesson list,
// search and routes name it; the version number is raised. Put the v221 lines back; all other code must match.
const V222 = JSON.parse(fs.readFileSync(new URL('./approved-v222.json', import.meta.url), 'utf8'));
const beforeV222 = (file, source) => (V222[file] || []).reduce((text, [now, before]) => {
  if (text.split(now).length !== 2) throw new Error('Approved v222 change missing in ' + file);
  return text.replace(now, () => before);
}, beforeV224(file, source));
// Owner approval 2026-12-25 (v220): Jesus lessons name each event and its Gospels, and a slide too tall for the screen
// is divided. Put the v219 lines of the slide builder and its style back; all other code must match.
const V220 = JSON.parse(fs.readFileSync(new URL('./approved-v220.json', import.meta.url), 'utf8'));
const beforeV220 = (file, source) => (V220[file] || []).reduce((text, [now, before]) => {
  if (text.split(now).length !== 2) throw new Error('Approved v220 change missing in ' + file);
  return text.replace(now, () => before);
}, beforeV222(file, source));
// v209 (waiting for owner approval): the wine study beside lesson 8. Its data file is loaded later; search, the lesson
// list and the routes name it; the version number is raised. Put the v208 lines back; all other code must match.
const V209 = JSON.parse(fs.readFileSync(new URL('./approved-v209.json', import.meta.url), 'utf8'));
const beforeV209 = (file, source) => (V209[file] || []).reduce((text, [now, before]) => {
  if (text.split(now).length !== 2) throw new Error('Approved v209 change missing in ' + file);
  return text.replace(now, () => before);
}, beforeV220(file, source));
// v208: the Jesus lesson list is one column. Only the version number touches protected lines.
const V208 = JSON.parse(fs.readFileSync(new URL('./approved-v208.json', import.meta.url), 'utf8'));
const beforeV208 = (file, source) => (V208[file] || []).reduce((text, [now, before]) => {
  if (text.split(now).length !== 2) throw new Error('Approved v208 change missing in ' + file);
  return text.replace(now, () => before);
}, beforeV209(file, source));
// v207: the Jesus lessons preview. Only the version number touches protected lines.
const V207 = JSON.parse(fs.readFileSync(new URL('./approved-v207.json', import.meta.url), 'utf8'));
const beforeV207 = (file, source) => (V207[file] || []).reduce((text, [now, before]) => {
  if (text.split(now).length !== 2) throw new Error('Approved v207 change missing in ' + file);
  return text.replace(now, () => before);
}, beforeV208(file, source));
// v206: one stray comma removed from the coastline data so the SQLite build can read it. Only the version number
// touches protected lines. Put the v205 lines back, then continue.
const V206 = JSON.parse(fs.readFileSync(new URL('./approved-v206.json', import.meta.url), 'utf8'));
const beforeV206 = (file, source) => (V206[file] || []).reduce((text, [now, before]) => {
  if (text.split(now).length !== 2) throw new Error('Approved v206 change missing in ' + file);
  return text.replace(now, () => before);
}, beforeV207(file, source));
// Owner request 2026-12-24 (v205): the general chronology disclaimer is removed. Only the version number touches
// protected lines. Put the v204 lines back; all other code must match.
const V205 = JSON.parse(fs.readFileSync(new URL('./approved-v205.json', import.meta.url), 'utf8'));
const beforeV205 = (file, source) => (V205[file] || []).reduce((text, [now, before]) => {
  if (text.split(now).length !== 2) throw new Error('Approved v205 change missing in ' + file);
  return text.replace(now, () => before);
}, beforeV206(file, source));
export const beforeV204 = (file, source) => (V204[file] || []).reduce((text, [now, before]) => {
  if (text.split(now).length !== 2) throw new Error('Approved v204 change missing in ' + file);
  return text.replace(now, () => before);
}, beforeV205(file, source));
export const beforeV203 = (file, source) => (V203[file] || []).reduce((text, [now, before]) => {
  if (text.split(now).length !== 2) throw new Error('Approved v203 change missing in ' + file);
  return text.replace(now, () => before);
}, beforeV204(file, source));
const beforeV197 = (file, source) => (V197[file] || []).reduce((text, [now, before]) => {
  if (text.split(now).length !== 2) throw new Error('Approved v197 change missing in ' + file);
  return text.replace(now, () => before);
}, beforeV203(file, source));
export const beforeV194 = (file, source) => (V194[file] || []).reduce((text, [now, before]) => {
  if (text.split(now).length !== 2) throw new Error('Approved v194 change missing in ' + file);
  return text.replace(now, () => before);
}, beforeV197(file, source));
export const beforeV189 = (file, source) => (V189[file] || []).reduce((text, [now, before]) => {
  if (text.split(now).length !== 2) throw new Error('Approved v189 change missing in ' + file);
  return text.replace(now, () => before);
}, beforeV194(file, source));
