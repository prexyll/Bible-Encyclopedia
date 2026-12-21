import assert from 'node:assert/strict';
import {chromium,root,fileURL,launchOptions} from './browser-support.mjs';

const browser=await chromium.launch(launchOptions);
const errors=[];
try{
  const page=await browser.newPage({viewport:{width:1366,height:768}});
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(fileURL(root)+'#/hymnal');
  await page.locator('h1').filter({hasText:'Hymnal'}).waitFor();
  await page.locator('.fot-hymnal-results button').first().waitFor();
  assert.equal(await page.locator('.fot-hymnal-results button').count(),12);
  assert.match(await page.locator('body').innerText(),/English hymn titles/);
  // Test data only. No copyrighted hymns are bundled in this test.
  const fixture=[{language:'ceb',number:'1',title:'Local test hymn',
    raw_body:'First line\nSecond line\n\nNext stanza\nLast line'}];
  await page.locator('input[type=file]').setInputFiles({
    name:'local-private-hymns.json',mimeType:'application/json',
    buffer:Buffer.from(JSON.stringify(fixture),'utf8')
  });
  await page.locator('button').filter({hasText:'Present selected private hymn'}).waitFor();
  await page.locator('button').filter({hasText:'Present selected private hymn'}).click();
  await page.waitForFunction(()=>document.querySelector('#presentation-overlay')?.hidden===false);
  const paper=page.locator('#presentation-paper');
  assert.match(await paper.innerText(),/Local test hymn/);
  await page.locator('[data-present-next]').click();
  assert.match(await paper.innerText(),/First line\nSecond line/);
  await page.locator('[data-present-next]').click();
  assert.match(await paper.innerText(),/Next stanza\nLast line/);
  await page.locator('[data-present-close]').click();
  assert.ok(await page.locator('#presentation-overlay').isHidden());
  assert.deepEqual(errors,[]);
  console.log('PASS local hymn import, English starter, shared presentation and preserved stanza line breaks');
}finally{await browser.close();}
