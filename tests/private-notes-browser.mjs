// Imports an invented notes file (never the owner's text) offline from file:// on desktop and both phone orientations.
// PRIVATE_NOTES=/path/file.json also checks the owner's local file; its content is never printed or stored.
import {chromium,launchOptions} from './browser-support.mjs';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const base=pathToFileURL((process.env.APP_ROOT||process.cwd())+'/index.html').href,out=process.env.NOTES_SCREENSHOTS;
const fixture={format:'fot-private-notes',version:1,title:'Bible Notes',topics:[{t:'Example topic',n:1}],links:[[1,2,43,3,16,16],[1,0,43,0,0,0],[2,0,43,3,0,0],[2,0,43,4,1,3]],pages:[
  {n:1,lines:[[0,2,'Example topic'],[1,0,'An invented line about John 3:16'],[2,1,'<img src=x onerror=alert(1)>']],review:'Accepted: An invented point. Rejected: Another point. Uncertain: A third point.'},
  {n:2,lines:[[0,0,'A second invented page']]}]};
const real=process.env.PRIVATE_NOTES,browser=await chromium.launch(launchOptions),results=[];
try{for(const [name,width,height] of [['desktop',1440,1000],['portrait',390,844],['landscape',844,390]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:name!=='desktop',hasTouch:name!=='desktop',offline:true}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  await page.goto(base+'#/study');await page.locator('#view a[href="#/study/notes"]').click();await page.locator('#pn-file').waitFor({state:'attached'});
  await page.locator('#pn-file').setInputFiles({name:'x.json',mimeType:'application/json',buffer:Buffer.from('{"format":"other"}')});await page.getByText('This is not a private Bible Notes file.').waitFor();
  await page.locator('#pn-file').setInputFiles({name:'x.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});await page.locator('#pn-q').waitFor();
  await page.locator('#pn-q').fill('invented');await page.getByText('2 pages found').waitFor();
  await page.goto(base+'#/study/notes/1');await page.locator('.pn-text').waitFor();
  assert.equal(await page.locator('.pn-text img').count(),0,'text is never run as HTML');assert.equal(await page.locator('.pn-text a').count(),1);assert.equal(await page.locator('.viewbox p').count(),3);
  await page.reload();await page.locator('.pn-text').waitFor(); // saved in this browser
  // The notes also stand beside the Bible: under the chapter and in the panel of the verse.
  await page.goto(base+'#/bible/43/3');const box=page.locator('#pn-chapter');await box.getByRole('heading',{name:'Bible Notes: John 3'}).waitFor();
  assert.deepEqual(await box.locator('summary').allInnerTexts(),['The whole chapter (1 page)','Verse 16 (1 page)','The book of John (1 page)']);
  assert.equal(await page.locator('#v16 [title="Your Bible Notes: 1 page"]').count(),1);assert.equal(await page.locator('#v15 [title^="Your Bible Notes"]').count(),0);
  await box.locator('summary').nth(1).click();await box.getByText('An invented line about').waitFor();assert.equal(await box.locator('img').count(),0,'a note is never run as HTML');
  await page.locator('#v16').click();const own=page.locator('#pnotes');await own.getByRole('heading',{name:'Bible Notes (1 page)'}).waitFor();await own.getByText('Example topic').first().waitFor();
  await own.getByRole('link',{name:/All notes on John 3/}).click();await page.waitForFunction(()=>{const r=document.querySelector('#pn-chapter').getBoundingClientRect();const bar=document.querySelector('.bbar').getBoundingClientRect();return r.top<innerHeight&&r.bottom>0&&(r.top>=bar.bottom-1||scrollY+innerHeight>=document.documentElement.scrollHeight-2);});
  await page.goto(base+'#/bible/43/4');await box.getByText('Verse 1-3 (1 page)').waitFor();await page.goto(base+'#/bible/8/1');await box.getByText('Your notes do not name this chapter.').waitFor();
  await page.goto(base+'#/study/notes/1');await page.locator('.pn-text').waitFor();
  await page.getByRole('link',{name:'Page 2 →'}).click();await page.getByText('A second invented page').waitFor();await page.getByText('This page has not been reviewed yet.').waitFor();
  await page.goto(base+'#/study/notes');await page.locator('#pn-remove').click();await page.locator('#pn-file').waitFor({state:'attached'});
  await page.goto(base+'#/bible/43/3');await page.locator('#v16').waitFor();await page.waitForTimeout(300);assert.equal(await box.innerHTML(),'','no notes, nothing in the Bible');await page.goto(base+'#/study/notes');await page.locator('#pn-file').waitFor({state:'attached'});
  let pages=2;
  if(real){
    await page.locator('#pn-file').setInputFiles(real);await page.locator('#pn-q').waitFor({timeout:60000});
    if(out)await page.screenshot({path:`${out}/${name}-index.png`});
    pages=await page.evaluate(()=>+document.querySelector('#pn-n').max);
    for(const n of [1,44,60,188,295,323,500,789]){await page.goto(base+'#/study/notes/'+n);await page.waitForFunction(n=>document.querySelector('#view h1')?.textContent.endsWith('page '+n),n);
      const wide=await page.evaluate(()=>{const v=document.querySelector('#view');return v.scrollWidth-v.clientWidth;});assert.ok(wide<=1,`page ${n} is ${wide}px too wide on ${name}`);
      if(out&&n===60)await page.screenshot({path:`${out}/${name}-page.png`,fullPage:false});
      if(out&&n===188){await page.locator('.pn-image').scrollIntoViewIfNeeded();await page.waitForTimeout(200);await page.screenshot({path:`${out}/${name}-image.png`});}}
  }
  if(real)for(const [place,verse] of [['1/3',15],['43/3',16],['46/15',1],['19/119',11],['20/31',10],['65/1',6]]){
    await page.goto(base+'#/bible/'+place);await page.locator('#pn-chapter h2').waitFor({timeout:30000});for(const s of (await page.locator('#pn-chapter summary').all()).slice(0,6))await s.click();
    const wide=await page.evaluate(()=>{const v=document.querySelector('#view');return v.scrollWidth-v.clientWidth;});assert.ok(wide<=1,`${place} is ${wide}px too wide on ${name}`);
    if(out&&place==='43/3'){await page.locator('#pn-chapter').scrollIntoViewIfNeeded();await page.locator('#pn-chapter h2').evaluate(e=>e.scrollIntoView());await page.screenshot({path:`${out}/${name}-chapter.png`});}
    await page.locator('#v'+verse).click();await page.locator('#pnotes h3').waitFor();if(out&&place==='43/3'){await page.locator('#pnotes h3').evaluate(e=>e.scrollIntoView());await page.waitForTimeout(300);await page.screenshot({path:`${out}/${name}-verse.png`});}
  }
  assert.deepEqual(errors,[]);results.push({name,pages});await context.close();
}}finally{await browser.close();}
console.log(JSON.stringify(results));
