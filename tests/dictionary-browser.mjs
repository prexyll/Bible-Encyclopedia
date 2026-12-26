import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium, fileURL, serve, root} from './browser-support.mjs';
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'});
const output=process.env.VERIFY_OUTPUT||path.join(root,'work/dictionary-browser');
await fs.mkdir(output,{recursive:true});
const errors=[],report=[];
async function ready(page){await page.locator('#dictionary-entries .srow').first().waitFor();}
async function change(page, action){const old=await page.locator('#dictionary-total').elementHandle();await action();await page.waitForFunction(old=>!old.isConnected,old);await page.locator('#dictionary-total').waitFor();}
async function search(page,q){const old=await page.locator('#dictionary-total').elementHandle();await page.locator('#wq').fill(q);await page.locator('#wf button').click();await page.waitForFunction(old=>!old.isConnected,old);await page.locator('#dictionary-total').waitFor();}
const server=await serve(root);
try {
 for(const [device,width,height]of [['desktop',1440,1000],['portrait',390,844],['landscape',844,390]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:device!=='desktop',hasTouch:device!=='desktop',offline:true});
  const page=await context.newPage();page.on('pageerror',e=>errors.push(device+': '+e.message));
  const requests=[];page.on('request',r=>requests.push(r.url()));
  await page.goto(fileURL(root)+'#/time');await page.locator('#chart').waitFor();
  assert.ok(!requests.some(r=>r.includes('generated/dictionary-index')),'startup must not request index');
  await page.evaluate(()=>location.hash='#/words');await ready(page);
  assert.equal(await page.locator('#dictionary-entries .srow').count(),50);
  assert.match(await page.locator('#dictionary-total').textContent(),/14,197/);
  await change(page,()=>page.locator('#dictionary-next').click());await ready(page);
  assert.equal(await page.locator('#dictionary-page').inputValue(),'2');
  await change(page,()=>page.locator('#dictionary-prev').click());
  assert.equal(await page.locator('#dictionary-page').inputValue(),'1');
  await change(page,()=>page.locator('#dictionary-page').selectOption('284'));
  assert.equal(await page.locator('#dictionary-entries .srow').count(),47);
  await change(page,()=>page.locator('#dictionary-language').selectOption('aramaic'));await ready(page);
  assert.equal(await page.locator('#dictionary-page').inputValue(),'1');
  assert.match(await page.locator('#dictionary-total').textContent(),/673/);
  assert.equal(await page.locator('#dictionary-entries .dictionary-aramaic').count(),50);
  for(const theme of ['classic','olive','navy','burgundy','white']){
   await page.evaluate(theme=>applyTheme(theme),theme);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no horizontal document overflow');
   await page.screenshot({path:path.join(output,`${device}-${theme}.png`)});
  }
  await change(page,()=>page.locator('#dictionary-language').selectOption('all'));await ready(page);
  await search(page,'G00026');assert.equal(await page.locator('#dictionary-entries .srow').count(),1);
  await search(page,'λόγος');assert.ok(await page.locator('a.srow[href="#/words/G3056"]').count());
  await search(page,'אלהים');assert.ok(await page.locator('a.srow[href="#/words/H430"]').count());
  await change(page,()=>page.locator('#dictionary-language').selectOption('aramaic'));
  await search(page,"father");assert.ok(await page.locator('a.srow[href="#/words/H2"]').count());
  await page.locator('a.srow[href="#/words/H2"]').click();await page.locator('.sdef').waitFor();
  assert.equal(await page.locator('.sdef .dictionary-language').textContent(),'Aramaic');
  // The word page shows the current verse, then every verse with this word; the current verse's name opens it.
  await page.locator('.wv-list li').first().waitFor();
  await page.locator('.wv-current h3 a').first().click();await page.waitForTimeout(300);
  assert.ok(await page.locator('#panel:not([hidden])').count() || page.url().includes('/bible/'),'Scripture link opens shared reader/panel');
  await page.goto(fileURL(root)+'#/words/find/grace');await ready(page);
  await page.locator('#dictionary-webster-results .web').first().waitFor();
  await search(page,'zzzzzzzzzz');assert.equal(await page.locator('#dictionary-entries .srow').count(),0);
  assert.ok(await page.locator('#dictionary-next').isDisabled());
  report.push({device,fileOffline:true,themes:5,pagination:true,search:true,scripture:true,webster:true});
  await context.close();
 }
 const context=await browser.newContext(),page=await context.newPage();
 page.on('pageerror',e=>errors.push('http: '+e.message));
 await page.goto(server.url+'#/words');await ready(page);
 assert.equal(await page.locator('#dictionary-entries .srow').count(),50);
 await page.evaluate(async()=>{await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;});
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 // Request the demand-loaded index and an entry after the worker controls the page.
 await page.reload();await ready(page);
 await page.goto(server.url+'#/words/H2');await page.locator('.sdef').waitFor();
 await page.waitForFunction(async()=>{const c=await caches.open('be-v135');return !!await c.match('data/strongs/H0.js')&&!!await c.match('js/generated/dictionary-index.js?v=135');});
 await context.setOffline(true);
 await page.goto(server.url+'#/words');await ready(page);
 await page.goto(server.url+'#/words/H2');await page.locator('.sdef').waitFor();
 assert.equal(await page.locator('.sdef .dictionary-language').textContent(),'Aramaic');
 await context.close();
 assert.deepEqual(errors,[]);
 await fs.writeFile(path.join(output,'results.json'),JSON.stringify({report,relativeHttp:true,warmedOfflineCache:true,errors},null,2));
 console.log(JSON.stringify({report,relativeHttp:true,warmedOfflineCache:true,errors},null,2));
} finally {await browser.close();await server.close();}
