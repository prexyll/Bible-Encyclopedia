// Opens all comparative studies from file:// with the network off, on desktop and both phone orientations.
import {chromium,launchOptions} from './browser-support.mjs';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const root=process.env.APP_ROOT||process.cwd(),output=process.env.COMPARATIVE_SCREENSHOTS||process.cwd()+'/work/comparative-screens';await fs.mkdir(output,{recursive:true});
const base=pathToFileURL(root+'/index.html').href,browser=await chromium.launch(launchOptions),results=[];
try{for(const [name,width,height,mobile] of [['desktop',1440,1000,false],['portrait',390,844,true],['landscape',844,390,true]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,offline:true}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'#/study');await page.locator('a[href="#/study/comparative"]').click();await page.locator('#cmp-count').waitFor();
  assert.equal(await page.locator('#cmp-count').textContent(),'Showing 1–8 of 14 studies');
  await page.screenshot({path:`${output}/${name}-list.png`,fullPage:true});
  await page.locator('#cmp-pages [data-page="1"]').click();assert.equal(await page.locator('#cmp-count').textContent(),'Showing 9–14 of 14 studies');
  await page.locator('#cmp-category').selectOption('fraternal');assert.equal(await page.locator('#cmp-results .rowb').count(),2);
  await page.locator('#cmp-category').selectOption('');await page.locator('#cmp-sort').selectOption('asc');
  const titles=await page.locator('#cmp-results .rowb b').allTextContents();assert.deepEqual(titles,[...titles].sort((a,b)=>a.localeCompare(b)));
  await page.locator('#cmp-search').fill('quiboloy');assert.equal(await page.locator('#cmp-results .rowb').count(),1);
  // Back restores the search the reader left.
  await page.locator('#cmp-results .rowb').click();await page.locator('.cmp-table').waitFor();await page.locator('#back').click();
  await page.locator('#cmp-search').waitFor();assert.equal(await page.locator('#cmp-search').inputValue(),'quiboloy');
  const slugs=await page.evaluate(()=>FOT_COMPARATIVE.studies.map(s=>s.slug));assert.equal(slugs.length,14);
  for(const slug of slugs){
    await page.goto(base+'#/study/comparative/'+slug);await page.waitForFunction(s=>location.hash.endsWith(s)&&document.querySelector('#view h1')?.textContent===FOT_COMPARATIVE.studies.find(x=>x.slug===s).title,slug);
    assert.equal(await page.locator('#view h2[id^=cmp-s]').count(),9,slug);
    await page.waitForFunction(()=>[...document.querySelectorAll('#view [data-verse]')].every(x=>x.textContent.trim()));
    const bad=await page.evaluate(()=>[...document.querySelectorAll('#view [data-verse]')].filter(x=>x.textContent.includes('could not be loaded')).length);assert.equal(bad,0,slug);
    const wide=await page.evaluate(()=>document.querySelector('#view').scrollWidth-document.querySelector('#view').clientWidth);assert.ok(wide<=1,`${slug} is ${wide}px too wide on ${name}`);
  }
  await page.goto(base+'#/study/comparative/kingdom-of-jesus-christ');await page.locator('.cmp-jump [data-section="5"]').click();await page.waitForTimeout(700);
  await page.screenshot({path:`${output}/${name}-table.png`});
  await page.goto(base+'#/study/comparative/islam');await page.waitForTimeout(400);await page.screenshot({path:`${output}/${name}-study.png`});
  await page.goto(base+'#/study/lesson/85');await page.locator('.full-study a').click();await page.waitForFunction(()=>location.hash.endsWith('/mormonism'));
  await page.goto(base+'#/search/Soriano');await page.locator('a.chip[href="#/study/comparative/mcgi-ang-dating-daan"]').waitFor();
  let slides=0;
  if(!mobile){
    await page.goto(base+'#/study/comparative/jehovahs-witnesses');await page.locator('#present-launch').click();
    await page.waitForFunction(()=>/^1 \/ \d+$/.test(document.querySelector('#presentation-count').textContent),null,{timeout:60000});
    slides=+(await page.locator('#presentation-count').textContent()).split('/')[1];assert.ok(slides>80);
    let seen=0;for(let i=1;i<slides;i++){await page.locator('[data-present-next]').click();const t=await page.locator('#presentation-paper').innerText();if(/Their teaching|Fundamental Baptist position/i.test(t)&&++seen===1)await page.screenshot({path:`${output}/desktop-presentation.png`});}
    assert.ok(seen>=16,'comparison rows are presented: '+seen);
    await page.locator('[data-present-close]').click();
    await page.locator('#teach-enter').click();await page.waitForTimeout(500);assert.ok(await page.evaluate(()=>document.body.classList.contains('teaching')));await page.screenshot({path:`${output}/desktop-teaching.png`});
  }
  assert.deepEqual(errors,[]);results.push({name,studies:slugs.length,slides,offline:true,pageErrors:errors.length});await context.close();
}}finally{await browser.close();}
console.log(JSON.stringify(results,null,1));
