// The Master Lesson Editor: a new lesson, its translation, every kind of lesson in every view, and small screens.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {startPanel,signIn,go,shot,preview,VIEWS,chromium,launchOptions} from './admin-support.mjs';
const info=await startPanel(),browser=await chromium.launch(launchOptions);
const data=name=>fs.readFileSync(path.join(info.site,'data',name),'utf8');
const field=(page,place)=>page.locator(`[data-path="${place}"]`).first();
const typed=async(page,place,text)=>{const box=field(page,place).locator('[contenteditable]').first();await box.click();await page.keyboard.press('Control+End');await page.keyboard.type(text);};
const read=s=>{const g={};new Function('globalThis',s.replace(/\bconst (LESSONS)\b/,'globalThis.$1')+'\n')(g);return g.LESSONS;};
try{
  const third=await signIn(browser,info,{first:true}),a=read(data('lessons.js'));
  // A new lesson, its Tagalog words, and deleting it.
  await go(third,'#/lessons/lesson/new');await third.locator('.le-view[data-shown]').waitFor();
  await field(third,'1').locator('input').fill('A lesson made by the test');await typed(third,'7','The introduction.');await field(third,'8.0.0').locator('input').fill('First point');await typed(third,'8.0.1','The first words.');
  const ref=field(third,'8.0.2').getByLabel('Add a Bible verse');await ref.fill('John 3:16; Romans 5:8');await ref.press('Enter');await third.getByRole('button',{name:'Romans 5:8',exact:true}).waitFor();
  for(const name of Object.keys(VIEWS))assert.match(await preview(third,name),/A lesson made by the test/,name);
  await third.getByRole('button',{name:'Save',exact:true}).click();await third.waitForURL(/lesson\/\d+$/);const id=third.url().split('/').pop();assert.ok(!a.some(x=>x[0]===Number(id)),'a number that no lesson has');
  await third.locator('.le-view[data-shown]').waitFor();await third.getByRole('group',{name:'Language of the lesson'}).getByText('Tagalog').click();await third.locator('.le-local .le-view[data-shown]').waitFor();
  assert.equal(await third.getByRole('button',{name:/Teaching point/}).count(),0,'the parts are those of the English lesson');await third.getByText('English').first().waitFor();
  await field(third,'1').locator('input').fill('Aralin ng pagsubok');await field(third,'8.0.0').locator('input').fill('Unang punto');await third.getByLabel('State of the translation').selectOption('reviewed');
  for(const name of Object.keys(VIEWS))assert.match(await preview(third,name),/Aralin ng pagsubok/,name);await shot(third,'tagalog');
  await third.getByRole('button',{name:'Save',exact:true}).click();await third.getByText(/Saved at .* in the master/).waitFor();assert.match(data('lessons.tl.js'),/Aralin ng pagsubok/);
  await go(third,'#/lessons/lesson/'+id);await third.locator('.le:not(.le-local) .le-view[data-shown]').waitFor();await third.getByRole('button',{name:'Delete',exact:true}).click();await third.getByRole('dialog').getByRole('button',{name:'Delete'}).click();await third.getByText(/Deleted\. You can put it back/).waitFor();
  assert.deepEqual(read(data('lessons.js')),a);

  // Every kind of lesson opens, and every view of it is drawn by the app.
  const kinds=JSON.parse(fs.readFileSync('admin/lesson-kinds.json','utf8')),names=Object.keys(kinds).filter(k=>k!=='lesson');
  const lanes=await Promise.all([signIn(browser,info),signIn(browser,info),third]);
  await Promise.all(lanes.map(async lane=>{for(let kind;kind=names.shift();){
    await go(lane,kind==='hymn'?'#/hymns':'#/lessons');if(kind!=='hymn')await lane.getByLabel('Kind of lesson').selectOption(kind);
    await lane.locator('.rows:not(.viewbox *) a.row').first().click();await lane.locator('.le-view[data-shown]').waitFor();
    const title=await lane.locator('.le-name h1').innerText(),views=(await lane.getByRole('group',{name:'Preview',exact:true}).getByRole('button').allInnerTexts()).map(x=>x.trim());
    // A hymn has no Teaching view; a study note without sources has no slides in the app.
    assert.deepEqual(views,Object.keys(VIEWS).filter(v=>!(kind==='hymn'&&v==='Teaching')&&!(kind==='note'&&v==='Presentation')),kind);
    for(const name of views){const words=await preview(lane,name),plain=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();assert.ok(plain(words).includes(plain(title)),`${kind}, ${name}: ${title}\n${words.slice(0,400)}`);}
    assert.equal(await lane.getByRole('button',{name:'Save',exact:true}).isDisabled(),true,kind+': opening a lesson changes nothing');
  }}));

  // Phone, upright and lying down, and a light theme: nothing is wider than the screen.
  for(const viewport of [{width:390,height:844},{width:844,height:390},{width:1024,height:768}]){
    await third.setViewportSize(viewport);
    for(const hash of ['#/lessons','#/lessons/lesson/5','#/publish','#/history','#/backup','#/settings']){await go(third,hash);await third.locator('#main h1').first().waitFor();await third.waitForTimeout(150);await shot(third,`w${viewport.width}-${hash.split('/')[1]}${hash.split('/')[3]||''}`);
      assert.ok(await third.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('#main').scrollWidth<=innerWidth+1),`${hash} at ${viewport.width}`);}
  }
  console.log('PASS: a new lesson, translations, every kind of lesson in every view, small screens');
}finally{await browser.close();info.stop();}
