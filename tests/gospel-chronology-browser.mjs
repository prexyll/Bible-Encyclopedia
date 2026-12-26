// Run: node tests/gospel-chronology-browser.mjs   (needs Playwright, like the other browser tests)
// Checks the Gospel chronology page on a computer and phones, offline, with maps, Teaching Mode and Presentation Mode.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium,root,output,fileURL,serve,launchOptions} from './browser-support.mjs';

const browser=await chromium.launch(launchOptions),errors=[],done={push:x=>console.log('PASS '+x+' ['+Math.round(process.uptime())+'s]')};
await fs.mkdir(output,{recursive:true});
const watch=page=>{page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});return page;};
const shot=(page,name)=>page.screenshot({path:path.join(output,'gospel-'+name+'.png')});
const openGospel=async(page,base)=>{const from=page.url().split('#')[1];await page.goto(base+'#/gospel');
 // This hung once with other tests running, cause not yet known. If it does again, say what was on screen.
 await page.locator('.gospel-period').first().waitFor().catch(async e=>{const seen=await page.evaluate(()=>({hash:location.hash,page:document.body.dataset.view,text:document.querySelector('#view').innerText.slice(0,200)})).catch(()=>null);
  throw Error(`the Gospel page did not appear after #${from}: ${JSON.stringify(seen)}; page errors ${JSON.stringify(errors)}\n${e.message}`);});};
const noSideScroll=async(page,where)=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),where+' scrolls sideways');
const closePanel=page=>page.evaluate(()=>closePanel());
try{
 // ---------- computer, opened straight from the folder (file://) ----------
 const page=watch(await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'}));
 // The panel fades in; wait for that to finish before a picture.
 const settle=p=>p.waitForTimeout(700);
 const local=fileURL(root);
 await openGospel(page,local);
 const list=await page.evaluate(()=>({
  cards:[...document.querySelectorAll('.gospel-event')].map(c=>Number(c.dataset.id)),
  periods:[...document.querySelectorAll('.gospel-period>h2')].map(h=>h.textContent),
  groups:document.querySelectorAll('.gospel-group').length,markers:document.querySelectorAll('.gospel-marker').length}));
 assert.equal(list.cards.length,320);
 assert.deepEqual([...list.cards].sort((a,b)=>a-b),Array.from({length:320},(_,i)=>i+1),'every number is on the page once');
 assert.equal(list.periods.length,8);assert.equal(list.groups,52);assert.equal(list.markers,5);
 await noSideScroll(page,'computer list');await shot(page,'desktop-list');
 done.push('computer: 320 events (1-304 and 305-320), 8 periods, 52 groups, 5 markers');

 // Every event opens, with its reason and its passages.
 const panels=await page.evaluate(()=>{
  const bad=[];
  for(let i=0;i<GOSPEL_HARMONY.length;i++){
   gospelEventPanel(i);
   const body=document.getElementById('pbody');
   if(!body.querySelector('.gospel-context .gospel-badge')||!body.querySelector('.gospel-passage')||!body.querySelector('h2').textContent.startsWith((i+1)+'. ')||
     /Chronological order is approximate|Chronology or interpretation note/.test(body.textContent))bad.push(i+1);
  }
  closePanel();return bad;
 });
 assert.deepEqual(panels,[],'panels missing content');
 // Next walks the whole history in reading order.
 await page.locator('[data-gospel-event="0"]').click();
 const walk=await page.evaluate(()=>{
  const seen=[];
  for(;;){
   seen.push(parseInt(document.querySelector('#pbody h2.gospel-sticky-title').textContent,10));
   const next=document.querySelector('#gospel-next-event');
   if(next.disabled||seen.length>400)break;next.click();
  }
  return {seen,order:gospelOrder().map(i=>i+1)};
 });
 assert.deepEqual(walk.seen,walk.order);assert.equal(walk.seen.length,320);assert.equal(walk.seen.at(-1),304);
 await page.locator('#gospel-prev-event').click();
 assert.match(await page.locator('#pbody h2.gospel-sticky-title').innerText(),/^303\./);
 await closePanel(page);
 done.push('computer: all 320 panels open; Next goes through all of them in reading order and ends at the ascension');

 // Search, threads, uncertain filter, period jump, marker buttons.
 const count=()=>page.locator('.gospel-event:visible').count();
 await page.locator('#gospel-filter').fill('Cana');assert.ok(await count()>0&&await count()<10);
 await page.locator('#gospel-filter').fill('153');assert.ok((await page.locator('.gospel-event:visible').allInnerTexts()).some(t=>t.startsWith('153.')));
 await page.locator('#gospel-filter').fill('');
 await page.locator('#gospel-thread').selectOption('0');assert.equal(await count(),16);
 assert.match(await page.locator('.gospel-event:visible').first().innerText(),/^17\./);
 await page.locator('#gospel-thread').selectOption('');
 await page.locator('#gospel-uncertain').check();const unsure=await count();
 assert.equal(unsure,await page.evaluate(()=>Object.values(GOSPEL_CHRONOLOGY.events).filter(e=>e.c==='U').length));
 assert.equal(await page.locator('.gospel-marker:visible').count(),0);
 await page.locator('#gospel-uncertain').uncheck();assert.equal(await count(),320);
 await page.locator('[data-gospel-period="5"]').click();
 await page.waitForFunction(()=>Math.abs(document.querySelector('#gospel-period-5').getBoundingClientRect().top)<200);
 await page.locator('.gospel-marker [data-gospel-goto="128"]').first().click();
 assert.match(await page.locator('#pbody h2.gospel-sticky-title').innerText(),/^129\./);
 await closePanel(page);
 done.push('computer: search, thread filter, uncertain filter ('+unsure+'), period jump and marker buttons work');

 await page.locator('[data-gospel-event="318"]').click();
 await page.locator('#pbody .gospel-passage [data-verse] .vs').first().waitFor();
 await settle(page);await shot(page,'desktop-panel');await closePanel(page);
 await page.locator('[data-gospel-event="185"]').click();
 await page.locator('#pbody .gospel-added [data-verse] .vs').first().waitFor();
 assert.match(await page.locator('#pbody .gospel-added').innerText(),/Luke 11:1-4/);
 await closePanel(page);

 // ---------- Bible Map: every link from the page ----------
 const links=await page.evaluate(()=>GOSPEL_HARMONY.flatMap((event,i)=>{
  const out=[],direct=gospelMapRoute(event[0]),added=GOSPEL_CHRONOLOGY.events[i+1].map;
  if(direct)out.push({id:i+1,route:direct,button:'Show this event on Bible Map'});
  if(added)out.push({id:i+1,route:added[0],title:added[1]});
  return out;
 }));
 assert.ok(links.some(l=>l.id===12&&l.route==='#/map/bible/34'),'Flight into Egypt link');
 const flight=links.find(l=>l.id===12);
 await page.locator('[data-gospel-event="11"]').click();
 await page.locator('#pbody a[href="'+flight.route+'"]').click();
 await page.waitForFunction(()=>location.hash==='#/map/bible/34'&&/The family flees to Egypt/.test(document.querySelector('#view').innerText));
 await shot(page,'map-egypt');
 const routes=[...new Map(links.map(l=>[l.route,l])).values()];
 for(const link of routes){
  await page.goto(local+link.route);
  const title=link.title||await page.evaluate(route=>MAP_EVENTS[Number(route.split('/').pop())-1].t,link.route);
  await page.waitForFunction(t=>document.querySelector('#view').innerText.includes(t),title,{timeout:8000}).catch(()=>assert.fail(link.route+' does not show "'+title+'"'));
 }
 const linked=new Set(links.map(l=>l.id)).size;
 done.push('maps: '+linked+' events link to a map (was 11); '+routes.length+' different map pages opened and showed the right title; Flight into Egypt works');

 // ---------- Teaching Mode ----------
 await openGospel(page,local);
 await page.locator('#teach-enter').click();
 await page.waitForFunction(()=>document.body.classList.contains('teaching'));
 await page.locator('[data-gospel-event="16"]').click();
 await page.locator('#pbody .gospel-context').waitFor();
 await page.locator('#pbody .gospel-passage [data-verse] .vs').first().waitFor();
 await settle(page);await shot(page,'teaching-mode');
 await page.locator('#gospel-next-event').click();
 assert.match(await page.locator('#pbody h2.gospel-sticky-title').innerText(),/^18\./);
 await page.locator('#pbody .gospel-passage [data-verse] .vs').first().click();
 await page.locator('#pbody').waitFor();
 done.push('Teaching Mode: event panel, reason, passages, Next and verse click work');
 await page.close();

 // ---------- Presentation Mode ----------
 const show=watch(await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'}));
 await openGospel(show,local);
 const paper=show.locator('#presentation-paper'),next=show.locator('[data-present-next]');
 const present=async id=>{
  await show.locator('[data-gospel-event="'+(id-1)+'"]').click();
  await show.locator('#gospel-present-event').click();
  await show.waitForFunction(()=>/^\d+ \/ \d+$/.test(document.querySelector('#presentation-count')?.textContent||''));
  const slides=[await paper.innerText()];
  while(await next.isEnabled()){await next.click();slides.push(await paper.innerText());assert.ok(slides.length<400);}
  return slides;
 };
 const slides=await present(186);
 assert.match(slides[0],/186\./);
 assert.ok(slides.some(s=>s.includes('Why it is here')),'the reason slide');
 assert.ok(slides.some(s=>/Luke 11:1-4/.test(s)),'the added verses are shown');
 assert.ok(slides.some(s=>/Luke 11:5-8/.test(s)),'the original verses are shown');
 while(!await paper.innerText().then(t=>t.includes('Why it is here')))await show.locator('[data-present-prev]').click();
 await shot(show,'presentation');
 await show.locator('[data-present-close]').click();await closePanel(show);
 const newer=await present(319);assert.match(newer[0],/319\./);assert.ok(newer.length>3);
 await show.locator('[data-present-close]').click();
 done.push('Presentation Mode: title, explanation, "Why it is here" and all passages, for an old and a new event');
 await show.close();

 // ---------- Fresh load from the Study menu address, and the three languages ----------
 const fresh=watch(await browser.newPage({viewport:{width:1366,height:768}}));
 await fresh.goto(local+'#/study/gospel');await fresh.locator('.gospel-period').first().waitFor();
 assert.equal(await fresh.locator('.gospel-event').count(),320);
 for(const lang of ['TL','CEB','EN']){
  await fresh.locator('#langs [data-lang="'+lang.toLowerCase()+'"]').click();
  await fresh.locator('.gospel-period').first().waitFor();
  assert.equal(await fresh.locator('.gospel-event').count(),320,lang);
  await fresh.locator('[data-gospel-event="0"]').click();
  await fresh.locator('#pbody .gospel-passage [data-verse] .vs').first().waitFor();
  await closePanel(fresh);
 }
 await fresh.close();
 done.push('fresh load of #/study/gospel; EN, TL and CEB show all 320 events with their passages');

 // ---------- Phones ----------
 for(const [name,size] of [['phone',{width:390,height:844}],['phone-landscape',{width:844,height:390}],['small-phone',{width:320,height:640}]]){
  const context=await browser.newContext({viewport:size,isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const phone=watch(await context.newPage());
  await openGospel(phone,local);await noSideScroll(phone,name+' list');await shot(phone,name+'-list');
  await phone.locator('[data-gospel-event="0"]').scrollIntoViewIfNeeded();
  await phone.locator('[data-gospel-event="16"]').click();
  await phone.locator('#pbody .gospel-context').waitFor();
  assert.ok(await phone.evaluate(()=>{const b=document.getElementById('pbody');return b.scrollWidth<=b.clientWidth+1;}),name+' panel scrolls sideways');
  await settle(phone);await shot(phone,name+'-panel');
  await context.close();
 }
 done.push('phones 390x844, 844x390 and 320x640: list and panel fit without sideways scrolling');

 // ---------- Offline after one visit (web version with the service worker) ----------
 const server=await serve(root);
 const context=await browser.newContext({viewport:{width:1366,height:768}});
 const web=watch(await context.newPage());
 await web.goto(server.url);
 // The app registers the worker on https only; this local test server is http, so register it here the same way.
 await web.evaluate(async()=>{await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;});
 await web.reload();await web.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await server.close();await context.setOffline(true);
 // Bible books are saved when first opened; the chronology and the maps must work with no connection at once.
 assert.equal(await web.evaluate(()=>fetch('not-saved-'+Date.now()).then(r=>r.status,()=>'offline')),'offline','the server is really gone');
 await web.goto(server.url+'#/gospel');await web.reload();
 await web.locator('.gospel-period').first().waitFor();
 assert.equal(await web.locator('.gospel-event').count(),320);
 await web.locator('[data-gospel-event="11"]').click();await web.locator('#pbody .gospel-context').waitFor();
 await web.locator('#pbody a[href="#/map/bible/34"]').click();
 await web.waitForFunction(()=>/The family flees to Egypt/.test(document.querySelector('#view').innerText));
 await context.close();
 done.push('offline: after one visit, the page, an event and its map open with the server stopped');

 assert.deepEqual(errors.filter(e=>!/ERR_INTERNET_DISCONNECTED|ERR_CONNECTION_REFUSED|Failed to load resource/.test(e)),[],'page errors');
 console.log('ALL PASSED');
}finally{await browser.close();}
