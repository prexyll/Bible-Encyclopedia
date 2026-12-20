import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
const browser=await chromium.launch(),errors=[];
const frame=page=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
try{
  await fs.mkdir('screenshots',{recursive:true});
  for(const [name,width,height] of [['desktop',1440,1000],['tablet',768,1024],['phone',390,844],['landscape',844,390]]){
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',isMobile:name!=='desktop',hasTouch:name!=='desktop'});
    page.on('pageerror',e=>{errors.push(name+': '+e.stack);console.log('BROWSER_ERROR:'+e.stack);});
    await page.goto('http://127.0.0.1:8765/#/time');
    await page.locator('#chart .arc').first().waitFor();
    await page.locator('[data-go="all"]').click();await frame(page);
    const lane=page.locator('[data-timeline-lane="arcs"]');
    if(await lane.getAttribute('data-lane-height')!=='200')throw Error('Prophecy lane is not fixed');
    for(const theme of ['classic','olive','navy','burgundy','white']){
      await page.locator('#theme-toggle').click();await page.locator('[data-theme-choice="'+theme+'"]').click();
      await page.screenshot({path:'screenshots/'+name+'-'+theme+'.png'});
    }
    await page.reload();await frame(page);
    if(await page.locator('html').getAttribute('data-theme')!=='white')throw Error('Theme not restored');
    await page.locator('[data-go="all"]').click();await frame(page);
    const group=page.locator('.prophecy-group').first();
    await group.evaluate(g=>g.scrollIntoView({block:'center',behavior:'instant'}));await frame(page);
    const heightBefore=await page.locator('#chart').getAttribute('height');
    if(name==='phone'||name==='landscape'){const rect=await group.boundingBox();const x=rect.x+rect.width/2,y=rect.y+rect.height/2;console.log('GROUP_TAP:'+JSON.stringify({name,rect,hit:await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.outerHTML,{x,y})}));await page.touchscreen.tap(x,y);console.log('GROUP_TAP_RESULT:'+JSON.stringify(await page.evaluate(()=>({hidden:document.querySelector('#prophecy-list').hidden,scroll:document.querySelector('#rows').scrollTop,active:document.activeElement?.outerHTML?.slice(0,150)}))));if(await page.locator('#prophecy-list').isHidden()){const debug=await page.screenshot({type:'jpeg',quality:55,path:'screenshots/'+name+'-tap-debug.jpg'});console.log('TAP_PREVIEW:'+debug.toString('base64'));}}else{await group.focus();await page.keyboard.press('Enter');}
    await page.locator('#prophecy-list:not([hidden])').waitFor();
    if(await page.locator('[data-prophecy-pick]').count()<2)throw Error('Group list missing members');
    if(await page.locator('#chart').getAttribute('height')!==heightBefore)throw Error('Floating list expanded timeline');
    await page.screenshot({path:'screenshots/'+name+'-group.png'});
    await page.mouse.click(3,3);
    if(!await page.locator('#prophecy-list').isHidden())throw Error('Outside click did not close list');
    await group.focus();await page.keyboard.press('Enter');
    await page.locator('[data-prophecy-pick]').first().click();
    await page.locator('#pbody [data-ed="KJV"]').first().waitFor();
    await page.screenshot({path:'screenshots/'+name+'-connection.png'});
    await page.locator('#pclose').click();await frame(page);
    await page.locator('[data-go="all"]').click();await frame(page);
    await page.evaluate(()=>{window.retainedBibleLane=document.querySelector('[data-timeline-lane="bible"]');});
    const categories=page.locator('[data-connection-category]');
    if(await categories.count()!==6)throw Error('Six categories required');
    for(let i=0;i<6;i++){
      const checkbox=categories.nth(i),category=await checkbox.getAttribute('data-connection-category');
      await checkbox.uncheck();await frame(page);
      if(await page.locator('#chart .arc[data-category="'+category+'"]').count())throw Error('Disabled category remains');
      await checkbox.check();await frame(page);
      if(await lane.getAttribute('data-lane-height')!=='200')throw Error('Checkbox changed lane height');
      if(!await page.evaluate(()=>window.retainedBibleLane===document.querySelector('[data-timeline-lane="bible"]')))throw Error('Category toggle unnecessarily rebuilt Bible lane');
    }
    for(const box of await categories.all())await box.uncheck();await frame(page);
    if(await page.locator('#chart .arc,.prophecy-group,.origin-label').count())throw Error('Hidden categories remain');
    for(const box of await categories.all()){
      const category=await box.getAttribute('data-connection-category');await box.check();await frame(page);
      if(await page.locator('#chart .arc:not([data-category="'+category+'"])').count())throw Error('Individual category isolation failed');
      await box.uncheck();await frame(page);
    }
    for(const box of await categories.all())await box.check();await frame(page);
    if(await page.locator('#chart .arc').count()!==50)throw Error('All 50 connections not restored in full view');
    const fullGroups=await page.locator('.prophecy-group').count();
    for(let i=0;i<3;i++){await page.locator('#zi').click();await frame(page);if(await lane.getAttribute('data-lane-height')!=='200')throw Error('Zoom changed lane height');}
    for(let i=0;i<3;i++){await page.locator('#zo').click();await frame(page);}
    await page.evaluate(()=>{
      window.rootMutations=0;window.testObserver=new MutationObserver(records=>{window.rootMutations+=records.length;});
      window.testObserver.observe(document.querySelector('#chart'),{childList:true});
      const arc=document.querySelector('#chart .arc');for(let i=0;i<100;i++)arc.dispatchEvent(new PointerEvent('pointerover',{bubbles:true,pointerType:'mouse'}));
    });
    await frame(page);
    if(await page.evaluate(()=>window.rootMutations)!==0)throw Error('Hover rebuilt timeline SVG');
    await page.evaluate(()=>window.testObserver.disconnect());
    if(await page.locator('#chart .arc-hover-name[hidden]').count())throw Error('Hover name not revealed');
    await page.evaluate(()=>{
      const chart=document.querySelector('#chart');window.detachedPaints=0;
      window.detachedObserver=new MutationObserver(records=>{window.detachedPaints+=records.length;});
      window.detachedObserver.observe(chart,{childList:true});
      chart.querySelector('.arc').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
      location.hash='#/bible/43/3';
    });
    await page.locator('#text .vrow').first().waitFor();await page.waitForTimeout(250);
    if(await page.evaluate(()=>window.detachedPaints)!==0)throw Error('Timeline kept painting after route exit');
    await page.evaluate(()=>window.detachedObserver.disconnect());
    await page.goto('http://127.0.0.1:8765/#/study/theo/1');
    await page.locator('#back:not([hidden])').waitFor();
    const back=await page.locator('#back').boundingBox(),palette=await page.locator('#theme-toggle').boundingBox();
    if(back.x+back.width<palette.x+palette.width-1)throw Error('Back is not aligned right on '+name);
    if(await page.locator('[data-mark],[data-note],[data-savenote],a[href="#/notes"]').count())throw Error('Personal controls returned');
    await page.screenshot({path:'screenshots/'+name+'-lesson.png'});
    await page.goto('http://127.0.0.1:8765/#/bible/43/3');
    await page.locator('#text .vrow').first().waitFor();await page.evaluate(()=>navigator.serviceWorker.ready);
    await page.context().setOffline(true);await page.reload();await page.locator('#text .vrow').first().waitFor();
    await page.screenshot({path:'screenshots/'+name+'-offline.png'});
    await page.context().setOffline(false);
    await page.goto('http://127.0.0.1:8765/#/time');await page.locator('#chart').waitFor();
    for(const lang of ['tl','ceb','en']){await page.locator('[data-lang="'+lang+'"]').click();await page.locator('.connection-categories input').first().waitFor();}
    await page.close();
  }
  const file=await browser.newPage();await file.goto(pathToFileURL(process.cwd()+'/index.html').href+'#/time');await file.locator('#chart .arc').first().waitFor();await file.close();
  const preview=await browser.newPage({viewport:{width:1080,height:750}});
  const files=['desktop-olive.png','phone-group.png','desktop-group.png','desktop-classic.png','desktop-navy.png','desktop-white.png'];
  const cards=await Promise.all(files.map(async file=>'<figure style="margin:4px"><figcaption>'+file+'</figcaption><img style="width:350px;height:325px;object-fit:contain;object-position:top" src="data:image/png;base64,'+(await fs.readFile('screenshots/'+file)).toString('base64')+'"></figure>'));
  await preview.setContent('<body style="margin:0;background:#ddd;font:14px sans-serif;display:grid;grid-template-columns:repeat(3,360px)">'+cards.join('')+'</body>');
  await preview.locator('img').evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
  const jpg=await preview.screenshot({type:'jpeg',quality:55,path:'screenshots/preview.jpg'});console.log('SCREENSHOT_PREVIEW:'+jpg.toString('base64'));
  await preview.close();
  if(errors.length)throw Error(errors.join('\n'));
}finally{await browser.close();}
