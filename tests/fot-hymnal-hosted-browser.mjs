// The Cebuano hymnal on the website: the locked file is fetched only when it is needed; an update of the app, a revoked
// password, changed keys, an end date, and cleared browser data. Made-up hymns only.
import assert from 'node:assert/strict';
import {chromium,root,launchOptions,serve} from './browser-support.mjs';
import {createRequire} from 'node:module';
import {lockedHymnal,machineId,activate,HymnalKeys,ASSET} from './hymnal-support.mjs';
const host=await serve(root),browser=await chromium.launch(launchOptions),hymnal=await lockedHymnal();
const FOTActivation=createRequire(import.meta.url)('../js/fot-activation.js');
const errors=[];
async function device(){
  const context=await browser.newContext({viewport:{width:1366,height:768},serviceWorkers:'block'}),page=await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  const d={context,page,asked:0,open:async(hash='#/hymnal')=>{await page.goto('about:blank');await page.goto(host.url+'index.html'+hash);await page.locator('.fot-hymnal, .fot-cc').waitFor();},
    tab:name=>page.getByRole('tab',{name,exact:true}).click(),count:n=>page.waitForFunction(x=>document.querySelector('.fot-hymn-count')?.textContent===x+' hymns',n)};
  context.on('request',r=>{if(r.url().includes(ASSET))d.asked++;});
  await hymnal.serveTo(context);
  return d;
}
const closed=async(d,message)=>{await d.open();await d.tab('Bisaya (Cebuano)');await d.page.locator('.fot-hymn-activate [role=alert]',{hasText:message}).waitFor();assert.equal(await d.page.locator('.fot-hymn-row').count(),0);};
const republish=async change=>{Object.assign(hymnal,change);hymnal.file=HymnalKeys.file(hymnal.pack);};
try{
  const a=await device(),b=await device(),c=await device();
  await a.open();await a.count(292);
  assert.equal(a.asked,0,'the locked hymnal is not downloaded by someone who has no password');
  await activate(a.page,hymnal);assert.equal(a.asked,1);
  await a.tab('All Hymns');await a.count(546);
  for(const d of [b,c])await d.open();
  await activate(b.page,hymnal);

  // A password with an end date works until that day and is refused after it.
  await c.tab('Bisaya (Cebuano)');
  const late=await hymnal.password(await machineId(c.page),{expires:'2020-01-31',today:FOTActivation.parts.day(new Date('2020-01-01'))});
  await c.page.getByLabel('Activation password',{exact:true}).fill(late);await c.page.getByRole('button',{name:'Activate the Cebuano Hymnal',exact:true}).click();
  await c.page.locator('.fot-hymn-activate [role=alert]',{hasText:/2020-01-31|ended/}).waitFor();

  // The administrator corrects a hymn and publishes: nobody is asked for anything.
  const words=hymnal.records.map(r=>r.number==='7'?{...r,title:'Corrected hymn'}:r);
  await republish({pack:await HymnalKeys.lock(hymnal.keys,words)});
  await a.open();await a.count(546);
  await a.page.getByLabel('Search hymns',{exact:true}).fill('Corrected hymn');assert.equal(await a.page.locator('.fot-hymn-row').count(),1);

  // B is revoked and the hymnal gets new keys. A stays open by itself; B is closed when it receives the update.
  const serials=await Promise.all([a,b].map(d=>d.page.evaluate(async()=>(await FOTActivation.activation()).serial)));
  const turned=await HymnalKeys.rotate(hymnal.keys,[{id:await a.page.evaluate(async()=>(await FOTActivation.installation()).id)}]);
  await republish({keys:turned.keys,pack:await HymnalKeys.lock(turned.keys,words,{revoked:[serials[1]],renewals:turned.renewals})});
  await a.open();await a.count(546);
  await closed(b,/ended the authorization/);
  await activate(b.page,hymnal);                                // a new password, when the administrator gives one
  await b.open();await b.count(546);

  // The browser's data is cleared: a new installation, so the old password is refused and a new one is needed.
  const id=await a.page.evaluate(async()=>(await FOTActivation.installation()).id),old=await hymnal.password(id);
  await a.page.goto('about:blank');
  const cdp=await a.context.newCDPSession(a.page);await cdp.send('Storage.clearDataForOrigin',{origin:new URL(host.url).origin,storageTypes:'all'});
  await a.open();await a.count(292);await a.tab('Bisaya (Cebuano)');
  assert.notEqual(await machineId(a.page),id);
  await a.page.getByLabel('Activation password',{exact:true}).fill(old);await a.page.getByRole('button',{name:'Activate the Cebuano Hymnal',exact:true}).click();
  await a.page.locator('.fot-hymn-activate [role=alert]',{hasText:/another installation/}).waitFor();
  await activate(a.page,hymnal);
  assert.deepEqual(errors,[]);
  console.log('PASS locked file only on demand; correction reaches activated devices; end date; revoked device closed, others stay open after new keys; cleared browser needs a new password');
}finally{await browser.close();await host.close();}
