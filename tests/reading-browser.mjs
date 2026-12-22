import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium,root,output,fileURL,frame,serve,launchOptions} from './browser-support.mjs';
const browser=await chromium.launch(launchOptions),server=await serve(root),results=[],errors=[];
await fs.mkdir(output,{recursive:true});
async function menu(page,id){if(await page.locator('#teach-content').isHidden())await page.locator('#teach-toggle').click();if(!await page.locator('#'+id).evaluate(e=>e.open))await page.locator('#'+id+' summary').click();}
async function closeMenus(page){await page.evaluate(()=>document.querySelectorAll('#teaching-toolbar details').forEach(d=>d.open=false));await frame(page);}
async function settled(page){await frame(page);await frame(page);await page.waitForTimeout(40);}
async function mode(page,value){await menu(page,'teach-display');await page.locator('[data-reading-mode]').selectOption(value);await closeMenus(page);await settled(page);}
async function font(page,value){await menu(page,'teach-display');await page.locator('[data-teach-font]').fill(String(value));await page.locator('[data-teach-font]').dispatchEvent('change');await closeMenus(page);await settled(page);}
async function next(page){await page.locator('[data-teach="next-screen"]').click();await settled(page);}
const expected=page=>page.evaluate(()=>[...document.querySelectorAll('#text .vrow:not(.chead)')].map(e=>{const n=e.cloneNode(true);n.querySelectorAll('.xn,.pn').forEach(n=>n.remove());return n.textContent;}).join(''));
try{
 for(const [device,width,height]of [['desktop',1440,1000],['laptop',1366,768],['projector',1920,1080]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:false,hasTouch:false,reducedMotion:'reduce'}),page=await context.newPage();page.on('pageerror',e=>errors.push(device+': '+e.stack));
  await page.goto(server.url+'#/bible/43/3');await page.locator('#text .vrow').first().waitFor();
  const normal=await page.locator('#text .vrow').first().evaluate(e=>getComputedStyle(e).fontSize);
  await page.locator('#teach-enter').click();await settled(page);assert.equal(await page.evaluate(()=>TeachingReader.fontPt),32);
  assert.ok(Math.abs(await page.locator('#text .vrow').first().evaluate(e=>parseFloat(getComputedStyle(e).fontSize))-42.6667)<.1);
  const text=await expected(page),samples=[];
  await mode(page,'fit');
  for(const pt of [24,32,48,64]){
    await font(page,pt);assert.equal(await page.evaluate(()=>TeachingReader.fontPt),pt);
    assert.equal(await page.evaluate(()=>TeachingReader.coverage()),text,'Missing or duplicated Scripture at '+device+'/'+pt);
    const count=await page.evaluate(()=>TeachingReader.pageInfo.total);assert.ok(count>1);
    const fit=await page.evaluate(()=>{
      TeachingReader.move(-1000000);const found=[];let i=0;while(true){
        const canvas=document.getElementById('reading-canvas'),paper=document.getElementById('reading-paper'),rect=canvas.getBoundingClientRect();
        found.push({index:TeachingReader.pageInfo.index,height:rect.height,available:paper.clientHeight-parseFloat(getComputedStyle(paper).paddingTop)-parseFloat(getComputedStyle(paper).paddingBottom),font:parseFloat(getComputedStyle(canvas.firstElementChild).fontSize),text:canvas.textContent});
        if(++i>=TeachingReader.pageInfo.total)break;TeachingReader.move(1);
      }return found;
    });
    assert.equal(fit.map(p=>p.text).join(''),text,'Visible reading pages changed Scripture text');
    for(const p of fit){assert.ok(p.font>=pt*96/72-.1,'Text was shrunk');assert.ok(p.height<=p.available+1,device+' clipped page '+p.index+' at '+pt+'pt');}
    samples.push({pt,screens:count,maxHeight:Math.max(...fit.map(x=>x.height))});
  }
  await font(page,32);await mode(page,'verse');assert.equal(await page.evaluate(()=>TeachingReader.coverage()),text);
  const sameVerse=await page.evaluate(()=>{TeachingReader.move(-1000000);for(let i=0;i<TeachingReader.pageInfo.total;i++){if(new Set(TeachingReader.pageInfo.parts.map(p=>p.anchor.block)).size>1)return false;TeachingReader.move(1);}return true;});assert.equal(sameVerse,true,'Single-verse mode mixed verses');
  await page.keyboard.press('PageUp');assert.ok(await page.evaluate(()=>TeachingReader.pageInfo.index<TeachingReader.pageInfo.total-1));
  const first=await page.evaluate(()=>TeachingReader.pageInfo.index);await page.keyboard.press('ArrowLeft');assert.equal(await page.evaluate(()=>TeachingReader.pageInfo.index),first-1);await page.keyboard.press('ArrowRight');assert.equal(await page.evaluate(()=>TeachingReader.pageInfo.index),first);
  await mode(page,'fit');await page.evaluate(()=>TeachingReader.move(-1000000));await next(page);await next(page);
  const anchor=await page.evaluate(()=>TeachingReader.snapshot().anchor);await font(page,48);assert.deepEqual(await page.evaluate(()=>TeachingReader.snapshot().anchor),anchor,'Font change lost text position');
  await font(page,32);const original=await page.evaluate(()=>TeachingReader.snapshot());
  for(const theme of ['olive','classic','navy','burgundy','white']){
    await menu(page,'teach-display');await page.locator('[data-teach-theme]').selectOption(theme);await closeMenus(page);await settled(page);
    assert.deepEqual(await page.evaluate(()=>TeachingReader.snapshot().anchor),original.anchor,'Theme change lost reading position');
    await page.screenshot({path:path.join(output,'reading-'+device+'-'+theme+'.png')});
  }
  for(const lang of ['tl','ceb','en']){
    await menu(page,'teach-display');await page.locator('[data-teach-lang]').selectOption(lang);await page.locator('#text .vrow').first().waitFor({state:'attached'});await closeMenus(page);await settled(page);
    assert.equal(await page.evaluate(()=>Teaching.active),true);assert.equal(await page.evaluate(()=>TeachingReader.fontPt),32);
    assert.deepEqual(await page.evaluate(()=>TeachingReader.snapshot().anchor),original.anchor,'Language change lost reading position');
    assert.equal(await page.evaluate(()=>TeachingReader.coverage()),await expected(page),'Translation Scripture missing');
  }
  // Font remains independent from graphical zoom.
  const pixels=await page.locator('#reading-canvas .reading-verse').first().evaluate(e=>getComputedStyle(e).fontSize);
  await page.locator('[data-teach="in"]').click();assert.equal(await page.evaluate(()=>TeachingReader.fontPt),32);assert.equal(await page.locator('#reading-canvas .reading-verse').first().evaluate(e=>getComputedStyle(e).fontSize),pixels);
  await page.locator('[data-teach="reset"]').click();
  // Paged verse controls retain their original cross-reference action.
  await page.locator('#reading-canvas button.vrow').first().click();await page.locator('#pbody h2').waitFor();const panelBox=await page.locator('#panel').boundingBox(),readerBox=await page.locator('#teaching-reader').boundingBox();assert.deepEqual(panelBox,readerBox,'Owner commit 5c157da: the reference panel fills the teaching screen');assert.ok(await page.locator('#pclose').isVisible(),'Close must stay visible');await page.locator('#pclose').click();await settled(page);
  await page.evaluate(()=>{const el=[...document.querySelectorAll('#reading-canvas .reading-verse')].at(-1),range=document.createRange();range.selectNodeContents(el.querySelector('span')||el);const s=getSelection();s.removeAllRanges();s.addRange(range);window.pagedSelection=range.toString();});await page.waitForTimeout(30);
  const pagedText=await page.evaluate(()=>window.pagedSelection);await mode(page,'selected');assert.equal(await page.evaluate(()=>TeachingReader.coverage()),pagedText,'Selected text from a reading screen changed');
  await mode(page,'continuous');assert.equal(await page.locator('#teaching-reader').isHidden(),true);
  await page.evaluate(()=>{
    const node=document.querySelector('#text .vrow:nth-child(2) span'),range=document.createRange();range.selectNodeContents(node);const s=getSelection();s.removeAllRanges();s.addRange(range);window.selectedReadingText=range.toString();
  });await page.waitForTimeout(40);
  const selected=await page.evaluate(()=>window.selectedReadingText);await mode(page,'selected');assert.equal(await page.evaluate(()=>TeachingReader.coverage()),selected);
  await mode(page,'continuous');
  // Re-enter on an original lesson, then return to the exact paginated teaching point.
  await page.keyboard.press('Escape');await settled(page);assert.equal(await page.locator('#text .vrow').first().evaluate(e=>getComputedStyle(e).fontSize),normal,'Normal typography changed');
  await page.goto(server.url+'#/study/theo/1');await page.locator('.lvl').first().waitFor();await page.locator('#teach-enter').click();await settled(page);
  await mode(page,'section');await font(page,44);await next(page);await next(page);
  const lesson=await page.evaluate(()=>({state:TeachingReader.snapshot(),scale:Teaching.scale}));
  await menu(page,'teach-navigation');await page.locator('[data-teach-route="bible"]').click();await page.locator('#text .vrow').first().waitFor({state:'attached'});await settled(page);assert.equal(await page.evaluate(()=>TeachingReader.fontPt),44,'Navigation lost selected teaching size');
  await page.locator('[data-teach="return"]').click();await settled(page);
  assert.equal(await page.evaluate(()=>location.hash),'#/study/theo/1');assert.deepEqual(await page.evaluate(()=>TeachingReader.snapshot().anchor),lesson.state.anchor,'Return lost reading point');assert.equal(await page.evaluate(()=>TeachingReader.mode),'section');assert.equal(await page.evaluate(()=>TeachingReader.pageInfo.index),lesson.state.index,'Return lost reading screen');assert.equal(await page.evaluate(()=>TeachingReader.fontPt),44);assert.equal(await page.evaluate(()=>Teaching.scale),lesson.scale);
  await page.screenshot({path:path.join(output,'reading-'+device+'-lesson-section.png')});
  // Resize recalculates pages while retaining the selected reading anchor.
  // Emulate a display resolution change without asking Chromium to resize a native full-screen window.
  const saved=await page.evaluate(()=>TeachingReader.snapshot().anchor),display=await context.newCDPSession(page);await display.send('Emulation.setDeviceMetricsOverride',{width:width-50,height:height-50,deviceScaleFactor:1,mobile:false});await settled(page);assert.equal(await page.evaluate(()=>innerWidth),width-50);assert.deepEqual(await page.evaluate(()=>TeachingReader.snapshot().anchor),saved,'Resize lost reading position');
  await page.keyboard.press('Escape');await settled(page);assert.equal(await page.evaluate(()=>Teaching.active),false);
  results.push({device,fonts:samples,continuous:true,singleVerse:true,fit:true,selectedText:true,lessonSection:true,completeScripture:true,languagePosition:true,themePosition:true,normalTypography:true});
  console.log('PASS screen reading '+device);await context.close();
 }
 assert.deepEqual(errors,[]);await fs.writeFile(path.join(output,'reading-results.json'),JSON.stringify({results,errors},null,2));
 console.log('PASS reading fonts 24–64pt, all five modes, complete Scripture/continuations, keyboard screens, independent zoom, all themes/languages, resize and exact lesson return');
}finally{await browser.close();await server.close();}
