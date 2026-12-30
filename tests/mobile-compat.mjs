import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium,root,output,fileURL,frame,launchOptions,copyOf,APPROVED,fontReady} from './browser-support.mjs';
import {chartRecord,yearOfRecord} from './chart-record.mjs';
const baseline=process.env.APPROVED_ROOT||copyOf(APPROVED),browser=await chromium.launch(launchOptions),results=[],errors=[];
await fs.mkdir(output,{recursive:true});
const snap=async page=>{await fontReady(page);return page.evaluate(()=>({
  typography:['body','h1','#view .lead','#text .vrow'].map(selector=>{const e=document.querySelector(selector);if(!e)return null;const c=getComputedStyle(e);return[c.fontFamily,c.fontSize,c.lineHeight];}),
  back:document.getElementById('back').hidden,
  text:document.querySelector('#text')?.textContent||null,
  arcs:[...document.querySelectorAll('#chart .arc,#chart .atx')].map(e=>e.outerHTML)
}));};
try{
 for(const [device,width,height]of [['phone',390,844],['landscape',844,390],['tablet',768,1024]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'}),old=await context.newPage(),page=await context.newPage(),record=chartRecord('mobile-'+device);await yearOfRecord(context);page.on('pageerror',e=>errors.push(e.stack));
  for(const [p,dir]of [[old,baseline],[page,root]]){await p.goto(fileURL(dir)+'#/time');await p.locator('#chart .arc').first().waitFor();await frame(p);}
  // v243 (owner request 2026-12-27): the header has new menus. Both get one header height and the section page button
  // is left out, so the pages are still compared like for like. tests/navigation-browser.mjs checks the header.
  assert.equal(await page.locator('#nav a').first().getAttribute('href'),'#/home');
  assert.equal(await page.locator('#nav a[href="#/home"]').isVisible(),true);
  const sameHeader=async()=>{for(const p of [old,page])await p.evaluate(()=>document.querySelector('link[href^="css/menus.css"]')?.remove()),await p.addStyleTag({content:'#top{height:150px!important;flex:none!important;overflow:hidden}.tools a[href="#/prophecy"]{display:none!important}#body{margin-bottom:58px!important}'});await frame(page);};
  await sameHeader();
  assert.equal(await page.locator('#teach-enter').isHidden(),true,'Mobile exposes teaching control');
  assert.equal(await page.locator('#teaching-toolbar,#teaching-reader,#teaching-measure').count(),0,'Mobile initialized teaching UI');
  await page.evaluate(()=>Teaching.enter());assert.equal(await page.evaluate(()=>Teaching.active),false,'Programmatic mobile teaching entry was not blocked');
  await page.keyboard.press('Alt+Enter');assert.equal(await page.evaluate(()=>Teaching.active),false);
  // v259 (owner decisions 2026-12-30): the prophecy lines have their own record; everything else is compared live.
  const same=async(state,message)=>{const {arcs,...now}=await snap(page),{arcs:before,...was}=await snap(old);assert.ok(before.length);assert.deepEqual(now,was,message);record.check(state,{arcs});};
  await same('start',device+' timeline or header differs from the approved release');
  for(const p of [old,page]){await p.locator('#zi').tap();await frame(p);}
  await same('zoomed in',device+' normal timeline zoom differs');record.done();
  for(const [p,dir]of [[old,baseline],[page,root]]){await p.goto(fileURL(dir)+'#/bible/43/3');await p.locator('#text .vrow').first().waitFor();await frame(p);}
  await sameHeader();
  assert.deepEqual(await snap(page),await snap(old),device+' Bible typography/content/layout differs');
  await page.screenshot({path:path.join(output,'mobile-'+device+'-bible.png')});
  for(const p of [old,page]){await p.locator('#text .vrow').first().tap();await p.locator('#pbody h2').waitFor();await p.locator('#pclose').tap();}
  for(const [p,dir]of [[old,baseline],[page,root]]){await p.goto(fileURL(dir)+'#/study/theo/1');await p.locator('.lvl').first().waitFor();await frame(p);}
  await sameHeader();
  assert.deepEqual(await snap(page),await snap(old),device+' lesson typography/layout differs');
  await page.screenshot({path:path.join(output,'mobile-'+device+'-lesson.png')});
  await page.reload();await page.locator('.lvl').first().waitFor();
  for(const theme of ['olive','classic','navy','burgundy','white']){await page.locator('#theme-toggle').tap();await page.locator('[data-theme-choice="'+theme+'"]').tap();assert.equal(await page.locator('html').getAttribute('data-theme'),theme);}
  for(const lang of ['tl','ceb','en']){await page.locator('[data-lang="'+lang+'"]').tap();assert.equal(await page.locator('html').getAttribute('lang'),lang==='tl'?'fil':lang);assert.equal(await page.locator('#teach-enter').isHidden(),true);}
  assert.equal(await page.locator('#teaching-toolbar').count(),0);results.push({device,width,height,approvedLayout:'identical',normalTypography:true,normalBible:true,normalLessons:true,originalTimelineZoom:true,themes:5,languages:3,teachingHidden:true,teachingEntryBlocked:true});
  console.log('PASS mobile compatibility '+device);await context.close();
 }
 assert.deepEqual(errors,[]);await fs.writeFile(path.join(output,'mobile-compatibility-results.json'),JSON.stringify({results,errors},null,2));
}finally{await browser.close();}
