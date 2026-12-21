import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium,root,output,fileURL,frame,launchOptions} from './browser-support.mjs';
const browser=await chromium.launch(launchOptions),errors=[];
await fs.mkdir(output,{recursive:true});
try{
 for(const [device,opts] of [['desktop',{viewport:{width:1366,height:768},reducedMotion:'reduce'}],['phone',{viewport:{width:390,height:844},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/121.0 Mobile Safari/537.36',reducedMotion:'reduce'}]]){
  const page=await browser.newPage(opts);
  page.on('pageerror',e=>errors.push(device+': '+e.message));
  const open=async(route,selector)=>{await page.goto(fileURL(root)+route);await page.locator(selector).first().waitFor();await frame(page);};
  const capture=async(name)=>page.screenshot({path:path.join(output,'lesson-renderer-'+device+'-'+name+'.png')});
  await open('#/study/lesson/1','#view .lpt .quote [data-verse] .vs');
  assert.match(await page.locator('#view h1').innerText(),/Why We Can Trust the Bible/);
  assert.ok((await page.locator('#view .lpt').count())>=5);
  const first=page.locator('#view .lpt .quote a[data-ref]').first();
  assert.equal(await first.getAttribute('href'),'#/bible/55/3/16');
  await capture('bible-lesson');
  await first.click();
  await page.locator('#pbody [data-verse] .vs').first().waitFor();
  assert.match(await page.locator('#pbody h2').first().innerText(),/2 Timothy 3:16/);
  await page.locator('#pclose').click();
  await page.locator('#view .row.between a[href="#/study/lesson/2"]').click();
  await page.waitForFunction(()=>document.querySelector('#view h1')?.textContent.includes('Fulfilled Prophecy'));
  await open('#/study/theo/1','#view .lvl .quote [data-verse] .vs');
  assert.match(await page.locator('#view h1').innerText(),/Introduction to Theology/);
  assert.equal(await page.locator('#view .lvl').count(),3);
  await capture('theology');
  await open('#/gospel','[data-gospel-event]');
  await page.locator('[data-gospel-event="0"]').click();
  await page.locator('#pbody .gospel-passage [data-verse] .vs').first().waitFor();
  assert.ok(await page.locator('#pbody .gospel-passage').count()>0);
  assert.ok(await page.locator('#pbody .gospel-passage [data-max="1000"]').count()>0);
  await capture('gospel');
  await page.locator('#pclose').click();
  await open('#/about','#view #about-prexyll .quote [data-verse] .vs');
  assert.ok(await page.locator('#view #about-prexyll [data-ed="KJV"]').count()>0);
  assert.equal(await page.locator('#teach-enter').isVisible(),device==='desktop');
  await page.close();
  console.log('PASS shared lesson routes, Scripture, panel, navigation and compatibility: '+device);
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
