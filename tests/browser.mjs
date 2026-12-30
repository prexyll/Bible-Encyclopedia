// Compare the Timeline and its actions directly with an untouched copy of the approved release.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium,root,copyOf,APPROVED,fontReady,output,frame,fileURL,serve,launchOptions} from './browser-support.mjs';
const baseline=process.env.APPROVED_ROOT||copyOf(APPROVED);
const sameAs=async p=>{await p.evaluate(()=>document.querySelector('link[href^="css/menus.css"]')?.remove());await p.addStyleTag({content:SAME_HEADER});};
const SAME_HEADER='#top{height:150px!important;flex:none!important;overflow:hidden}.tools a[href="#/prophecy"]{display:none!important}';
const browser=await chromium.launch(launchOptions),errors=[],failed=[],report=[];
const server=await serve(root);
await fs.mkdir(output,{recursive:true});
// v257 (owner request 2026-12-29): each name has a small icon in front of it, and two rows are new (prophets, kings). For the
// comparison only, the icons take no room and the two rows are switched off with their own checkboxes. Everything else
// must still equal the approved chart. tests/timeline-people-browser.mjs checks the icons and the rows themselves.
async function withoutIcons(page){await page.route(/\/js\/timeline\.js/,async route=>{
  const answer=await route.fetch(),code=await answer.text(),plain=code.replace('const ICON = 15;','const ICON = 0;').replace('const tlIcon = (kind, x, y) => ','const tlIcon = () => ""; const drawnIcon = (kind, x, y) => ');
  assert.ok(plain.includes('const ICON = 0;')&&plain.includes('const drawnIcon'));await route.fulfill({response:answer,body:plain});});}
async function newRowsOff(page){await page.locator('#layb').click();for(const row of ['people','kings'])await page.locator('#layers input[value="'+row+'"]').uncheck();await frame(page);await page.locator('#layb').click();}
const shot=(p,n)=>p.screenshot({path:path.join(output,n+'.png')});
async function activate(locator){await locator.page().bringToFront();await locator.dispatchEvent('pointerdown',{pointerId:1,pointerType:'mouse',button:0,clientX:100,clientY:100});await locator.dispatchEvent('pointerup',{pointerId:1,pointerType:'mouse',button:0,clientX:100,clientY:100});}
async function full(page){await page.locator('[data-go="all"]').click();await frame(page);}
async function snapshot(page){await fontReady(page);return page.evaluate(()=>({
  width:document.querySelector('#chart').getAttribute('width'),height:document.querySelector('#chart').getAttribute('height'),
  // This includes original arcs, endpoint dots/arrows, label paths, names, links and row positions.
  arcs:[...document.querySelectorAll('#chart .arc')].map(e=>e.outerHTML),
  labels:[...document.querySelectorAll('#chart .atx,#chart .endt,#chart .band,#chart .gut')].map(e=>e.outerHTML),
  layers:[...document.querySelectorAll('#layers input')].filter(e=>!['people','kings','ev','bk'].includes(e.value)).map(e=>[e.value,e.checked]),
  typography:['body','#stage text','.atx'].map(s=>{const e=document.querySelector(s),c=e&&getComputedStyle(e);return c&&[c.fontFamily,c.fontSize,c.lineHeight,c.fontWeight];})
}));}
try{
  for(const [name,width,height]of [['desktop',1440,1000],['phone',390,844],['landscape',844,390]].filter(([name])=>!process.env.VERIFY_DEVICE||name===process.env.VERIFY_DEVICE)){
    const options={viewport:{width,height},reducedMotion:'reduce',isMobile:name!=='desktop',hasTouch:name!=='desktop'};
    const context=await browser.newContext(options);
    // Like for like with the approved release, which shows every row: open as a returning reader does (v241 gives a
    // new reader four rows; tests/first-use-browser.mjs checks that).
    await context.addInitScript(()=>{try{localStorage.setItem('be-new','0');}catch{}});
    const old=await context.newPage(),page=await context.newPage();
    for(const p of [old,page])p.on('pageerror',e=>errors.push(name+': '+e.stack));
    page.on('response',r=>{if(r.status()>=400)failed.push(r.url()+': '+r.status());});
    page.on('requestfailed',r=>failed.push(r.url()+': '+r.failure()?.errorText));
    await old.goto(fileURL(baseline)+'#/time');await old.locator('#chart .arc').first().waitFor();
    await withoutIcons(page);await page.goto(server.url+'#/time');await page.locator('#chart .arc').first().waitFor();await newRowsOff(page);
    assert.equal(await page.locator('html').getAttribute('data-theme'),'classic');
    // v243 (owner request 2026-12-27): the header has new menus. Both get one header height and the section page
    // button is left out, so the Timeline is still compared like for like. tests/navigation-browser.mjs checks the header.
    for(const p of [old,page])await sameAs(p);
    await full(old);await full(page);
    const approved=await snapshot(old);
    assert.equal(approved.arcs.length,50);
    assert.deepEqual(await snapshot(page),approved,name+' full chart must equal the approved release');
    await shot(old,name+'-approved');
    for(const theme of ['olive','classic','navy','burgundy','white']){
      await page.locator('#theme-toggle').click();await page.locator('[data-theme-choice="'+theme+'"]').click();await frame(page);
      assert.equal(await page.locator('html').getAttribute('data-theme'),theme);
      assert.equal(await page.evaluate(()=>localStorage.getItem('be-theme')),theme);
      assert.deepEqual(await snapshot(page),approved,name+' '+theme+' changed chart geometry');
      await shot(page,name+'-'+theme);
    }
    await page.reload();await page.locator('#chart .arc').first().waitFor();await sameAs(page);
    assert.equal(await page.locator('html').getAttribute('data-theme'),'white');
    await full(page);
    // Exercise the same zoom, pan and true-year actions in both versions.
    for(const selector of ['#zi','#goR','#zo','[data-scale="true"]','[data-scale="era"]']){
      for(const p of [old,page]){await p.locator(selector).click();await p.waitForTimeout(350);await frame(p);}
      assert.deepEqual(await snapshot(page),await snapshot(old),name+' '+selector);
    }
    await full(old);await full(page);
    for(const p of [old,page]){await p.locator('#layb').click();await p.locator('#layers input[value="arcs"]').uncheck();await frame(p);}
    assert.equal(await page.locator('#chart .arc').count(),0);
    assert.deepEqual(await snapshot(page),await snapshot(old),name+' prophecy off');
    for(const p of [old,page]){await p.locator('#layers input[value="arcs"]').check();await frame(p);await p.locator('#layb').click();}
    assert.equal(await page.locator('#chart .arc').count(),50);
    // Check all original connections, including partial/future tails and selected step dots.
    const ids=await page.locator('#chart .arc').evaluateAll(es=>es.map(e=>e.dataset.act));
    for(const id of name==='desktop'?ids:[ids[0],ids[25],ids[49]]){
      for(const p of [old,page]){
        await activate(p.locator('#chart .arc[data-act="'+id+'"]'));
        await p.waitForTimeout(160);await frame(p);
      }
      assert.deepEqual(await snapshot(page),await snapshot(old),name+' selection '+id);
      assert.equal(await page.locator('#pbody h2').textContent(),await old.locator('#pbody h2').textContent());
      for(const p of [old,page]){await p.bringToFront();await p.locator('#pclose').click();await frame(p);await full(p);}
    }
    await activate(page.locator('#chart .arc').first());await page.waitForTimeout(180);
    await shot(page,name+'-connection');
    await page.locator('#pbody a.btn.main[href^="#/prophecy/"]').click();await page.locator('#view .draw').first().waitFor();
    await shot(page,name+'-prophecy');
    await page.goto(server.url+'#/study/theo/1');await page.locator('#view .lvl').first().waitFor();
    await page.locator('#back:not([hidden])').waitFor();
    if(name==='landscape')assert.ok(await page.evaluate(()=>(()=>{const a=document.querySelector('#nav').getBoundingClientRect(),b=document.querySelector('#find').getBoundingClientRect();return a.right<=b.left||a.bottom<=b.top;})()),'Landscape navigation overlaps search');
    const boxes=await page.evaluate(()=>Object.fromEntries(['back','langs','theme-picker','top'].map(id=>{const r=document.getElementById(id).getBoundingClientRect();return[id,{x:r.x,y:r.y,right:r.right,bottom:r.bottom}];})));
    assert.ok(Math.abs((boxes.langs.y+boxes.langs.bottom)-(boxes['theme-picker'].y+boxes['theme-picker'].bottom))<2,name+' language and theme must share a row');
    assert.ok(boxes.back.right<=width+1,name+' Back outside viewport');
    assert.ok(boxes.back.right>=boxes['theme-picker'].right-1,name+' Back must be right of theme');
    await shot(page,name+'-lesson');
    await page.locator('#back').click();await page.waitForFunction(()=>location.hash.startsWith('#/prophecy/'));
    for(const lang of ['tl','ceb','en']){await page.locator('[data-lang="'+lang+'"]').click();assert.equal(await page.locator('html').getAttribute('lang'),lang==='tl'?'fil':lang);}
    for(const hash of ['#/more','#/study','#/bible/43/3','#/links/43/3/16']){
      await page.goto(server.url+hash);await frame(page);
      if(hash.includes('bible')){await page.locator('#text .vrow').first().waitFor();await page.locator('#text button[data-ref]').first().click();}
      assert.equal(await page.locator('[data-mark],[data-note],[data-savenote],a[href="#/notes"]').count(),0);
    }
    report.push({device:name,approvedChart:'equal',connectionsChecked:name==='desktop'?50:3,themes:5,back:boxes,viewport:{width,height}});
    console.log("PASS "+name);await context.close();
  }
  // Direct index.html operation, with storage denied and no server.
  const direct=await browser.newPage();
  await direct.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw Error('Storage denied');}});});
  await direct.goto(fileURL(root)+'#/time');await direct.locator('#chart .arc').first().waitFor();
  await direct.locator('#theme-toggle').click();await direct.locator('[data-theme-choice="navy"]').click();
  assert.equal(await direct.locator('html').getAttribute('data-theme'),'navy');
  await direct.goto(fileURL(root)+'#/bible/43/3');await direct.locator('#text .vrow').first().waitFor();await direct.close();
  // localhost is a secure test context. Register explicitly: v87 auto-registers on HTTPS only.
  const offline=await browser.newPage();offline.on('pageerror',e=>errors.push(e.stack));
  await offline.goto(server.url+'#/bible/43/3');await offline.locator('#text .vrow').first().waitFor();
  await offline.evaluate(async()=>{await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;});
  await offline.reload();await offline.locator('#text .vrow').first().waitFor();
  for(const ed of ['ADB','BUGNA','KJV']){await offline.locator('.bbar [data-ed="'+ed+'"]').click();await offline.locator('#text .vrow').first().waitFor();}
  await offline.locator('#plus').click();await offline.locator('#text.plus .vrow').first().waitFor();
  await offline.context().setOffline(true);await offline.reload();await offline.locator('#text.plus .vrow').first().waitFor();
  await shot(offline,'offline-strongs');await offline.goto(server.url+'#/time');await offline.locator('#chart .arc').first().waitFor();
  await offline.locator('#theme-toggle').click();await offline.locator('[data-theme-choice="burgundy"]').click();await shot(offline,'offline-timeline');
  await offline.close();
  assert.deepEqual(errors,[],'Browser exceptions');assert.deepEqual(failed,[],'Missing relative assets');
  await fs.writeFile(path.join(output,'browser-results.json'),JSON.stringify({report,errors,failed,directFile:true,blockedStorage:true,offline:true},null,2));
  console.log('PASS: approved chart equality, 56 selected connections, 15 theme screenshots, navigation, original checkboxes, Back, languages, removed personal UI, file://, blocked storage and offline.');
}finally{await browser.close();await server.close();}
