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
  assert.match(await page.locator('body').innerText(),/Cebuano lyrics locked/);
  // Test data only. No copyrighted hymns are bundled in this test.
  const fixture=[{language:'ceb',number:'1',title:'Local test hymn',
    raw_body:'First line\nSecond line\n\nNext stanza\nLast line'}];
  const envelope=await page.evaluate(async fixture=>FOTHymnCrypto.encrypt(Array.from({length:254},(_,i)=>({language:'ceb',number:String(i+1),title:i===0?'Local test hymn':'Test hymn '+(i+1),raw_body:i===0?fixture[0].raw_body:'Test stanza'})),'correct horse battery staple'),fixture);
  await page.locator('input[type=file]').setInputFiles({
    name:'encrypted-hymns.json',mimeType:'application/json',
    buffer:Buffer.from(JSON.stringify(envelope),'utf8')
  });
  await page.locator('input[type=password]').fill('correct horse battery staple');
  await page.getByRole('button',{name:'Unlock Cebuano'}).click();
  await page.getByText('254 Cebuano hymns unlocked for this session.').waitFor();
  await page.locator('button').filter({hasText:'Present selected private hymn'}).waitFor();
  await page.locator('button').filter({hasText:'Present selected private hymn'}).click();
  await page.waitForFunction(()=>document.querySelector('#presentation-overlay')?.hidden===false);
  const paper=page.locator('#presentation-paper');
  assert.match(await paper.innerText(),/Local test hymn/);
  await page.locator('[data-present-next]').click();
  assert.match(await paper.innerText(),/First line\nSecond line/);
  await page.locator('[data-present-next]').click();
  assert.match(await paper.innerText(),/Next stanza\nLast line/);
  // Simulate a lock request while fullscreen presentation intercepts pointer input.
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent==='Lock Cebuano').click());
  assert.ok(await page.locator('#presentation-overlay').isHidden());
  assert.equal(await page.locator('.fot-hymnal-results button').count(),12);
  assert.ok(await page.locator('button').filter({hasText:'Present selected private hymn'}).isHidden());
  await page.locator('input[type=password]').fill('incorrect password value');
  await page.getByRole('button',{name:'Unlock Cebuano'}).click();
  await page.getByText(/Unlock failed:/).waitFor();
  assert.equal(await page.locator('.fot-hymnal-results button').count(),12);
  await page.locator('input[type=password]').fill('correct horse battery staple');
  await page.getByRole('button',{name:'Unlock Cebuano',exact:true}).click();
  await page.getByText('254 Cebuano hymns unlocked for this session.').waitFor();
  await page.evaluate(()=>Object.defineProperty(document,'visibilityState',{configurable:true,get:()=> 'hidden'}));
  await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  await page.getByText('Cebuano hymns locked when this tab was hidden.').waitFor();
  assert.equal(await page.locator('.fot-hymnal-results button').count(),12);
  assert.deepEqual(errors,[]);
  console.log('PASS local hymn import, English starter, shared presentation and preserved stanza line breaks');
}finally{await browser.close();}
