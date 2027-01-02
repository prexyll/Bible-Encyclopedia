// Browser checks for the Control Center, the projector window and the Hymnal, opened from file://.
// Run: node tests/fot-presentation-browser.mjs   (needs Chrome; screenshots go to screenshots/)
// The Cebuano checks use made-up words and keys made for the test, served from 127.0.0.1.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';
import { launch, REPO } from './cdp-support.mjs';
import { lockedHymnal } from './hymnal-support.mjs';

const out = path.join(REPO, 'screenshots');
fs.mkdirSync(out, { recursive: true });
const temp = fs.mkdtempSync(path.join(out, 'files-'));
const HELPERS = `
  window.q = s => document.querySelector(s);
  window.all = s => [...document.querySelectorAll(s)];
  window.btn = t => all('#view button').find(x => x.textContent.trim() === t);
  window.wait = ms => new Promise(r => setTimeout(r, ms));
  window.set = (el, v, type = 'input') => { el.value = v; el.dispatchEvent(new Event(type, { bubbles: true })); if (type === 'input') el.dispatchEvent(new Event('change', { bubbles: true })); };
  window.text = s => (q(s)?.innerText || '').replace(/\\s+/g, ' ');
  window.preview = () => text('.fot-preview .fot-main');
  window.live = () => text('.fot-live-panel .fot-main');
  window.until = async fn => { for (let i = 0; i < 80; i++) { if (fn()) return true; await wait(100); } throw Error('timed out: ' + fn); };
  1`;

// A small gradient photo and a half-second silent sound file.
function png(w, h) {
  const rows = [];
  for (let y = 0; y < h; y++) { rows.push(0); for (let x = 0; x < w; x++) rows.push(x * 255 / w | 0, y * 255 / h | 0, 140); }
  const chunk = (type, data) => { const body = Buffer.concat([Buffer.from(type), data]), n = Buffer.alloc(4), c = Buffer.alloc(4); n.writeUInt32BE(data.length); c.writeUInt32BE(zlib.crc32(body)); return Buffer.concat([n, body, c]); };
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head.set([8, 2], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(Buffer.from(rows))), chunk('IEND', Buffer.alloc(0))]);
}
function wav() {
  const data = 4000, b = Buffer.alloc(44 + data, 128);
  b.write('RIFF'); b.writeUInt32LE(36 + data, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(8000, 24); b.writeUInt32LE(8000, 28); b.writeUInt16LE(1, 32); b.writeUInt16LE(8, 34); b.write('data', 36); b.writeUInt32LE(data, 40);
  return b;
}
fs.writeFileSync(path.join(temp, 'photo.png'), png(640, 360));
fs.writeFileSync(path.join(temp, 'sound.wav'), wav());

const browser = await launch({ width: 1366, height: 650 });
const page = browser.page;
let server;
try {
  const run = (code, p = page) => p.eval(`(async()=>{${code}})()`);
  const open = async hash => { await page.goto(hash); await page.eval(HELPERS); await run(`await until(() => q('#view .fot-cc, #view .fot-hymnal'))`); };
  const noScroll = async label => assert.deepEqual(await run(`const v=q('#view'); return [v.scrollHeight-v.clientHeight, v.scrollWidth-v.clientWidth, document.documentElement.scrollHeight-innerHeight]`), [0, 0, 0], 'page scroll at ' + label);

  // ---------- Control Center ----------
  await open('#/control');
  await run(`localStorage.clear()`);
  await run(`await until(() => preview().includes('John 3:16'))`);
  const logo = await run(`return live()`);

  // Teaching Library: every category previews; choosing and switching language never touch Live.
  await run(`q('.fot-tabs [data-tab=lesson]').click(); await until(() => q('.fot-lib-list .fot-result'))`);
  await run(`set(q('.fot-lib-search'),'why we can trust'); await wait(300); q('.fot-result[data-id="lesson:1"]').click(); await until(() => preview().includes('Why We Can Trust')); set(q('.fot-lib-search'),''); await wait(300)`);
  const library = await run(`return [FOT_LIBRARY.items.length, document.querySelectorAll('.fot-lib-list .fot-result').length]`);
  assert.ok(library[0] > 1500 && library[1] === 30, 'the whole library, 30 rows at a time: ' + library);
  const categories = await run(`const s=q('select[aria-label="Category"]'); const seen=[]; for (const o of [...s.options].slice(1)) { set(s,o.value,'change'); await wait(100); const r=q('.fot-lib-list .fot-result'); const id=r.dataset.id; r.click(); await until(() => q('.fot-lib-list .fot-result[data-id="'+id+'"][aria-selected=true]') && q('.fot-lib-head') && q('.fot-sections input') && !q('.fot-go').disabled); seen.push(o.text.replace(/ \\(\\d+\\)$/,'')) } set(s,s.options[0].value,'change'); return seen`);
  assert.deepEqual(categories, await run(`return [...FOTLibrary.CATEGORIES]`), 'every category previews');
  await run(`set(q('.fot-lib-search'),'why we can trust'); await wait(300); q('.fot-result[data-id="lesson:1"]').click(); await until(() => preview().includes('Why We Can Trust'))`);
  await run(`btn('Add to Schedule').click()`);
  for (const lang of ['tl', 'ceb', 'en']) await run(`set(q('.fot-lang select'),'${lang}','change'); await wait(500); if (!preview()) throw Error('lesson preview lost')`);
  assert.equal(await run(`return live()`), logo, 'selecting and switching language left Live alone');

  // ---------- Smart Bible Search ----------
  await run(`q('.fot-tabs [data-tab=bible]').click(); await wait(300);
    window.find = async (words, expect) => { const s=q('.fot-bible-search'); s.focus(); q('.fot-search-results').replaceChildren(); q('.fot-search-results').hidden=true; set(s, words); await until(() => !q('.fot-search-results').hidden && text('.fot-hit').includes(expect)); };
    window.enter = () => q('.fot-bible-search').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));
    window.edition = name => all('.fot-editions button').find(b => b.textContent === name).click();
    window.title = () => text('.fot-preview .fot-heading'); 1`);
  const timing = {};
  const search = async (name, words, expect) => { timing[name] = await run(`const t=performance.now(); await find(${JSON.stringify(words)}, ${JSON.stringify(expect)}); return Math.round(performance.now()-t)`); };
  for (const [words, expect] of [['John 3:16', 'John 3:16'], ['Jn 3:16', 'John 3:16'], ['Gen 1', 'Genesis 1'], ['Rom 8:28', 'Romans 8:28'], ['John 3:16-18', 'John 3:16-18'], ['Psalm 23', 'Psalms 23'], ['Awit 23', 'Psalms 23'], ['Jhon 3:16', 'John 3:16']])
    await search(words, words, expect);
  await search('first word search (builds index)', 'for god so loved', 'John 3:16');
  await search('English', 'god loved the world gave son', 'John 3:16');
  await search('Tagalog', 'ang panginoon ay aking pastor', 'Psalms 23:1');
  await search('Cebuano', 'gihigugma sa Dios ang kalibutan', 'John 3:16');
  await search('misspelled', 'for god so loved the wrold', 'John 3:16');
  await search('partial', 'the lord is my sheph', 'Psalms 23:1');
  assert.match(await run(`return text('.fot-hit')`), /KJV|Exact/);
  assert.equal(await run(`return new Set(all('.fot-hit b').map(x=>x.textContent)).size === all('.fot-hit').length`), true, 'one result per verse');
  // Arrow keys move, Enter loads Preview, Live stays.
  await search('keys', 'jesus wept', 'John 11:35');
  await run(`enter(); await until(() => title().includes('John 11:35'))`);
  assert.equal(await run(`return live()`), logo, 'a search result never goes Live');
  await search('arrow', 'for god so loved', 'John 3:16');
  await run(`const s=q('.fot-bible-search'); for (const key of ['ArrowDown','ArrowUp']) s.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true})); enter(); await until(() => title().includes('John 3:16'))`);

  // ---------- the three edition buttons ----------
  await search('range', 'John 3:16-18', 'John 3:16-18'); await run(`enter(); await until(() => title().includes('John 3:16'))`);
  for (const [button, heading, words] of [['Tagalog', 'Juan 3:16', 'ADB'], ['Cebuano', 'Juan 3:16', 'BUGNA'], ['KJV', 'John 3:16', 'KJV']]) {
    timing['switch to ' + button] = await run(`const t=performance.now(); edition('${button}'); await until(() => title().includes('${words}') && title().includes('${heading}')); return Math.round(performance.now()-t)`);
    assert.equal(await run(`return all('.fot-editions button[aria-pressed=true]').map(b=>b.textContent).join()`), button);
    assert.equal(await run(`return all('.fot-verses label').length`), 3, 'the verse range stays');
  }
  // Unticked verses survive an edition switch.
  await run(`all('.fot-verses input')[1].click(); await wait(300); edition('Tagalog'); await until(() => title().includes('ADB')); await wait(300)`);
  assert.deepEqual(await run(`return all('.fot-verses input').map(x=>x.checked)`), [true, false, true]);
  assert.equal(await run(`return live()`), logo);

  // ---------- manual boxes: typeable, any edition's book name, lists not cut off ----------
  await run(`edition('KJV'); await wait(300); window.boxes=()=>all('.fot-combo input'); window.type=(el,v)=>{el.focus(); set(el,v)}; window.pick=el=>el.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}))`);
  await run(`type(boxes()[0],'mga salmo'); const list=boxes()[0].parentElement.querySelector('.fot-combo-list'); const r=list.getBoundingClientRect(); const hit=document.elementFromPoint(r.left+20, r.top+8); if (!list.contains(hit)) throw Error('suggestions are hidden'); pick(boxes()[0]); if (boxes()[0].value!=='Psalms') throw Error(boxes()[0].value)`);
  await run(`type(boxes()[0],'rom'); pick(boxes()[0]); type(boxes()[1],'8'); pick(boxes()[1]); await until(() => title().includes('Romans 8')); type(boxes()[2],'28'); pick(boxes()[2]); await until(() => title().includes('Romans 8:28'))`);

  // ---------- backgrounds ----------
  await run(`btn('Go Live').click()`);
  const liveBg = () => run(`return q('.fot-live-panel .fot-canvas').dataset.bg`);
  const previewBg = () => run(`return q('.fot-preview .fot-canvas').dataset.bg`);
  for (const id of ['olive', 'parchment', 'sky', 'dawn', 'deep', 'forest', 'cross', 'hills', 'vine', 'classic']) {
    await run(`set(q('.fot-background'),'${id}','change'); await until(() => q('.fot-preview .fot-canvas').dataset.bg==='${id}')`);
    if (id !== 'classic') await page.shot(path.join(out, `background-${id}.png`));
    assert.equal(await liveBg(), 'classic', 'choosing a background does not change Live');
  }
  await page.files('[aria-label="Choose a background photo"]', [path.join(temp, 'photo.png')]);
  await run(`await until(() => q('.fot-preview .fot-photo-bg img')?.naturalWidth === 640)`);
  assert.equal(await run(`return getComputedStyle(q('.fot-preview .fot-photo-bg img')).objectFit`), 'cover');
  await page.shot(path.join(out, 'background-photo-dark.png'));
  await run(`set(q('.fot-background'),'photo-light','change'); await until(() => q('.fot-preview .fot-canvas').dataset.overlay==='light')`);
  await page.shot(path.join(out, 'background-photo-light.png'));
  // Saved with the schedule item: edition and background come back.
  await run(`set(q('.fot-background'),'parchment','change'); edition('Cebuano'); await until(() => title().includes('BUGNA')); await wait(300); btn('Add to Schedule').click(); set(q('.fot-background'),'classic','change'); edition('KJV'); await until(() => title().includes('KJV'))`);
  await run(`set(q('[aria-label="Schedule name"]'),'Backgrounds'); btn('Save').click(); btn('Clear').click(); await wait(200); set(q('[aria-label="Saved schedules"]'),'Backgrounds','change'); btn('Open').click(); await wait(200); all('.fot-item').at(-1).click(); await until(() => title().includes('BUGNA'))`);
  assert.equal(await previewBg(), 'parchment');
  assert.equal(await run(`return all('.fot-editions button[aria-pressed=true]')[0].textContent`), 'Cebuano');
  assert.match(await run(`return all('.fot-item').at(-1).innerText`), /Roma/);
  assert.match(await run(`return all('.fot-item').at(-1).innerText`), /BUGNA/);
  await run(`btn('Go Live').click()`);
  assert.equal(await liveBg(), 'parchment');
  assert.match(await run(`return live()`), /BUGNA/);
  await run(`set(q('.fot-background'),'classic','change'); await wait(300); btn('Clear').click()`);

  // Hymn (never translated), typed text, manual hymn, photo and sound.
  await run(`q('.fot-tabs [data-tab=hymn]').click(); set(q('.fot-library-body input[type=search]'),'amazing grace'); q('.fot-result').click(); await until(() => preview().includes('Amazing Grace')); btn('Add to Schedule').click()`);
  await run(`set(q('.fot-lang select'),'tl','change'); await wait(400); if (!preview().includes('Amazing Grace') || !text('.fot-library-body').includes('never translated')) throw Error('hymn language'); set(q('.fot-lang select'),'en','change')`);
  await run(`btn('+ Add Hymn').click(); const d = () => q('.fot-hymn-dialog'); set(d().querySelector('.fot-hymn-paste'), 'Service song\\n\\n1. First test stanza\\n\\nChorus:\\nTest response'); await until(() => d().querySelectorAll('.fot-hymn-edit').length === 2); [...d().querySelectorAll('button')].find(b => b.textContent === 'Save and Add to Presentation Schedule').click(); await until(() => !d() && preview().includes('Service song')); q('.fot-preview .fot-row button[title="Next preview slide"]').click(); if (!preview().includes('First test stanza')) throw Error('verse')`);
  await run(`q('.fot-tabs [data-tab=text]').click(); set(q('.fot-library-body input'),'Welcome'); set(q('.fot-library-body textarea'),'Welcome to our worship service.'); btn('Preview text').click(); await until(() => preview().includes('worship service')); btn('Add to Schedule').click(); set(q('.fot-lang select'),'tl','change'); await wait(400); btn('Edit translation').click(); set(q('.fot-translation textarea'),'Maligayang pagdating.'); btn('Save translation').click(); await until(() => preview().includes('Maligayang pagdating')); set(q('.fot-lang select'),'en','change'); await until(() => preview().includes('worship service'))`);
  await run(`q('.fot-tabs [data-tab=media]').click()`);
  await page.files('.fot-library-body input[type=file]', [path.join(temp, 'sound.wav')]);
  await run(`await until(() => q('.fot-preview audio')); btn('Add to Schedule').click()`);
  await run(`q('.fot-tabs [data-tab=photo]').click()`);
  await page.files('.fot-library-body input[type=file]', [path.join(temp, 'photo.png')]);
  await run(`await until(() => q('.fot-preview img.fot-media-fill')?.naturalWidth === 640); btn('Add to Schedule').click()`);

  // Schedule: preview on click, reorder, edit, save, reopen, navigation.
  assert.equal(await run(`return all('.fot-item').length`), 5);
  const onAir = await run(`return live()`);
  await run(`all('.fot-item')[0].click(); await wait(600); all('.fot-item-tools')[0].children[1].click()`);
  assert.equal(await run(`return live()`), onAir, 'schedule clicks left Live alone');
  const order = await run(`return all('.fot-item b').map(x=>x.textContent)`);
  await run(`set(q('[aria-label="Schedule name"]'),'Sunday'); btn('Save').click(); btn('Clear').click(); await wait(200); set(q('[aria-label="Saved schedules"]'),'Sunday','change'); btn('Open').click(); location.hash='#/time'; await wait(600); location.hash='#/control'; await until(() => q('.fot-item'))`);
  assert.deepEqual(await run(`return all('.fot-item b').map(x=>x.textContent)`), order);
  await run(`all('.fot-item-tools')[0].children[2].click(); await until(() => btn('Update schedule item') && !btn('Update schedule item').disabled); btn('Update schedule item').click()`);
  assert.equal(await run(`return all('.fot-item').length`), 5);

  // Projector window: separate, content only.
  await run(`btn('Open Live Window').click(); await until(() => q('.fot-live-panel .fot-connection').dataset.connection === 'connected')`);
  const target = (await browser.targets()).find(t => t.url.includes('fot-live.html'));
  const output = await browser.attach(target.targetId);
  const shown = () => output.eval(`(()=>({words:document.querySelector('.fot-main').innerText.replace(/\\s+/g,' '),alert:document.querySelector('.fot-alert').hidden?'':document.querySelector('.fot-alert').textContent,black:!document.querySelector('.fot-black').hidden,controls:/Schedule|Preview|Go Live/.test(document.body.innerText)}))()`);
  await run(`all('.fot-item b').find(x=>x.textContent==='Welcome').closest('button').click(); await until(() => preview().includes('worship service')); btn('Go Live').click(); set(q('[aria-label="Announcement for the lower third"]'),'Potluck after the service'); btn('Alert / Announcement').click(); await wait(700)`);
  let now = await shown();
  assert.match(now.words, /worship service/); assert.equal(now.alert, 'Potluck after the service'); assert.equal(now.controls, false);
  await output.size(1280, 720); await browser.sleep(300); await output.shot(path.join(out, 'live-window.png'));
  await run(`set(q('.fot-background'),'hills','change'); await until(() => q('.fot-preview .fot-canvas').dataset.bg==='hills')`);
  assert.equal(await output.eval(`document.querySelector('.fot-canvas').dataset.bg`), 'classic', 'projector keeps its picture until Go Live');
  await run(`btn('Go Live').click(); await wait(500)`);
  assert.equal(await output.eval(`document.querySelector('.fot-canvas').dataset.bg`), 'hills');
  await run(`set(q('.fot-background'),'photo-dark','change'); await until(() => q('.fot-preview .fot-photo-bg')); btn('Go Live').click(); await wait(700)`);
  assert.equal(await output.eval(`document.querySelector('.fot-photo-bg img')?.naturalWidth`), 640, 'photo background on the projector');
  await output.shot(path.join(out, 'live-window-photo-background.png'));
  await run(`set(q('.fot-background'),'classic','change'); await wait(300); btn('Go Live').click(); await wait(300)`);
  await run(`btn('Black Screen').click(); await wait(300)`); assert.equal((await shown()).black, true);
  await run(`btn('Black Screen').click(); btn('Clear Alert').click(); btn('Happy Birthday').click(); await wait(300)`);
  now = await shown(); assert.equal(now.words, 'Happy Birthday'); assert.equal(now.alert, ''); assert.equal(now.black, false);
  await run(`set(q('[aria-label="Custom standby message"]'),'Service starts at 9'); btn('Custom Standby').click(); await wait(300)`);
  assert.equal((await shown()).words, 'Service starts at 9');

  // ---------- hymn lines: Preview, Live, projector window ----------
  // E018 has long lines; E001 has short ones.
  const verseOne = number => run(`return (()=>{const h=FOT_ENGLISH_HYMNS.find(x=>x.number==='${number}'); return h.parts[h.order[0]][1]})()`);
  for (const number of ['E001', 'E018']) {
    const stored = await verseOne(number);
    await run(`q('.fot-tabs [data-tab=hymn]').click(); btn('All Hymns').click(); set(q('.fot-library-body input[type=search]'),'${number}'); all('.fot-result').find(x=>x.textContent.startsWith('${number} ')).click(); await until(() => preview().includes(${number === 'E001' ? "'Amazing Grace'" : "'All Creatures'"})); q('[title="Next preview slide"]').click(); btn('Go Live').click(); await wait(600)`);
    const read = `(()=>{const b=document.querySelector(SEL+' .fot-body'); return {text:b.textContent, space:getComputedStyle(b).whiteSpace, align:getComputedStyle(b).textAlign, fits:b.scrollHeight<=b.clientHeight+1}})()`;
    for (const [where, value] of [['preview', await page.eval(read.replace('SEL', "'.fot-preview'"))], ['live', await page.eval(read.replace('SEL', "'.fot-live-panel'"))], ['projector', await output.eval(read.replace('SEL', "''"))]])
      assert.deepEqual(value, { text: stored, space: 'pre-wrap', align: 'center', fits: true }, number + ' ' + where);
    for (const [w, h] of [[1920, 1080], [1366, 768], [1280, 720]]) {
      await output.size(w, h); await browser.sleep(300);
      await output.shot(path.join(out, `hymn-${number}-projector-${w}x${h}.png`));
    }
  }

  // Window sizes: nothing scrolls, nothing is clipped.
  await run(`btn('Go Live').click(); q('.fot-tabs [data-tab=bible]').click(); await wait(600)`);
  for (const [w, h] of [[1920, 960], [1536, 730], [1366, 650], [1280, 600], [1024, 640]]) {
    await page.size(w, h); await browser.sleep(500);
    await noScroll(w + 'x' + h);
    assert.deepEqual(await run(`return all('.fot-panel').filter(p => p.scrollHeight - p.clientHeight > 1).map(p => p.className)`), [], 'clipped panel at ' + w + 'x' + h);
    await page.shot(path.join(out, `control-${w}x${h}.png`));
  }

  await page.size(1366, 650);
  for (const theme of [0, 1, 2, 3, 4]) {
    await run(`all('#theme-menu button')[${theme}].click(); await wait(300)`);
    await noScroll('theme ' + theme);
    await page.shot(path.join(out, `control-theme-${theme}.png`));
  }
  // Phones stack the four areas and scroll down, never sideways.
  for (const [name, w, h] of [['portrait', 390, 800], ['landscape', 844, 390]]) {
    await page.size(w, h, true); await browser.sleep(500);
    assert.equal(await run(`const v=q('#view'); return v.scrollWidth - v.clientWidth`), 0, name + ' sideways scroll');
    await page.shot(path.join(out, `control-phone-${name}.png`));
  }

  // ---------- Hymnal ----------
  await page.size(1366, 700);
  await open('#/hymnal');
  // The 292 official hymns and the one added in Presentation, which was kept.
  await run(`await until(() => q('.fot-hymn-count')?.textContent === '293 hymns'); if (q('.fot-hymn-count').textContent !== '293 hymns' || all('.fot-hymn-row').length !== 25) throw Error('list')`);
  await page.shot(path.join(out, 'hymnal-list.png'));
  await run(`btn('Next page →').click(); if (!text('.fot-hymn-pager').includes('Page 2 of 12')) throw Error('pages'); set(q('.fot-hymn-tools input'),'wretch like me'); if (q('.fot-hymn-count').textContent !== '1 hymn') throw Error('lyric search'); q('.fot-hymn-row').click(); if (all('.fot-hymn-part').length < 3) throw Error('lyrics')`);
  await page.shot(path.join(out, 'hymnal-hymn.png'));
  assert.deepEqual(await run(`const h=FOT_ENGLISH_HYMNS.find(x=>x.number==='E001'), p=q('.fot-hymn-part p'); return [p.textContent === h.parts[h.order[0]][1], getComputedStyle(p).whiteSpace, !!btn('Present Hymn')]`), [true, 'pre-wrap', false], 'Hymnal page lines, no Present button');
  await run(`btn('Back to hymn list').click()`);
  for (const theme of [0, 1, 2, 3, 4]) {
    await run(`all('#theme-menu button')[${theme}].click(); await wait(200)`);
    await noScrollAcross();
    await page.shot(path.join(out, `hymnal-theme-${theme}.png`));
  }
  async function noScrollAcross() { assert.equal(await run(`const v=q('#view'); return v.scrollWidth - v.clientWidth`), 0, 'sideways scroll'); }
  await page.size(390, 800, true); await browser.sleep(400); await noScrollAcross(); await page.shot(path.join(out, 'hymnal-mobile.png'));
  await page.size(1366, 700);

  // ---------- private Cebuano collection, with made-up words ----------
  const hymnal = await lockedHymnal(i => `1. PRIVATE-MARKER ${i}\nikaduhang linya,\nikatulong linya.\n\nCoro:\nkoro sa sulay`);
  let requests = 0;
  const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
  server = http.createServer((req, res) => {
    const name = decodeURIComponent(req.url.split('?')[0]);
    if (name === '/data/fot-cebuano-locked.js') { requests++; res.writeHead(200, { 'content-type': 'text/javascript' }); return res.end(hymnal.file); }
    const file = path.join(REPO, name === '/' ? 'index.html' : name);
    if (!file.startsWith(path.resolve(REPO) + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
  });
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  await page.eval(`location.href='http://127.0.0.1:${server.address().port}/index.html#/hymnal'; 1`);
  await browser.sleep(1500); await page.eval(HELPERS); await run(`await until(() => q('.fot-hymnal'))`);
  const enter = field => run(`set(q('[aria-label="Activation password"]'),${JSON.stringify(field)}); btn('Activate the Cebuano Hymnal').click()`);
  const machine = async () => { await run(`await until(() => /^\\w{7}-/.test(text('.fot-hymn-id')))`); return run(`return q('.fot-hymn-id').textContent`); };
  const unlock = async () => { await run(`btn('Bisaya (Cebuano)').click()`); await enter(await hymnal.password(await machine())); await run(`await until(() => text('.fot-hymn-gate').includes('This device is activated'))`); };
  const giveUp = () => run(`FOTHymnVault.forget(); await until(() => !FOTHymnVault.unlocked); await wait(200)`);
  await run(`btn('Bisaya (Cebuano)').click()`);
  assert.equal(requests, 0, 'the locked hymnal is not fetched before it is needed');
  await machine(); await enter('wrong-passphrase-value'); await run(`await until(() => text('.fot-hymn-activate').includes('The password has 208 letters'))`);
  await unlock();
  await run(`q('.fot-hymn-row').click()`);
  assert.deepEqual(await run(`const p=q('.fot-hymn-part p'); return [p.textContent, getComputedStyle(p).whiteSpace, !!btn('Present Hymn')]`), ['1. PRIVATE-MARKER 1\nikaduhang linya,\nikatulong linya.', 'pre-wrap', false], 'Cebuano lines');
  await giveUp();
  assert.equal(await run(`return document.body.textContent.includes('PRIVATE-MARKER')`), false, 'giving the activation up removes the words');
  const hide = `Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'hidden'}); document.dispatchEvent(new Event('visibilitychange')); delete document.visibilityState;`;
  // The hymnal is activated in Hymnal only; Presentation reads the same collection (v200).
  await unlock();
  await run(`location.hash='#/control'; await until(() => q('.fot-cc')); localStorage.clear(); q('.fot-tabs [data-tab=hymn]').click(); set(q('.fot-lang select'),'ceb','change')`);
  await run(`await until(() => q('.fot-library-body .fot-result')); q('.fot-library-body .fot-result').click(); await until(() => preview().includes('Sulayan')); btn('Add to Schedule').click(); q('[title="Next preview slide"]').click(); btn('Go Live').click()`);
  for (const where of ['.fot-preview', '.fot-live-panel'])
    assert.deepEqual(await run(`const b=q('${where} .fot-body'); return [b.textContent, getComputedStyle(b).whiteSpace, getComputedStyle(b).textAlign]`), ['1. PRIVATE-MARKER 1\nikaduhang linya,\nikatulong linya.', 'pre-wrap', 'center'], 'Cebuano ' + where);
  // The separate projector window shows the same private lines, and loses them when the hymnal locks.
  await run(`btn('Open Live Window').click(); await until(() => q('.fot-live-panel .fot-connection').dataset.connection === 'connected')`);
  const privateTarget = (await browser.targets()).find(t => t.url.startsWith('http') && t.url.includes('fot-live.html'));
  const screen = await browser.attach(privateTarget.targetId);
  await browser.sleep(400);
  assert.deepEqual(await screen.eval(`(()=>{const b=document.querySelector('.fot-body'); return [b.textContent, getComputedStyle(b).whiteSpace, getComputedStyle(b).textAlign, /Schedule|Go Live/.test(document.body.innerText)]})()`), ['1. PRIVATE-MARKER 1\nikaduhang linya,\nikatulong linya.', 'pre-wrap', 'center', false], 'Cebuano projector');
  assert.equal(await run(`return /PRIVATE-MARKER|Sulayan/.test(JSON.stringify({...localStorage}) + JSON.stringify({...sessionStorage}) + location.href)`), false, 'nothing private is stored');
  await run(`${hide} await wait(300)`);
  assert.match(await run(`return preview()`), /PRIVATE-MARKER/, 'hiding the window keeps the imported hymns');
  await giveUp();
  assert.equal(await run(`return preview()`), '', 'Lock clears Preview');
  assert.match(await run(`return text('.fot-item')`), /Cebuano hymn #1 \(locked\)/);
  assert.equal(await run(`return live()`), logo, 'Lock removes the private slide from Live');
  await browser.sleep(300);
  assert.equal(await screen.eval(`document.body.textContent.includes('PRIVATE-MARKER')`), false, 'Lock removes the words from the projector');

  assert.deepEqual(browser.errors, []);
  console.log('Timings (ms):', JSON.stringify(timing));
  console.log('PASS Control Center, projector window, Hymnal and private Cebuano checks. Screenshots in screenshots/.');
} finally {
  server?.close();
  await browser.close();
  fs.rmSync(temp, { recursive: true, force: true });
}
