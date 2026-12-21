import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium,root,output,fileURL,launchOptions} from './browser-support.mjs';
const browser=await chromium.launch(launchOptions),errors=[];
await fs.mkdir(output,{recursive:true});
try{
 const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
 page.on('pageerror',e=>errors.push(e.message));
 const paper=page.locator('#presentation-paper'),count=page.locator('#presentation-count');
 const next=page.locator('[data-present-next]'),prev=page.locator('[data-present-prev]'),ref=page.locator('[data-present-ref]');
 const play=page.locator('[data-present-play]'),edition=page.locator('[data-present-edition]');
 const waitReady=()=>page.waitForFunction(()=>/^\d+ \/ \d+$/.test(document.querySelector('#presentation-count')?.textContent||''));
 const open=async(route,selector)=>{await page.goto(fileURL(root)+route);await page.locator(selector).first().waitFor();};
 const firstVerse=async()=>{
  for(let i=0;i<80;i++){
   if(await ref.isVisible())return;
   assert.ok(await next.isEnabled(),'presentation reached end before Scripture');
   await next.click();
  }
  assert.fail('no Scripture slide found');
 };
 const exercise=async(name)=>{
  await waitReady();
  const opening=await paper.innerText();
  assert.ok(opening.trim());assert.ok(await prev.isDisabled());
  await next.click();await prev.click();assert.equal(await paper.innerText(),opening);
  await firstVerse();
  const target=await paper.locator('sup').first().innerText();
  await edition.selectOption('ADB');await waitReady();
  assert.match(await paper.locator('.presentation-topic').innerText(),/ADB/);
  assert.ok((await paper.locator('sup').allTextContents()).includes(target));
  await edition.selectOption('BUGNA');await waitReady();
  assert.match(await paper.locator('.presentation-topic').innerText(),/BUGNA/);
  assert.ok((await paper.locator('sup').allTextContents()).includes(target));
  await edition.selectOption('KJV');await waitReady();
  assert.match(await paper.locator('.presentation-topic').innerText(),/KJV/);
  assert.ok((await paper.locator('sup').allTextContents()).includes(target));
  const saved=await paper.innerHTML(),savedCount=await count.innerText();
  await play.click();assert.equal(await play.innerText(),'Pause');
  await ref.click();
  await page.waitForFunction(()=>location.hash.startsWith('#/bible/'));
  await page.locator('#present-return').click();
  await page.locator('#presentation-overlay').waitFor();
  assert.equal(await paper.innerHTML(),saved);assert.equal(await count.innerText(),savedCount);
  assert.equal(await play.innerText(),'Play');
  await page.screenshot({path:path.join(output,'presentation-'+name+'.png')});
  await page.locator('[data-present-close]').click();
  assert.ok(await page.locator('#presentation-overlay').isHidden());
 };
 await open('#/study/lesson/1','#view .lpt');
 await page.locator('#present-launch').click();await exercise('lesson');
 await open('#/study/theo/1','#view .lvl');
 await page.locator('#present-launch').click();await exercise('theology');
 await open('#/gospel','[data-gospel-event]');
 await page.locator('[data-gospel-event="0"]').click();
 await page.locator('#gospel-present-event').click();await exercise('gospel');
 // Force an in-flight older translation, then allow a newer translation to finish first.
 await open('#/study/lesson/1','#view .lpt');
 await page.locator('#present-launch').click();await waitReady();await firstVerse();
 await page.evaluate(()=>{
  const read=verses;
  let release;
  const gate=new Promise(resolve=>{release=resolve;});
  window.releasePresentationTest=release;
  verses=async(r,ed,max)=>{if(ed==='ADB'&&max===10000)await gate;return read(r,ed,max);};
 });
 await edition.selectOption('ADB');
 assert.ok(await next.isDisabled());assert.ok(await play.isDisabled());
 await edition.selectOption('BUGNA');await waitReady();
 const newest=await paper.innerHTML();assert.match(newest,/BUGNA/);
 await page.evaluate(()=>window.releasePresentationTest());
 // Let old local book reads resolve and verify they do not replace the active slide.
 await page.waitForTimeout(800);
 assert.equal(await paper.innerHTML(),newest);
 await page.locator('[data-present-close]').click();
 await page.close();
 const phone=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/121.0 Mobile Safari/537.36'});
 phone.on('pageerror',e=>errors.push(e.message));
 await phone.goto(fileURL(root)+'#/study/lesson/1');
 await phone.locator('#view .lpt').first().waitFor();
 assert.equal(await phone.locator('#presentation-overlay').count(),0);
 assert.equal(await phone.locator('#present-launch').count(),0);
 await phone.close();
 assert.deepEqual(errors,[]);
 console.log('PASS centralized lesson, theology and Gospel presentation; translation, return, async ordering and phone compatibility');
}finally{await browser.close();}
