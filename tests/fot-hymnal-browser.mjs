// The Hymnal from file:// with the network off: unlock an encrypted package, a wrong password, Lock / Clear, what
// stays and what goes, and presenting a private hymn from the Control Center. Made-up hymns only.
import assert from 'node:assert/strict';
import {chromium,root,fileURL,launchOptions} from './browser-support.mjs';

const browser=await chromium.launch(launchOptions);
const errors=[];
try{
  const page=await browser.newPage({viewport:{width:1366,height:768}});
  page.on('pageerror',e=>errors.push(e.message));
  const tab=name=>page.getByRole('tab',{name,exact:true}).click();
  const button=name=>page.getByRole('button',{name,exact:true});
  const listed=async()=>Number((await page.locator('.fot-hymn-count').innerText()).split(' ')[0]);
  const status=text=>page.locator('.fot-hymn-status',{hasText:text}).waitFor();
  await page.goto(fileURL(root)+'#/hymnal');
  await page.locator('.fot-hymn-row').first().waitFor();
  const english=await listed();
  assert.ok(english>=12,'the English hymns are listed: '+english);
  assert.match(await page.locator('.fot-hymn-lock').innerText(),/Only English is listed/);
  const records=Array.from({length:254},(_,i)=>({language:'ceb',number:String(i+1),title:i?'Test hymn '+(i+1):'Local test hymn',
    raw_body:i?'Test stanza':'First line\nSecond line\n\nNext stanza\nLast line'}));
  const envelope=await page.evaluate(async data=>FOTHymnCrypto.encrypt(data,'correct horse battery staple'),records);
  // A disconnected church computer, after the app has been opened.
  await page.context().setOffline(true);
  const unlock=async password=>{
    await page.getByLabel('Choose encrypted Cebuano hymnal',{exact:true}).setInputFiles({name:'encrypted-hymns.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(envelope),'utf8')});
    await page.getByLabel('Cebuano hymnal password',{exact:true}).fill(password);
    await button('Unlock Cebuano').click();
  };
  await tab('Bisaya (Cebuano)');
  await unlock('incorrect password value');
  await status('Unlock failed:');
  assert.equal(await page.locator('.fot-hymn-row').count(),0,'nothing private is listed after a wrong password');
  await unlock('correct horse battery staple');
  await status('254 Cebuano hymns unlocked.');
  assert.equal(await listed(),254);
  await page.getByLabel('Search hymns',{exact:true}).fill('Local test');
  await page.locator('.fot-hymn-row').click();
  assert.deepEqual(await page.locator('.fot-hymn-part p').allTextContents(),['First line\nSecond line','Next stanza\nLast line']);
  await button('Lock / Clear Imported Hymns').click();
  await status('Imported hymns locked and cleared.');
  assert.doesNotMatch(await page.locator('#view').innerText(),/Local test hymn|First line/,'locking removes private words from the screen');

  // Hiding the window keeps them unlocked (owner, 2026-12-23); they are presented from the Control Center.
  await unlock('correct horse battery staple');
  await status('254 Cebuano hymns unlocked.');
  await page.evaluate(()=>{Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'hidden'});document.dispatchEvent(new Event('visibilitychange'));});
  assert.equal(await page.evaluate(()=>FOTHymnVault.unlocked),true);
  await page.getByRole('link',{name:/open Presentation → Content Library → Hymnal/}).click();
  await tab('Hymnal');
  await button('Bisaya (Cebuano)').click();
  await page.locator('.fot-result',{hasText:'1 · Local test hymn'}).first().click();
  const body=page.locator('.fot-preview .fot-main .fot-body'),next=page.locator('[title="Next preview slide"]'),slides=[];
  await page.locator('.fot-preview .fot-heading',{hasText:'Local test hymn'}).waitFor();
  while(!await next.isDisabled()){await next.click();slides.push((await body.innerText()).trim());}
  assert.deepEqual(slides,['First line\nSecond line','Next stanza\nLast line']);
  await button('Lock / Clear Imported Hymns').click();
  assert.doesNotMatch(await page.locator('#view').innerText(),/Local test hymn|First line/,'locking clears the Preview too');

  // Nothing private is stored: a reload starts locked.
  await page.evaluate(()=>location.hash='#/hymnal');
  await tab('Bisaya (Cebuano)');
  await unlock('correct horse battery staple');
  await status('254 Cebuano hymns unlocked.');
  await page.context().setOffline(false);
  await page.reload();await page.locator('#view').waitFor();
  assert.equal(await page.evaluate(()=>typeof FOTHymnVault==='undefined'||!FOTHymnVault.holding),true);
  assert.doesNotMatch(await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage})),/Local test hymn|First line/);
  assert.deepEqual(errors,[]);
  console.log('PASS offline encrypted unlock, wrong password, Lock / Clear, presentation from the Control Center, locked after reload');
}finally{await browser.close();}
