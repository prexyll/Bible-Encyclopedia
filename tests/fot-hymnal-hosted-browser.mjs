// The hosted encrypted package: asked for only when Unlock is pressed; only the right password opens it.
import assert from 'node:assert/strict';
import {chromium,root,launchOptions,serve} from './browser-support.mjs';
const host=await serve(root),browser=await chromium.launch(launchOptions);
try{
 const page=await browser.newPage({viewport:{width:1366,height:768}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 // The made-up package stands in for the real one, which this test never reads.
 let requested=0,encrypted='';
 await page.route('**/data/private/fot-cebuano-encrypted.json',async route=>{
   requested++;
   await route.fulfill({status:200,contentType:'application/json',body:encrypted});
 });
 await page.goto(host.url+'index.html#/hymnal');
 await page.locator('.fot-hymn-row').first().waitFor();
 const listed=async()=>Number((await page.locator('.fot-hymn-count').innerText()).split(' ')[0]);
 const english=await listed();
 const records=Array.from({length:254},(_,i)=>({language:'ceb',number:String(i+1),title:'Protected test hymn '+(i+1),raw_body:'Test verse '+(i+1)}));
 encrypted=JSON.stringify(await page.evaluate(async data=>FOTHymnCrypto.encrypt(data,'correct horse battery staple'),records));
 const tab=name=>page.getByRole('tab',{name,exact:true}).click();
 const button=name=>page.getByRole('button',{name,exact:true});
 const status=text=>page.locator('.fot-hymn-status',{hasText:text}).waitFor();
 const password=page.getByLabel('Cebuano hymnal password',{exact:true});
 await tab('Cebuano / Bisaya');
 assert.equal(requested,0,'encrypted package must not load before unlock');
 await password.fill('correct horse battery staple');
 await button('Unlock Cebuano').click();
 await status('254 Cebuano hymns unlocked.');
 assert.equal(requested,1,'hosted encrypted package should load on demand');
 await tab('All Hymns');
 assert.equal(await listed(),english+254);
 await button('Lock / Clear Imported Hymns').click();
 assert.equal(await listed(),english);
 await tab('Cebuano / Bisaya');
 await password.fill('incorrect password value');
 await button('Unlock Cebuano').click();
 await status('Unlock failed:');
 await tab('All Hymns');
 assert.equal(await listed(),english);
 assert.deepEqual(errors,[]);
 console.log('PASS hosted ciphertext only loads on demand, correct password unlocks, wrong password stays locked');
}finally{await browser.close();await host.close();}
