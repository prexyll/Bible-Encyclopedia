// Opens the Bible Study Notes from file:// with the network off, on desktop and both phone orientations.
import {chromium,launchOptions} from './browser-support.mjs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const base=pathToFileURL((process.env.APP_ROOT||process.cwd())+'/index.html').href,out=process.env.NOTES_SCREENSHOTS,browser=await chromium.launch(launchOptions),results=[];
const GROUPS=[['law',7],['history',2],['wisdom',6],['major',3],['gospels',11],['acts',3],['paul',23],['general',14],['revelation',1]];
const SUBJECTS=[['Salvation',16],['Christ’s Ministry',10],['Church Doctrine',8],['Prophecy',6],['Family',1],['Prayer',5],['Christian Living',40],['Bible Interpretation',8]];
try{for(const [name,width,height] of [['desktop',1440,1000],['portrait',390,844],['landscape',844,390]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:name!=='desktop',hasTouch:name!=='desktop',offline:true}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const shot=async n=>{if(out){await page.waitForTimeout(3000);await page.screenshot({path:`${out}/${name}-${n}.png`});}},fits=async what=>assert.ok(await page.evaluate(()=>{const v=document.querySelector('#view');return v.scrollWidth-v.clientWidth;})<=1,`${what} is too wide on ${name}`);
  // Study > Lessons > Bible Study Notes
  await page.goto(base+'#/study');assert.equal(await page.locator('#view a[href*="study/notes"]').count(),0,'one entry, inside Lessons');
  await page.locator('#view a[href="#/study/lesson"]').click();await page.locator('#lesson-notes li').nth(9).waitFor();
  assert.equal((await page.locator('#lesson-notes li span').allTextContents()).slice(1).reduce((a,x)=>a+parseInt(x),0),70);await fits('Lessons');await shot('lessons');
  await page.locator('#lf').fill('widow');assert.equal(await page.locator('#lesson-notes li:visible').count(),1);await page.locator('#lf').fill('');
  await page.locator('#lesson-notes a[href="#/study/lesson/bible-notes"]').last().click();await page.getByText('Showing 1–20 of 70 notes').waitFor();await fits('List');await shot('list');
  // Every approved note is listed once, in every order.
  for(const order of ['bible','topic','asc','desc']){await page.locator('#bn-sort').selectOption(order);const seen=[];for(;;){seen.push(...await page.locator('#bn-results .rowb').evaluateAll(a=>a.map(x=>x.hash)));const next=page.locator('#bn-pages [data-page="1"]');if(await next.isDisabled())break;await next.click();}
    assert.equal(seen.length,70);assert.equal(new Set(seen).size,70);if(order==='asc'){const t=await page.evaluate(()=>PASSAGE_NOTES.filter(n=>n.sources?.length).map(n=>n.title).sort((a,b)=>a.localeCompare(b)).at(-1));assert.equal(await page.locator('#bn-results .rowb b').last().innerText(),t);}}
  await page.locator('#bn-sort').selectOption('bible');await page.locator('#bn-book').selectOption({label:'Psalms'});await page.getByText('of 4 notes').waitFor();await page.locator('#bn-book').selectOption('');
  await page.locator('#bn-topic').selectOption('Prayer');await page.getByText('of 4 notes').waitFor();await page.locator('#bn-search').fill('daniel');await page.getByText('of 1 note').waitFor();
  // Book group, subject and reference search work together with the other filters.
  await page.locator('#bn-search').fill('');await page.locator('#bn-topic').selectOption('');
  for(const [value,total] of GROUPS){await page.locator('#bn-part').selectOption(value);await page.getByText(new RegExp(`of ${total} notes?$`)).waitFor();await fits('group '+value);}
  await page.locator('#bn-part').selectOption('');
  for(const [value,total] of SUBJECTS){await page.locator('#bn-subject').selectOption({label:value});await page.getByText(new RegExp(`of ${total} notes?$`)).waitFor();}
  await page.locator('#bn-subject').selectOption('');
  await page.locator('#bn-search').fill('Romans 4:7');await page.getByText(/of \d+ notes?$/).waitFor();assert.ok((await page.locator('#bn-results .rowb').evaluateAll(a=>a.map(x=>x.hash.split('/').at(-1)))).includes('imputation'),'finds a verse inside a range');await shot('reference');
  await page.locator('#bn-search').fill('daniel');await page.locator('#bn-topic').selectOption('Prayer');await page.getByText('of 1 note').waitFor();
  await page.locator('#bn-results .rowb').click();await page.getByRole('heading',{level:1,name:'Daniel\'s steadfast prayer'}).waitFor();
  await page.locator('#back').click();await page.getByText('of 1 note').waitFor();assert.equal(await page.locator('#bn-search').inputValue(),'daniel','Back keeps the search');
  // Older links stay alive and no page asks for a file.
  for(const old of ['#/study/notes','#/study/notes/345','#/study/notes/gospels','#/study/lesson/bible-notes/none','#/study/lesson/bible-notes/prophets','#/study/lesson/bible-notes/letters']){await page.goto(base+old);await page.waitForFunction(()=>location.hash==='#/study/lesson/bible-notes');assert.equal(await page.locator('input[type=file]').count(),0);}
  for(const [value,total] of GROUPS){await page.goto(base+'#/study/lesson/bible-notes/'+value);await page.waitForFunction(n=>document.querySelectorAll('#view .rowb').length===n,total);await fits(value);await shot('group-'+value);}
  await page.goto(base+'#/study/lesson/bible-notes');await page.locator('#bn-count').waitFor();await shot('home');
  // Every note opens with its full KJV passages, and the Bible shows it at its verse.
  const notes=await page.evaluate(()=>PASSAGE_NOTES.map(n=>({id:n.id,title:n.title,primary:n.primary,refs:[n.primary,...n.related].map(x=>refData(parseRef(x))),at:parseRef(n.primary),approved:!!n.sources?.length})));
  for(const n of notes.filter(n=>n.approved||name==='desktop')){
    await page.evaluate(h=>{location.hash=h;},'#/study/lesson/bible-notes/'+n.id);await page.waitForFunction(t=>document.querySelector('#view h1')?.textContent===t,n.title);
    assert.deepEqual(await page.locator('#view .quote > a[data-ref]').evaluateAll(a=>a.map(x=>x.dataset.ref)),n.refs,n.id);
    await page.waitForFunction(()=>[...document.querySelectorAll('#view .quote [data-verse]')].every(x=>x.textContent.trim().length>20));
    await fits(n.id);
  }
  if(name==='desktop')for(const n of notes){await page.evaluate(a=>versePanelNow({...a,c2:a.c,v2:a.v}),n.at);await page.locator('#panel').getByRole('heading',{name:n.title,exact:true}).waitFor();}
  const psalm=await page.evaluate(async()=>{const vs=await verses(parseRef('Psalm 73:1-28'),'KJV',200);return vs.length;});assert.equal(psalm,28);
  // Bible reader: chapter button, verse panel, full note, and Back.
  await page.goto(base+'#/bible/42/15');await page.locator('#text .vrow').first().waitFor();const chapter=page.getByRole('button',{name:'Bible Study Notes (1)'});await chapter.waitFor();await shot('bible');await chapter.click();
  const panel=page.locator('#panel');await panel.getByRole('link',{name:'The returning son'}).waitFor();await page.locator('#pclose').click();
  await page.locator('#v17').click();await panel.getByRole('link',{name:'The returning son'}).waitFor();await panel.getByText('Treasury of Scripture Knowledge').waitFor();await panel.getByText("KJV+ Strong's").first().waitFor();assert.equal(await panel.getByRole('heading',{name:/^Bible Study Notes/}).count(),1);await shot('verse');
  await panel.getByRole('link',{name:'The returning son'}).click();await page.getByRole('heading',{level:1,name:'The returning son'}).waitFor();await shot('note');
  await page.locator('#view .quote a[data-ref]').first().click();await panel.getByRole('heading',{level:2,name:'Luke 15:17-24'}).waitFor();
  await page.goto(base+'#/bible/44/20');await page.locator('#v28').click();await panel.getByText('Notes on other passages that use this verse:').waitFor();await panel.getByRole('link',{name:'The price of redemption'}).waitFor();
  await page.goto(base+'#/bible/31/1');await page.locator('#v1').waitFor();assert.equal(await page.getByRole('button',{name:/^Bible Study Notes/}).count(),0,'no empty button');
  if(name==='desktop'){ // Teaching Mode and Presentation Mode read a note like every lesson.
    await page.goto(base+'#/study/lesson/bible-notes/prodigal-return');await page.locator('#present-launch').click();await page.waitForTimeout(1200);await shot('presentation');
    assert.ok(await page.evaluate(()=>document.body.classList.contains('presenting')));for(let i=0;i<3;i++)await page.keyboard.press('ArrowRight');await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.body.classList.contains('presenting'));
    await page.locator('#teach-enter').click();await page.waitForFunction(()=>document.body.classList.contains('teaching'));await shot('teaching');assert.match(await page.locator('#view h1').innerText(),/The returning son/);
    for(const list of ['','/paul']){await page.goto(base+'#/study/lesson/bible-notes'+list);await page.locator('#view h1').waitFor();await page.waitForTimeout(300);assert.equal(await page.locator('#present-launch:visible').count(),0,'a list has no slides');}
  }
  assert.deepEqual(errors,[]);results.push(name);await context.close();
}}finally{await browser.close();}
console.log('PASS '+results.join(', '));
