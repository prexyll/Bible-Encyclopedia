// The Cebuano hymnal from file:// with no internet: it is in the app, locked. One password opens it, once, on one
// installation: it stays open after the browser is closed, and the same password opens nothing on another installation.
// The words are on the screen and the projector only. Made-up hymns only.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {chromium,fileURL,launchOptions} from './browser-support.mjs';
import {lockedHymnal,appFolder,machineId,activate,keptWords} from './hymnal-support.mjs';

const hymnal=await lockedHymnal(i=>i===1?'First line\nSecond line\n\nNext stanza\nLast line':'PRIVATE-MARKER '+i,i=>i===1?'Local test hymn':'Test hymn '+i);
const app=fileURL(appFolder(hymnal.file)),homes=['a','b'].map(x=>fs.mkdtempSync(path.join(os.tmpdir(),'fot-home-'+x+'-')));
const errors=[];
// One browser installation: its own folder on the disk, closed and opened again like a real one.
const start=async home=>{
  const context=await chromium.launchPersistentContext(home,{...launchOptions,viewport:{width:1366,height:768},offline:true}),page=context.pages()[0]||await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  await page.goto(app+'#/hymnal');await page.locator('.fot-hymn-row').first().waitFor();
  return{context,page,tab:name=>page.getByRole('tab',{name,exact:true}).click(),button:name=>page.getByRole('button',{name,exact:true}),
    listed:async()=>Number((await page.locator('.fot-hymn-count').innerText()).split(' ')[0])};
};
const answer=async(w,password,message)=>{
  await w.page.getByLabel('Activation password',{exact:true}).fill(password);await w.button('Activate the Cebuano Hymnal').click();
  await w.page.locator('.fot-hymn-activate [role=alert]',{hasText:message}).waitFor();
  assert.equal(await w.page.locator('.fot-hymn-row').count(),0,'nothing private is listed: '+message);
};
try{
  // ---------- installation A ----------
  let a=await start(homes[0]);
  const english=await a.listed();
  assert.equal(english,292,'only the English hymns are listed while the Cebuano ones are locked');
  await a.tab('Bisaya (Cebuano)');
  const idA=await machineId(a.page);
  assert.equal(await a.page.locator('input[type=file]:visible').count(),0,'no file is asked for');
  await answer(a,'not a password',/The password has 208 letters/);
  const password=await hymnal.password(idA);
  await answer(a,password.slice(0,-2)+(password.endsWith('0')?'11':'00'),/A letter of the password is wrong/);
  await activate(a.page,hymnal);
  assert.equal(await a.listed(),254);
  await a.page.getByLabel('Search hymns',{exact:true}).fill('Local test');await a.page.locator('.fot-hymn-row').click();
  assert.deepEqual(await a.page.locator('.fot-hymn-part p').allTextContents(),['First line\nSecond line','Next stanza\nLast line']);
  assert.equal(await a.button('Copy to My Hymnal').count(),0,'the protected words are not copied out');
  await a.context.close();

  // ---------- the computer was turned off and on ----------
  a=await start(homes[0]);
  await a.page.waitForFunction(()=>document.querySelector('.fot-hymn-count')?.textContent==='546 hymns');
  await a.tab('Bisaya (Cebuano)');
  assert.equal(await a.page.getByLabel('Activation password',{exact:true}).count(),0,'the password is never asked for again');
  // Presentation opens the same hymns by itself, and starting there asks nothing either.
  await a.page.goto('about:blank');await a.page.goto(app+'#/control');await a.page.locator('.fot-cc').waitFor();
  await a.tab('Hymnal');await a.button('Bisaya (Cebuano)').click();
  await a.page.locator('.fot-result',{hasText:'1 · Local test hymn'}).first().click();
  const body=a.page.locator('.fot-preview .fot-main .fot-body'),next=a.page.locator('[title="Next preview slide"]'),slides=[];
  await a.page.locator('.fot-preview .fot-heading',{hasText:'Local test hymn'}).waitFor();
  while(!await next.isDisabled()){await next.click();slides.push((await body.innerText()).trim());}
  assert.deepEqual(slides,['First line\nSecond line','Next stanza\nLast line']);
  const kept=await keptWords(a.page);
  assert.doesNotMatch(kept,/Local test hymn|First line|PRIVATE-MARKER/,'no hymn words are stored');
  assert.match(kept,/fot-device/,'the activation is');
  assert.equal(await a.page.evaluate(async()=>{const {privateKey}=await FOTActivation.installation();return privateKey.extractable||await crypto.subtle.exportKey('jwk',privateKey).then(()=>true,()=>false);}),false,'the private key cannot be read out');

  // ---------- installation B ----------
  const b=await start(homes[1]);
  await b.tab('Bisaya (Cebuano)');
  const idB=await machineId(b.page);
  assert.notEqual(idB,idA,'every installation has its own Machine ID');
  await answer(b,password,/another installation/);
  await activate(b.page,hymnal);
  assert.equal(await b.listed(),254,'its own password opens it');
  await b.context.close();

  // ---------- giving the activation up, and entering it again ----------
  await a.page.evaluate(()=>{location.hash='#/hymnal';});await a.tab('Bisaya (Cebuano)');
  await a.page.getByText('This device is activated',{exact:true}).click();
  await a.button('Remove the activation from this device').click();
  await a.page.getByLabel('Activation password',{exact:true}).waitFor();
  assert.doesNotMatch(await a.page.locator('#view').innerText(),/Local test hymn|First line/,'the words leave the screen');
  assert.equal(await machineId(a.page),idA,'the installation keeps its Machine ID');
  await activate(a.page,hymnal);
  await a.context.close();
  assert.deepEqual(errors,[]);
  console.log('PASS offline from the files: wrong passwords, activation once, open after a restart in Hymnal and Presentation, another installation refused and activated by itself, no words or key left readable');
}finally{for(const home of homes)fs.rmSync(home,{recursive:true,force:true,maxRetries:5});}
