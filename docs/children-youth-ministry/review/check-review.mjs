import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const modulePath = process.env.PLAYWRIGHT_MODULE;
const { chromium } = await import(modulePath ? pathToFileURL(resolve(modulePath)).href : 'playwright');

const src = new URL('./index.html', import.meta.url).href;
const print = src.replace('index.html','print.html');
const browser = await chromium.launch({executablePath:process.env.CHROME_PATH, headless:true});
const out = resolve(process.argv[2] || 'work/ministry-review-evidence');
await mkdir(out,{recursive:true});
const page = await browser.newPage({viewport:{width:1440,height:1000}, offline:true});
const errors = [];
page.on('pageerror', error => errors.push(error.message));
page.on('requestfailed', request => errors.push(request.url()+' '+request.failure()?.errorText));
const requests = [];
page.on('request', request => requests.push(request.url()));
await page.goto(src);
await page.getByRole('heading',{name:'Open the Bible together'}).waitFor();
await page.screenshot({path:out+'/desktop.png',fullPage:true});
await page.getByRole('link',{name:'Choose an age group'}).click();
await page.getByRole('heading',{name:'Choose an age group'}).waitFor();
await page.getByRole('link',{name:'Browse curriculum'}).nth(1).click();
await page.locator('.week').last().waitFor();
assert.equal(await page.locator('.week').count(),52);
await page.locator('#find').fill('David trusted');
assert.equal(await page.locator('.week').count(),1);
await page.getByRole('link',{name:'Open pilot'}).click();
await page.getByRole('heading',{name:'David Trusted the LORD'}).waitFor();
await page.locator('#edition').selectOption('ADB');
await page.getByText('Read the Bible passage in Ang Dating Biblia').click();
assert.match(await page.locator('blockquote').textContent(), /ako/i);
await page.locator('#edition').selectOption('BUGNA');
assert.match(await page.locator('blockquote').textContent(), /salig/i);
await page.locator('#edition').selectOption('KJV');

for (const key of ['le','ba','rt']) {
  await page.goto(src+'#quiz/'+key);
  for (const pick of {le:[0,1,0],ba:[1,0,2],rt:[0,1,2]}[key]) {
    await page.locator('[data-answer]').nth(pick === 0 ? 1 : 0).click();
    assert.match(await page.getByRole('status').textContent(),/^Look again/);
    await page.locator('[data-answer]').nth(pick).click();
    assert.match(await page.getByRole('status').textContent(),/^That fits/);
    await page.getByRole('button',{name:'Continue'}).click();
  }
  await page.getByRole('heading',{name:'You reached the end'}).waitFor();
  await page.getByRole('button',{name:'Try again'}).click();
  assert.equal(await page.locator('#activity .label').textContent(),'1 of 3');
}
for (const key of ['le','rt']) {
  await page.goto(src+'#game/'+key);
  for (const pick of {le:[1,0,2],rt:[1,0,1]}[key]) {
    await page.locator('[data-answer]').nth(pick).click();
    await page.getByRole('button',{name:'Continue'}).click();
  }
  await page.getByRole('heading',{name:'You reached the end'}).waitFor();
}
await page.goto(src+'#game/ba');
await page.locator('[data-event="2"]').click();
assert.match(await page.locator('#feedback').textContent(),/Look earlier/);
for (let i=0;i<4;i++) await page.locator('[data-event="'+i+'"]').click();
assert.equal(await page.locator('#ordered li').count(),4);
await page.getByRole('button',{name:'Start over'}).click();
assert.equal(await page.locator('#ordered li').count(),0);
for (const key of ['le','ba','rt']) {
  await page.goto(src+'#guide/'+key);
  await page.getByRole('link',{name:'Classroom slides'}).click();
  await page.getByRole('button',{name:'Next',exact:true}).click();
  assert.match(await page.locator('#notes h3').textContent(),/2 of 5/);
  await page.getByRole('button',{name:'Audience view'}).click();
  assert.equal(await page.locator('#notes').isVisible(),false);
  await page.getByRole('button',{name:'Blank screen'}).click();
  assert.equal(await page.getByLabel('Blank screen').count(),1);
  await page.getByRole('button',{name:'Restore slide'}).click();
  await page.getByRole('button',{name:'Leave audience view'}).click();
  assert.equal(await page.locator('#notes').isVisible(),true);
}
await page.goto(src+'#offline');
await page.locator('#pack').selectOption('rt');
assert.match(await page.getByRole('status').textContent(),/Rooted in Truth/);
await page.getByRole('button',{name:'Preview download'}).click();
assert.match(await page.getByRole('status').textContent(),/preview only/);
const sizes = [
  ['desktop',1440,1000],['tablet',820,1100],['portrait',390,844],['landscape',844,390]
];
const routes = ['home','tracks','curriculum/ba','lesson/le','lesson/ba','lesson/rt','quiz/le','games','print','teachers','slides/rt','offline'];
let stateChecks = 0;
for (const [name,width,height] of sizes) {
  await page.setViewportSize({width,height});
  for (const theme of ['classic','olive','navy','burgundy','white']) {
    for (const hash of routes) {
      await page.goto(src+'#'+hash);
      await page.locator('main[data-route='+JSON.stringify(hash.includes('/')?hash:hash+'/le')+']').waitFor();
      await page.locator('#theme').selectOption(theme);
      await page.waitForFunction(() => Array.from(document.images).every(img => img.complete && img.naturalWidth));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), [name,theme,hash].join(' / '));
      stateChecks++;
    }
  }
}
for (const [name,width,height,theme,hash] of [
  ['tablet',820,1100,'olive','curriculum/ba'],
  ['phone-portrait',390,844,'navy','lesson/le'],
  ['phone-landscape',844,390,'burgundy','quiz/ba'],
  ['classroom',1280,840,'white','slides/rt']
]) {
  await page.setViewportSize({width,height});
  await page.goto(src+'#'+hash);
      await page.locator('main[data-route='+JSON.stringify(hash.includes('/')?hash:hash+'/le')+']').waitFor();
  await page.locator('#theme').selectOption(theme);
  await page.screenshot({path:out+'/'+name+'.png',fullPage:name==='classroom'});
}
await page.setViewportSize({width:1100,height:900});
for (const [which,ed,ink] of [
  ['all','KJV','color'],['cards','ADB','saving'],['booklet','BUGNA','mono'],['key','KJV','mono'],['all','ADB','color'],['all','BUGNA','mono']
]) {
  await page.goto(print+'#'+which+'/'+ed);
  await page.reload();
  await page.locator('#ink').selectOption(ink);
  await page.waitForFunction(() => [...document.images].every(img => img.complete && img.naturalWidth));
  await page.pdf({path:out+'/'+which+'-'+ed+'.pdf', preferCSSPageSize:true, printBackground:true});
}
assert.deepEqual(errors,[]);
assert.ok(requests.every(url => url.startsWith('file:')));
console.log('PASS: offline local navigation, ' + stateChecks + ' viewport/theme/route checks, all quizzes and games, slides, language, six print PDFs.');
await browser.close();
