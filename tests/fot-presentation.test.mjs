// Presentation Control Center: language switching, lesson selection, Preview, Schedule and Live, all content types.
// Run: node --test tests/fot-presentation.test.mjs   (browser checks: node tests/fot-presentation-browser.mjs)
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

const books = {
  KJV: [null, null, ['For God so loved the world', 'For God sent not his Son']],
  ADB: [null, null, ['Sapagka\'t gayon na lamang', 'Sapagka\'t hindi sinugo']],
  BUGNA: [null, null, ['Kay gihigugma gayud', 'Kay ang Dios wala magpadala']],
};
function app() {
  const store = new Map();
  const context = vm.createContext({
    Blob, JSON, setTimeout,
    localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) },
    loadBook: async edition => books[edition].map(c => c || []),
    bookName: (_, edition) => ({ KJV: 'John', ADB: 'Juan', BUGNA: 'Juan' })[edition],
    parseRef: s => /^John 3:16$/.test(s) ? { b: 43, c: 3, v: 1, c2: 3, v2: 1 } : null,
    refList: s => String(s).split(';').filter(Boolean),
    LESSONS: [['1', 'First Lesson', '', '', '', '', '', 'Opening words', [['Point one', 'God speaks.', ['John 3:16'], []], ['Point two', 'We listen.', [], []]]]],
    CEB: { 'First Lesson': 'Unang Leksyon' },
  });
  vm.runInContext(read('js/core.js').match(/const MARKED = [\s\S]*?const perWord = .*;/)[0], context); // the emphasis marks of the lessons
  for (const f of ['fot-slides', 'fot-translate', 'fot-content', 'fot-service-schedule', 'fot-show'])
    vm.runInContext(read(`js/${f}.js`), context);
  vm.runInContext('globalThis.api={FOTSlides,FOTTranslate,FOTContent,FOTShow,FOTServiceSchedule}', context);
  return { ...context.api, context, store };
}
const bible = { type: 'bible', ref: { b: 43, c: 3, v: 1, c2: 3, v2: 2 } };

test('Scripture follows the language by switching approved editions, never by translating', async () => {
  const { FOTContent, FOTTranslate } = app();
  let asked = 0;
  for (const [lang, edition] of [['en', 'KJV'], ['tl', 'ADB'], ['ceb', 'BUGNA']]) {
    const built = await FOTContent.build(bible, lang);
    assert.ok(built.slides.every(s => s.kind === 'scripture' && s.heading.endsWith(edition)));
    assert.match(built.slides[0].body, new RegExp(books[edition][2][0]));
    assert.equal(built.status, 'original');
    asked++;
  }
  assert.equal(asked, 3);
  assert.equal(FOTTranslate.LANGS.ceb, 'Cebuano');
});

test('checked verses limit the passage and a missing verse is refused', async () => {
  const { FOTContent } = app();
  const built = await FOTContent.build({ ...bible, verses: [3002] }, 'en');
  assert.doesNotMatch(built.slides[0].body, /so loved/);
  assert.match(built.slides[0].body, /sent not his Son/);
  await assert.rejects(FOTContent.build({ type: 'bible', ref: { b: 43, c: 3, v: 9, c2: 3, v2: 9 } }, 'en'));
});

test('lessons build in every language, keep their references and do not invent a translation', async () => {
  const { FOTContent, context } = app();
  const original = JSON.stringify(context.LESSONS);
  for (const lang of ['en', 'tl', 'ceb']) {
    const built = await FOTContent.build({ type: 'lesson', id: 'lesson:1' }, lang);
    assert.equal(built.status, lang === 'en' ? 'original' : 'unavailable');
    assert.ok(built.slides.some(s => s.kind === 'scripture'), 'the lesson reference becomes a Scripture slide');
    assert.ok(built.slides.some(s => s.body === 'God speaks.'));
  }
  assert.equal((await FOTContent.build({ type: 'lesson', id: 'lesson:1' }, 'ceb')).slides[0].heading, 'Unang Leksyon');
  const one = await FOTContent.build({ type: 'lesson', id: 'lesson:1', sections: [2] }, 'en');
  assert.ok(one.slides.some(s => s.body === 'We listen.') && !one.slides.some(s => s.body === 'God speaks.'));
  await assert.rejects(FOTContent.build({ type: 'lesson', id: 'lesson:1', sections: [] }, 'en'));
  assert.equal(JSON.stringify(context.LESSONS), original, 'source lesson unchanged');
});

test('typed text keeps the original and uses the operator translation when one is saved', async () => {
  const { FOTContent, FOTTranslate } = app();
  const request = { type: 'text', title: '', body: 'Welcome to our service.', from: 'en' };
  assert.equal((await FOTContent.build(request, 'tl')).status, 'unavailable');
  FOTTranslate.remember('en', 'tl', request.body, 'Maligayang pagdating.');
  const tagalog = await FOTContent.build(request, 'tl');
  assert.equal(tagalog.status, 'operator');
  assert.equal(tagalog.slides[0].body, 'Maligayang pagdating.');
  assert.equal((await FOTContent.build(request, 'en')).slides[0].body, request.body);
  assert.equal(request.body, 'Welcome to our service.');
  assert.equal((await FOTTranslate.translate('God Bless', 'ceb')).status, 'verified');
});

test('hymns are never translated, whatever language is selected', async () => {
  const { FOTContent, FOTTranslate } = app();
  const hymn = { language: 'en', number: 'E001', title: 'Test Hymn', parts: [['v', 'First verse'], ['c', 'Refrain words'], ['v', 'Second verse']], order: [0, 1, 2, 1] };
  FOTTranslate.remember('en', 'tl', 'First verse', 'Unang taludtod');
  const built = await FOTContent.build({ type: 'hymn', collection: 'en', number: 'E001' }, 'tl', { hymn: () => hymn });
  assert.deepEqual(Array.from(built.slides.slice(1), s => [s.heading, s.body]),
    [['Verse 1', 'First verse'], ['Chorus', 'Refrain words'], ['Verse 2', 'Second verse'], ['Chorus', 'Refrain words']]);
  assert.ok(built.slides.every(s => s.kind === 'hymn' && s.lang === 'en'));
  await assert.rejects(FOTContent.build({ type: 'hymn', collection: 'ceb', number: '1' }, 'ceb', { hymn: () => null }), /Activate the Cebuano hymnal/);
});

test('photos, media and long text become slides without shrinking the letters', async () => {
  const { FOTContent, FOTSlides } = app();
  const photo = await FOTContent.build({ type: 'photo', kind: 'photo', mediaId: 'm1', title: 'Baptism' }, 'en', { media: async () => new Blob(['x']) });
  assert.equal(photo.slides[0].kind, 'photo');
  await assert.rejects(FOTContent.build({ type: 'media', kind: 'video', mediaId: 'gone', title: 'x' }, 'en', { media: async () => null }));
  const video = await FOTContent.build({ type: 'media', url: 'https://www.youtube-nocookie.com/embed/abcdefghijk', title: 'Video' }, 'en');
  assert.equal(video.slides[0].kind, 'youtube');
  const words = Array.from({ length: 300 }, (_, i) => 'w' + i).join(' ');
  const pages = FOTSlides.paginate(words);
  assert.ok(pages.length > 1);
  assert.equal(pages.join(' ').replace(/\s+/g, ' '), words);
});

test('Live changes only through Go Live and the Live controls; the schedule never sends itself', async () => {
  const { FOTContent, FOTShow } = app();
  const first = await FOTContent.build(bible, 'en');
  assert.equal(FOTShow.view().slide, null);
  const id = FOTShow.add({ type: 'bible', language: 'tl', title: 'John 3', ref: 'John 3', data: bible });
  FOTShow.add({ type: 'text', language: 'en', title: 'Welcome', data: { type: 'text', body: 'Hello' } });
  assert.equal(FOTShow.view().slide, null, 'adding to the schedule shows nothing');
  FOTShow.go(first.slides, 0, { title: 'John 3' });
  assert.equal(FOTShow.view().slide.heading, first.slides[0].heading);
  FOTShow.move(0, 1);
  FOTShow.update(id, { type: 'bible', language: 'ceb', title: 'John 3 edited', ref: 'John 3', data: bible });
  assert.equal(FOTShow.view().slide.heading, first.slides[0].heading, 'editing leaves Live alone');
  assert.deepEqual(Array.from(FOTShow.items(), x => [x.title, x.language]), [['Welcome', 'en'], ['John 3 edited', 'ceb']]);
  FOTShow.saveAs('Sunday');
  FOTShow.remove(0); FOTShow.remove(0);
  assert.equal(FOTShow.items().length, 0);
  FOTShow.open('Sunday');
  assert.equal(FOTShow.items()[1].language, 'ceb');
  assert.deepEqual(JSON.parse(FOTShow.exportText()).items.map(x => x.title), ['Welcome', 'John 3 edited']);
});

test('standby, black screen and the announcement are independent of the slide', async () => {
  const { FOTContent, FOTShow } = app();
  const built = await FOTContent.build(bible, 'en');
  FOTShow.go(built.slides, 0);
  FOTShow.setAlert('Potluck today', 'scroll');
  FOTShow.black();
  assert.equal(FOTShow.view().screen, 'black');
  FOTShow.black();
  FOTShow.standby('god-bless');
  assert.equal(FOTShow.view().slide, null);
  assert.equal(FOTShow.view().alert.text, 'Potluck today');
  FOTShow.clearAlert();
  assert.equal(FOTShow.view().alert, null);
  assert.equal(FOTShow.view().standby.kind, 'god-bless');
});

test('private hymn words are never stored and can be removed from Live at once', async () => {
  const { FOTContent, FOTShow, store } = app();
  const hymn = FOTContent.privateHymn({ number: 7, title: 'Secret title', raw_body: '1. PRIVATE words\n\nCoro:\nPRIVATE chorus' });
  const built = await FOTContent.build({ type: 'hymn', collection: 'ceb', number: '7' }, 'ceb', { hymn: () => hymn });
  FOTShow.add({ type: 'hymn', language: 'ceb', title: 'Cebuano hymn #7', data: { type: 'hymn', collection: 'ceb', number: '7' } });
  FOTShow.go(built.slides, 1, { isPrivate: true });
  FOTShow.saveAs('With Cebuano');
  assert.doesNotMatch([...store.values()].join(), /PRIVATE|Secret/);
  FOTShow.dropPrivate();
  assert.equal(FOTShow.view().slide, null);
  assert.equal(FOTShow.view().standby.kind, 'logo');
});

test('Control Center: selecting or changing language only builds Preview', () => {
  const source = read('js/fot-control-center.js');
  const body = name => source.slice(source.indexOf(name), source.indexOf('\n  }', source.indexOf(name)));
  for (const name of ['async function show(', 'function select(item)', 'function editItem('])
    assert.doesNotMatch(body(name), /FOTShow\.(go|standby|black|setAlert)/, name);
  const language = source.slice(source.indexOf('lang.onchange'), source.indexOf('const keys'));
  assert.doesNotMatch(language, /FOTShow/);
  assert.equal(source.split('FOTShow.go(').length, 2, 'only the Go Live button sends a slide');
  assert.doesNotMatch(source, /language\.value='en'|innerHTML|ceb_hymnal_review|Add Standby/);
});

test('the projector page takes messages only from the window that opened it and holds no controls', () => {
  const live = read('fot-live.html') + read('js/fot-live.js');
  assert.match(live, /event\.source !== window\.opener/);
  assert.match(live, /event\.origin !== location\.origin/);
  assert.match(live, /requestFullscreen\(\)/);
  assert.match(live, /fullscreenchange/);
  assert.doesNotMatch(live, /innerHTML|localStorage|sessionStorage|Schedule|Go Live/);
  const control = read('js/fot-control-center.js'), show = read('js/fot-show.js');
  assert.match(show, /window\.open\('fot-live\.html'/);
  assert.match(show, /getScreenDetails/);
  for (const label of ['Reconnect Live', 'Open Live Window', 'Single Screen', 'Second Monitor', 'Auto Detect', 'Black Screen', 'Happy Birthday', 'God Bless', 'Custom Standby', 'Clear Alert'])
    assert.ok(control.includes(label), label);
});

test('the four areas share one screen and only lists scroll', () => {
  const css = read('css/fot-control.css');
  assert.match(css, /body\[data-view=control\] #view\{overflow:hidden\}/);
  assert.match(css, /grid-template-areas:"bar bar bar" "schedule preview live" "schedule library library"/);
  assert.match(css, /\.fot-schedule-list\{[^}]*overflow:auto/);
  assert.match(css, /@media\(max-width:900px\)/);
  assert.doesNotMatch(read('css/presentation.css'), /\.fot-operator/);
});

test('hymn lyric lines, labels and sung order survive every slide adapter', async () => {
  const { FOTContent } = app();
  const verse = 'Amazing grace! how sweet the sound,\nThat saved a wretch like me!\nI once was lost, but now am found,\nWas blind, but now I see.';
  const hymn = { language: 'en', number: 'E001', title: 'T', parts: [['v', verse], ['c', 'Line one;\nLine two.']], order: [0, 1, 1] };
  const built = await FOTContent.build({ type: 'hymn', collection: 'en', number: 'E001' }, 'en', { hymn: () => hymn });
  assert.deepEqual(Array.from(built.slides.slice(1), s => [s.heading, s.body]),
    [['Verse 1', verse], ['Chorus', 'Line one;\nLine two.'], ['Chorus', 'Line one;\nLine two.']]);
  // A ten-line verse is still one slide.
  const long = Array.from({ length: 10 }, (_, i) => 'Line ' + i).join('\n');
  const one = await FOTContent.build({ type: 'hymn', hymn: { ...hymn, parts: [['v', long]], order: [0] } }, 'en');
  assert.equal(one.slides.length, 2);
  assert.equal(one.slides[1].body, long);
  // The one slide renderer keeps the breaks, centres each line and serves Preview, Live and the projector.
  assert.match(read('css/fot-stage.css'), /\.fot-body\{[^}]*white-space:pre-wrap/);
  assert.match(read('css/fot-stage.css'), /\.fot-canvas\{[^}]*text-align:center/);
});

test('imported slides keep their titles, lines and backgrounds, and survive the schedule', async () => {
  const { FOTContent, FOTShow } = app();
  const data = { type: 'text', title: 'Deck', from: 'en', slides: [{ title: 'One', body: 'line a\nline b' }, { title: 'Two', body: '', background: 'olive' }] };
  const built = await FOTContent.build({ ...data, background: { id: 'sky' } }, 'en');
  assert.deepEqual(JSON.parse(JSON.stringify(built.slides.map(s => [s.heading, s.body, s.background.id]))), [['One', 'line a\nline b', 'sky'], ['Two', '', 'olive']]);
  FOTShow.add({ type: 'text', language: 'en', title: 'Deck', data });
  const saved = FOTShow.exportText();
  assert.deepEqual(JSON.parse(saved).items.at(-1).data.slides, data.slides);
});
