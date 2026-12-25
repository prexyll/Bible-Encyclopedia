import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium,root,output,fileURL,frame,serve,launchOptions} from './browser-support.mjs';
const browser=await chromium.launch(launchOptions),server=await serve(root),results=[],errors=[];
await fs.mkdir(output,{recursive:true});
const deviceTouch=name=>name==='desktop';
const screenshot=(page,name)=>page.screenshot({path:path.join(output,name+'.png')});
async function ready(page,selector){await page.locator(selector).first().waitFor();await frame(page);}
async function menu(page,id){if(await page.locator('#teach-content').isHidden())await page.locator('#teach-toggle').click();if(!await page.locator('#'+id).evaluate(e=>e.open))await page.locator('#'+id+' summary').click();}
async function action(page,key){if(['back','forward'].includes(key))await menu(page,'teach-navigation');await page.locator('#teaching-toolbar [data-teach="'+key+'"]').click();await frame(page);}
async function go(page,key,selector){await menu(page,'teach-navigation');await page.locator('[data-teach-route="'+key+'"]').click();await ready(page,selector);}
async function position(page){return page.evaluate(()=>({hash:location.hash,scroll:document.querySelector('#view').scrollTop,scale:Teaching.scale}));}
try{
 for(const [name,width,height]of [['desktop',1440,1000],['laptop',1366,768]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:false,hasTouch:false,reducedMotion:'reduce'}),page=await context.newPage();
  page.on('pageerror',e=>errors.push(name+': '+e.stack));
  await page.goto(server.url+'#/study/theo/1');await ready(page,'.lvl');await page.waitForTimeout(100);
  await page.evaluate(()=>{document.querySelector('#view').scrollTop=900;window.originalLesson=document.querySelector('#view>.page');});
  const start=await position(page),normalFont=await page.locator('#view .lead').first().evaluate(e=>getComputedStyle(e).fontSize),startAnchor=await page.evaluate(()=>TeachingReader.visibleAnchor());
  await page.locator('#teach-enter').click();await frame(page);
  assert.equal(await page.evaluate(()=>Teaching.active),true);
  assert.equal(await page.evaluate(()=>TeachingReader.fontPt),32);assert.ok(Math.abs((await page.evaluate(()=>TeachingReader.visibleAnchor())).block-startAnchor.block)<=1,'Entry lost reading position');
  assert.equal(await page.locator('#top').isVisible(),false);
  const native=await page.evaluate(()=>!!document.fullscreenElement);
  await action(page,'in');assert.equal((await position(page)).scale,1.15);
  await action(page,'out');assert.equal((await position(page)).scale,1);
  await page.locator('#view').focus();await page.keyboard.press('+');assert.equal((await position(page)).scale,1.15);
  await page.keyboard.press('0');assert.equal((await position(page)).scale,1);
  await action(page,'in');await action(page,'in');
  await page.evaluate(()=>{
    const fixture=document.createElement('details');fixture.id='expanded-lesson-fixture';fixture.open=true;fixture.innerHTML='<summary>Expanded state restoration fixture</summary><input value="lesson state">';document.querySelector('#view>.page').append(fixture);
    window.lessonFixture=fixture;window.extensionPosition=7;
    window.releaseAdapter=Teaching.registerStateAdapter('future-position',{capture:()=>window.extensionPosition,restore:value=>{window.extensionPosition=value;}});
    document.querySelector('#view').scrollTop=1234;
  });
  const origin=await position(page);
  // Log both sides of the real navigation boundary on failure, without relaxing the exact comparison.
  await page.evaluate(()=>{
    window.teachingTrace=[];
    const measure=(event)=>window.teachingTrace.push({event,hash:location.hash,scroll:document.querySelector('#view').scrollTop,scale:Teaching.scale});
    for(const key of ['routeRequested','beforeRoute','afterRoute']){
      const fn=Teaching[key];Teaching[key]=function(...args){measure(key+':before');const value=fn.apply(this,args);measure(key+':after');return value;};
    }
    document.querySelector('#view').addEventListener('scroll',()=>measure('scroll'));
  });
  await go(page,'bible','#text .vrow');
  await action(page,'back');await ready(page,'.lvl');
  const returned=await position(page);
  if(JSON.stringify(returned)!==JSON.stringify(origin))console.log('Teaching position trace',JSON.stringify(await page.evaluate(()=>window.teachingTrace)));
  assert.deepEqual(returned,origin,'Back lost lesson position');
  assert.equal(await page.evaluate(()=>document.querySelector('#view>.page')===window.originalLesson),true,'Lesson tree was rebuilt');
  await action(page,'forward');await ready(page,'#text .vrow');
  await page.evaluate(()=>window.extensionPosition=99);
  await action(page,'return');await ready(page,'.lvl');
  assert.deepEqual(await position(page),origin,'Return lost lesson position or zoom');
  assert.equal(await page.evaluate(()=>document.querySelector('#expanded-lesson-fixture')===window.lessonFixture&&window.lessonFixture.open&&window.lessonFixture.querySelector('input').value==='lesson state'&&window.extensionPosition===7),true,'Expanded content/extension state lost');
  // A verse opens a panel first; the original position must survive the later Bible route.
  await page.locator('#view [data-ref]').first().dispatchEvent('click');await ready(page,'#pbody h2');
  // Approved full-screen details hide Open in Bible and Copy; use the shared toolbar while the panel is open.
  assert.equal(await page.locator('#pbody .verse-navigation-actions a[href^="#/bible/"]').isHidden(),true);
  await go(page,'bible','#text .vrow');
  await action(page,'return');await ready(page,'.lvl');assert.deepEqual(await position(page),origin,'Reference panel overwrote original position');
  for(const theme of ['olive','classic','navy','burgundy','white']){
    await menu(page,'teach-display');await page.locator('[data-teach-theme]').selectOption(theme);assert.equal(await page.locator('html').getAttribute('data-theme'),theme);
    await screenshot(page,'teaching-'+name+'-'+theme);
  }
  for(const lang of ['tl','ceb','en']){
    await menu(page,'teach-display');await page.locator('[data-teach-lang]').selectOption(lang);await ready(page,'.lvl');
    assert.equal(await page.locator('html').getAttribute('lang'),lang==='tl'?'fil':lang);
    assert.ok((await page.locator('[data-teach="return"]').getAttribute('aria-label')).length>3);
  }
  // Pointer, keyboard and touch movement, with viewport clamping.
  const handle=page.locator('#teach-move'),before=await page.locator('#teaching-toolbar').boundingBox(),h=await handle.boundingBox();
  await page.mouse.move(h.x+15,h.y+15);await page.mouse.down();await page.mouse.move(h.x+15-40,h.y+15-80,{steps:4});await page.mouse.up();
  let moved=await page.locator('#teaching-toolbar').boundingBox();assert.ok(moved.y<before.y,'Mouse drag did not move toolbar');
  await handle.focus();await page.keyboard.press('ArrowUp');assert.ok((await page.locator('#teaching-toolbar').boundingBox()).y<moved.y,'Keyboard movement failed');
  if(name==='desktop'){
    const cdp=await context.newCDPSession(page),r=await handle.boundingBox(),x=r.x+16,y=r.y+16;
    await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+20,y:y+25}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:false});await cdp.detach();
    assert.ok((await page.locator('#teaching-toolbar').boundingBox()).y>moved.y-8,'Touch drag failed');
  }
  await page.locator('#teach-toggle').click();assert.equal(await page.locator('#teach-content').isHidden(),true);await screenshot(page,'teaching-'+name+'-collapsed');
  await page.locator('#teach-toggle').click();assert.equal(await page.locator('#teach-content').isVisible(),true);
  await page.mouse.move(0,0);await page.locator('#view').focus();await page.waitForTimeout(4250);
  assert.equal(await page.locator('#teach-content').isHidden(),true,'Idle toolbar did not hide');
  await handle.focus();
  assert.equal(await page.locator('#teach-content').isVisible(),true,'Toolbar could not be revealed');
  await go(page,'time','#chart .arc');
  const camera=await page.evaluate(()=>({k:TL.k,x:TL.x}));await action(page,'in');assert.ok(await page.evaluate(k=>TL.k>k,camera.k),'Timeline native zoom failed');
  assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('#view')).zoom),'1','Universal CSS zoom conflicts with timeline');
  await action(page,'out');await action(page,'reset');
  assert.equal(await page.locator('#chart .arc').count()>0,true);
  await screenshot(page,'teaching-'+name+'-timeline');
  await go(page,'map','#msvg');await page.waitForTimeout(300);const map=await page.evaluate(()=>({...MAP_CAM}));
  await action(page,'in');await page.waitForTimeout(300);assert.ok(await page.evaluate(k=>MAP_CAM.k>k,map.k));
  const savedMap=await page.evaluate(()=>({...MAP_CAM}));
  await go(page,'bible','#text .vrow');await action(page,'back');await ready(page,'#msvg');await page.waitForTimeout(80);
  assert.deepEqual(await page.evaluate(()=>({...MAP_CAM})),savedMap,'Map camera was not restored');
  await action(page,'reset');await page.waitForTimeout(300);await screenshot(page,'teaching-'+name+'-map');
  for(const [key,sel]of [['prophecy','.gallery .pcard'],['theology','#tf'],['lessons','#lf'],['dictionary','#wf'],['calendar','details'],['illustrations','.gallery .pcard']])await go(page,key,sel);
  for(const [url,sel]of [['#/calendar','details'],['#/words/H7225','.page'],['#/study/name','h1'],['#/study/story/masada','h1'],['#/end','.eshort'],['#/story','.page']]){
    await page.goto(server.url+url);await ready(page,sel);assert.equal(await page.evaluate(()=>Teaching.active),true,url+' exited teaching');
    await action(page,'in');await action(page,'reset');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),url+' causes page overflow');
  }
  await action(page,'return');await ready(page,'.lvl');
  await page.evaluate(()=>document.querySelector('#view').scrollTop=640);const end=await position(page),endAnchor=await page.evaluate(()=>TeachingReader.visibleAnchor());
  await page.keyboard.press('Escape');await frame(page);assert.equal(await page.evaluate(()=>Teaching.active),false);assert.equal((await position(page)).hash,end.hash);assert.equal(await page.locator('#view .lead').first().evaluate(e=>getComputedStyle(e).fontSize),normalFont,'Exit changed normal typography');assert.ok(Math.abs((await page.evaluate(()=>TeachingReader.visibleAnchor())).block-endAnchor.block)<=1,'Exit lost reading position');
  assert.equal(await page.locator('#top').isVisible(),true);
  await page.keyboard.press('Alt+Enter');await frame(page);assert.equal(await page.evaluate(()=>Teaching.active),true);
  if(await page.evaluate(()=>!!document.fullscreenElement)){await page.evaluate(()=>document.exitFullscreen());await frame(page);assert.equal(await page.evaluate(()=>Teaching.active),false,'Native browser exit left teaching UI behind');}
  else await action(page,'exit');
  await page.evaluate(()=>window.releaseAdapter());
  results.push({device:name,native,viewport:{width,height},scroll:origin.scroll,zoom:origin.scale,themes:5,mouse:true,keyboard:true,touch:deviceTouch(name),returnLesson:true,expandedState:true,adapterState:true});
  console.log('PASS teaching '+name);await context.close();
 }
 // Missing API, denied API, direct local file operation, and offline service-worker cache.
 for(const unavailable of ['missing','denied']){
  const page=await browser.newPage();page.on('pageerror',e=>errors.push(e.stack));
  await page.addInitScript(mode=>{Object.defineProperty(Element.prototype,'requestFullscreen',{configurable:true,value:mode==='missing'?undefined:()=>Promise.reject(Error('Denied'))});},unavailable);
  await page.goto(fileURL(root)+'#/study/theo/1');await ready(page,'.lvl');await page.locator('#teach-enter').click();await frame(page);
  assert.equal(await page.evaluate(()=>Teaching.active&&!document.fullscreenElement),true,'Expanded fallback missing');
  await action(page,'in');await action(page,'exit');assert.equal(await page.evaluate(()=>Teaching.active),false);await page.close();
 }
 const offline=await browser.newPage();offline.on('pageerror',e=>errors.push(e.stack));
 await offline.goto(server.url+'#/study/theo/1');await ready(offline,'.lvl');
 await offline.evaluate(async()=>{await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;});
 await offline.reload();await ready(offline,'.lvl');
 await offline.goto(server.url+'#/bible/43/3');await ready(offline,'#text .vrow');
 await offline.context().setOffline(true);await offline.reload();await ready(offline,'#text .vrow');
 await offline.locator('#teach-enter').click();await frame(offline);await action(offline,'in');
 await screenshot(offline,'teaching-offline-bible');await go(offline,'theology','#tf');assert.equal(await offline.evaluate(()=>Teaching.active),true);await action(offline,'exit');await offline.close();
 const upgrade=await browser.newPage();upgrade.on('pageerror',e=>errors.push(e.stack));
 await upgrade.goto(server.url+'#/time');await ready(upgrade,'#chart .arc');
 await upgrade.evaluate(async()=>{const old=await caches.open('be-v99');await old.put('data/bible/KJV/43.js',await fetch('data/bible/KJV/43.js'));await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;});
 await upgrade.waitForFunction(()=>!!navigator.serviceWorker.controller);
 const cacheVersion=await upgrade.evaluate(()=>new URL(document.querySelector('script[src*="themes.js"]').src).searchParams.get('v'));
 assert.ok(cacheVersion);
 // v220: opened books move to their own cache, which later versions keep.
 assert.equal(await upgrade.evaluate(async version=>(await caches.keys()).includes('be-v'+version)&&!!await(await caches.open('fot-content')).match('data/bible/KJV/43.js'),cacheVersion),true,'Upgrade discarded a previously opened Bible book');
 assert.equal(await upgrade.evaluate(()=>caches.has('be-v99')),false);
 await upgrade.context().setOffline(true);await upgrade.reload();await ready(upgrade,'#chart .arc');
 await upgrade.goto(server.url+'#/bible/43/3');await ready(upgrade,'#text .vrow');await upgrade.locator('#teach-enter').click();await frame(upgrade);await action(upgrade,'exit');await upgrade.close();
 assert.deepEqual(errors,[],'Teaching browser exceptions');
 await fs.writeFile(path.join(output,'teaching-results.json'),JSON.stringify({results,fallback:['missing','denied'],offline:true,upgradePreservesOpenedBooks:true,directFile:true,errors},null,2));
 console.log('PASS teaching entry/exit/native browser exit, Escape, fallback, zoom, Return to Lesson, exact DOM/scroll/extension state, routes, history, toolbar movement/collapse/idle, themes/languages, file:// and offline');
}finally{await browser.close();await server.close();}
