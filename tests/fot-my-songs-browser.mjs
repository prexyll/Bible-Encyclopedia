// My Songs: a song in any language, without a number, with every kind of section, added in Hymnal and in Presentation,
// without a password or a connection. It is kept after the browser is closed, and makes its own slides.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {chromium,fileURL,launchOptions} from './browser-support.mjs';

const app=fileURL(path.resolve('.')),out=process.env.SHOTS||'';
const ILOCANO='Ti Kantak\n\nVerse 1\nUmuna a linia\nMaikadua a linia\n\nChorus\nAgkantaka\n\nBridge\nRangtay\n\nRefrain\nUliten\n\n[Response]\nSungbat\n\nChorus\n\nEnding\nAmen';
const ARABIC='ترنيمة جديدة\n\n1. السطر الأول\nالسطر الثاني\n\nChorus:\nهللويا';
for(const [name,width,height] of [['desktop',1280,850],['portrait',390,844],['landscape',844,390]]){
  const home=fs.mkdtempSync(path.join(os.tmpdir(),'fot-songs-')),errors=[];
  const open=async()=>{const c=await chromium.launchPersistentContext(home,{...launchOptions,viewport:{width,height},offline:true}),p=c.pages()[0]||await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());return [c,p];};
  const button=(p,label)=>p.getByRole('button',{name:label,exact:true});
  let [context,page]=await open();
  const form=()=>page.locator('.fot-hymn-dialog');
  try{
    await page.goto(app+'#/hymnal');await page.getByRole('tab',{name:'My Songs'}).click();
    assert.match(await page.locator('.fot-hymnal').innerText(),/in any language.*free and need no password/s);
    await button(page,'+ Add Song').click();
    await form().getByLabel('Paste the whole song here').fill(ILOCANO);
    await form().locator('.fot-hymn-edit').nth(6).waitFor();
    assert.equal(await form().getByLabel('Number (optional)').inputValue(),'');
    await form().getByLabel('Language').fill('Ilocano');
    // A section of its own can also be added and named by hand.
    await button(page,'+ Custom section').click();
    await form().getByLabel('Name of section 8').fill('Last prayer');await form().locator('textarea').last().fill('Kararag');
    if(out)await page.screenshot({path:`${out}/${name}-add-song.png`});
    assert.ok(await form().evaluate(d=>d.scrollWidth-d.clientWidth)<=1,'Add Song is too wide on '+name);
    await button(page,'Save to My Songs').click();await form().waitFor({state:'hidden'});
    const heads=['Verse 1','Chorus','Bridge','Refrain','Response','Chorus','Ending','Last prayer'];
    assert.deepEqual(await page.locator('.fot-hymn-part h3').allTextContents(),heads);
    assert.equal(await page.locator('.fot-hymn-words').getAttribute('lang'),'ilo');
    await button(page,'Back to song list').click();
    assert.match(await page.locator('.fot-hymn-row').innerText(),/Ti Kantak[\s\S]*Ilocano/);

    // A language the app has no name for is kept as typed, and added from Presentation.
    await page.evaluate(()=>{location.hash='#/control';});await page.locator('.fot-cc').waitFor();await page.getByRole('tab',{name:'Hymnal'}).click();
    await button(page,'+ Add Song').click();
    await form().getByLabel('Paste the whole song here').fill(ARABIC);await form().locator('.fot-hymn-edit').nth(1).waitFor();
    await form().getByLabel('Language').fill('Ivatan');
    await button(page,'Save and Add to Presentation Schedule').click();await form().waitFor({state:'hidden'});
    assert.match(await page.locator('.fot-cc').innerText(),/Song · Ivatan/);
    const contentLanguage=await page.locator('.fot-lang select').inputValue();
    await page.getByRole('button',{name:/ترنيمة جديدة[\s\S]*Ivatan/}).first().click();
    assert.equal(await page.locator('.fot-lang select').inputValue(),contentLanguage,'a song does not change the content language');
    await page.locator('[title="Next preview slide"]').click();
    const verse=page.locator('.fot-preview .fot-body');
    assert.equal(await verse.textContent(),'السطر الأول\nالسطر الثاني');assert.equal(await verse.evaluate(n=>getComputedStyle(n).direction),'rtl');

    // The slides follow the sections of the song, made by the engine that Presentation already uses.
    const slides=await page.evaluate(async()=>{const song=FOTMySongs.all().find(s=>s.title==='Ti Kantak');return (await FOTContent.build({background:{id:'classic'},...FOTHymnEditor.scheduleItem(song).data},'en',{})).slides.map(s=>[s.heading,s.body]);});
    assert.deepEqual(slides,[['Ti Kantak',''],['Verse 1','Umuna a linia\nMaikadua a linia'],['Chorus','Agkantaka'],['Bridge','Rangtay'],['Refrain','Uliten'],['Response','Sungbat'],['Chorus','Agkantaka'],['Ending','Amen'],['Last prayer','Kararag']]);

    // Closed and opened again, still offline: both songs are there, and no activation was ever asked.
    await context.close();[context,page]=await open();
    await page.goto(app+'#/hymnal');await page.getByRole('tab',{name:'My Songs'}).click();
    await page.waitForFunction(()=>document.querySelector('.fot-hymn-count')?.textContent==='2 songs');
    assert.equal(await page.locator('.fot-hymn-activate').count(),0);
    await page.locator('.fot-hymn-row',{hasText:'ترنيمة'}).click();await button(page,'Edit Song').click();
    assert.equal(await form().getByLabel('Language').inputValue(),'Ivatan');
    await form().getByLabel('Song title').fill('New name');await button(page,'Save to My Songs').click();await form().waitFor({state:'hidden'});
    assert.match(await page.locator('.fot-hymn-reader h2').innerText(),/^New name$/);
    await button(page,'Present Now').click();await page.locator('.fot-stage .fot-heading',{hasText:'New name'}).first().waitFor();
    assert.deepEqual(errors,[]);
  }finally{await context.close();fs.rmSync(home,{recursive:true,force:true});}
}
console.log('PASS My Songs: any language, no number, every section, from Hymnal and Presentation, its own slides, kept after a restart, no password');
