// Every page follows the Cross AD 33 / AD 30 choice, from one rule (owner, v241). Before v241 the church began in
// AD 33 even when AD 30 was chosen, and the maps mixed both datings in one list.
// Run:  node tests/chronology-browser.mjs
import assert from 'node:assert/strict';
import {chromium, launchOptions, root, fileURL} from './browser-support.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions);
const open = async cross => {
  const context = await browser.newContext({viewport: {width: 1280, height: 800}, reducedMotion: 'reduce', offline: true});
  if (cross) await context.addInitScript(c => { if (location.protocol === 'file:' && !sessionStorage.seeded) { sessionStorage.seeded = 1; localStorage.setItem('be-cross', c); } }, cross);
  const page = await context.newPage();
  await page.goto(app + '#/about');
  const view = async (hash, ready) => {
    // Mark the page shown now, so that the wait below cannot be answered by it.
    await page.evaluate(h => { document.querySelector('#view').firstElementChild.setAttribute('data-old', ''); location.hash = h; }, '#/' + hash);
    await page.waitForFunction(() => !document.querySelector('#view [data-old]'));
    await page.locator(ready).first().waitFor({state: 'attached'});
    return (await page.locator('#view').textContent()).replace(/\s+/g, ' ');
  };
  return {context, page, view};
};
// The maps, in the order of the events: the year each one shows.
const mapYears = async ({page, view}) => { await view('map', '#msel option'); return page.evaluate(() => Object.fromEntries(Atlas.list().map(e => [e.t, e.y]))); };

try {
  for (const [cross, other] of [[33, 30], [30, 33]]) {
    const app = await open(cross), {page, view} = app, chosen = `AD ${cross}`, say = m => `${m} (Cross AD ${cross})`;
    assert.match(await view('story', '.sv, a'), new RegExp(`${chosen} to AD 95 ?The church begins`), say('Part 14 starts with the chosen year'));
    const maps = await mapYears(app);
    for (const t of ['The Cross and the empty tomb', 'Jesus goes up to heaven', 'Pentecost']) assert.equal(maps[t], chosen === 'AD 33' ? 'AD 33 (others say AD 30)' : 'AD 30 (main date AD 33)', say(t));
    // One dating for the whole life of Jesus: entries written with AD 33 and with AD 30 agree.
    assert.equal(maps['Lazarus is raised'], `about ${chosen}`, say('Lazarus'));
    assert.equal(maps['Bartimaeus and Zacchaeus at Jericho'], `about ${chosen}`, say('Jericho'));
    assert.equal(maps['The entry into Jerusalem'], `about ${chosen}`, say('Entry'));
    assert.equal(maps['John preaches in the wilderness'], `about AD ${cross - 4}`, say('John'));
    assert.equal(maps['Peter, John and Stephen in Jerusalem'], `about ${chosen} to 34`, say('the first church'));
    assert.equal(maps['Saul meets Christ'], 'about AD 34', say('a date that does not hang on the Cross stays'));
    assert.equal(maps['The council at Jerusalem'], 'about AD 49', say('the council stays'));
    assert.match(await view('search/pentecost', 'a.chip[data-ev="pentecost"]'), new RegExp(`Pentecost, ${chosen}`), say('Search'));
    assert.match(await view('prophecy/cross', '.steps li'), new RegExp(`Fulfilled: ${chosen}`), say('prophecy page'));
    assert.match(await view('prophecy/temple70', '.steps li'), new RegExp(`about ${70 - cross} years before`), say('years counted from the Cross'));
    assert.match(await view('end', '.ecard'), new RegExp(`died ${chosen} \\(or AD ${other}\\)`), say('end-times chart'));
    assert.match(await view('church-history', '.church-marker'), new RegExp(`${chosen} — Believers gathered`), say('church history'));
    assert.match(await view('study/story/smyth', '.story li'), new RegExp(`about ${chosen} ?Pentecost`), say('study story'));
    const note = await view('study/lesson/jesus-12', '.jl-event, h1');
    assert.ok(!/This map entry says/.test(note), say('no out-of-date map note in the lessons'));
    // Daniel's Seventy Weeks is worked out with AD 33 and says so.
    const weeks = await view('prophecy/weeks', '.steps li');
    assert.match(weeks, /Reaches AD 33 on this count/, say('the Daniel count keeps AD 33'));
    assert.equal(/worked out with the Cross in AD 33/.test(weeks), cross === 30, say('the note about the Daniel count'));
    // The titles of the Presentation library follow too.
    await view('control', '#view h1');
    const titles = await page.evaluate(async () => { await loadLater(['slides', 'teaching']).catch(() => {}); return FOTLibrary.entries('event').filter(e => /^(Pentecost ·|The Cross)/.test(e.title)).map(e => e.title); });
    assert.ok(titles.length >= 2 && titles.every(t => t.endsWith(chosen)), say('library titles: ' + titles.join(' | ')));
    await app.context.close();
  }
  console.log('PASS: every page follows the Cross AD 33 / AD 30 choice; independent dates and the Daniel count stay.');
} finally {
  await browser.close();
}
