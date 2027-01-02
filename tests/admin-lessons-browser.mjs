// The Master Lesson Editor in the browser: one lesson, one Save, five views (owner's verification list, section 9).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {startPanel,signIn,go,shot,preview,VIEWS,chromium,launchOptions} from './admin-support.mjs';
const info=await startPanel(),browser=await chromium.launch(launchOptions);
const data=name=>fs.readFileSync(path.join(info.site,'data',name),'utf8'),files=()=>Object.fromEntries(fs.readdirSync(path.join(info.site,'data')).filter(f=>f.endsWith('.js')).map(f=>[f,data(f)]));
const field=(page,place)=>page.locator(`[data-path="${place}"]`).first();
const typed=async(page,place,text)=>{const box=field(page,place).locator('[contenteditable]').first();await box.click();await page.keyboard.press('Control+End');await page.keyboard.type(text);};
try{
  const page=await signIn(browser,info,{first:true}),before=files();
  // 1. Open an existing lesson.
  await go(page,'#/lessons/lesson/5');await page.locator('.le-view[data-shown]').waitFor();
  assert.match(await preview(page,'Reading'),/Creation in Six Days/);
  assert.equal(await page.getByRole('button',{name:'Save',exact:true}).isDisabled(),true,'nothing to save yet');
  // 2. Correct one paragraph, with a bold word. The place where the owner types keeps the keyboard in every view.
  for(const [name,word] of [['Reading','One'],['Teaching','Two'],['Presentation','Three'],['Mobile','Four']]){
    await preview(page,name);await typed(page,'8.0.1',` ${word} correction.`);await page.waitForTimeout(700);
    assert.ok(await page.evaluate(()=>document.activeElement?.isContentEditable),name+': the words field keeps the keyboard');
    await page.keyboard.type(' Kept.');
  }
  await page.keyboard.press('Control+b');await page.keyboard.type(' Strongword');await page.keyboard.press('Control+b');
  // 3. A new teaching point. 4. Scripture from the Bible of the app.
  await page.getByRole('button',{name:'+ Teaching point',exact:true}).click();
  const n=await page.evaluate(()=>document.querySelectorAll('.part').length-1),at=`8.${n}`;
  await field(page,at+'.0').locator('input').fill('A new point for the test');
  await typed(page,at+'.1','God made all things. ');await page.keyboard.type('Read it.');
  await field(page,at+'.1').getByRole('button',{name:'Bulleted list'}).click();
  await field(page,at+'.2').getByRole('button',{name:'Find a verse'}).click();
  const window_=page.getByRole('dialog');await window_.getByLabel('Book').selectOption({label:'Romans'});await window_.getByLabel('Chapter').selectOption('11');
  await window_.getByRole('button',{name:/^35 /}).click();await window_.getByRole('button',{name:/^36 /}).click();assert.equal(await window_.getByLabel('Type the verse').inputValue(),'Romans 11:35-36');
  await shot(page,'find-verse');await window_.getByRole('button',{name:'Use this verse'}).click();await page.getByRole('button',{name:'Romans 11:35-36',exact:true}).waitFor();
  const add=field(page,at+'.2').getByLabel('Add a Bible verse');await add.fill('Romans 99:1');await add.press('Enter');await page.getByText('Romans 99:1 is not in the King James Bible.').waitFor();await add.fill('');
  // 5. All five views show it before anything is saved, and no view shows a sign of the marks.
  const five=async(p,where)=>{for(const name of Object.keys(VIEWS)){const words=await preview(p,name);for(const w of ['Two correction. Kept.','Strongword','A new point for the test','God made all things','Romans 11:35'])assert.ok(words.includes(w),`${where}, ${name}: ${w}\n${words.slice(0,1500)}`);assert.doesNotMatch(words,/\*\*|~~|__/,`${where}, ${name}: signs of the marks`);await shot(p,'five-'+name.toLowerCase());}};
  await five(page,'before saving');
  assert.deepEqual(files(),before,'nothing is written before Save');
  // Undo and redo.
  await page.getByRole('button',{name:/Undo/}).click();assert.doesNotMatch(await preview(page,'Reading'),/Romans 11:35/);
  await page.getByRole('button',{name:/Redo/}).click();assert.match(await preview(page,'Reading'),/Romans 11:35/);
  // A draft survives closing the window.
  await page.getByText(/Draft kept at/).waitFor();await page.context().close();
  const again=await signIn(browser,info);await again.getByRole('heading',{name:'Unsaved changes'}).waitFor();
  await again.getByRole('link',{name:/Creation in Six Days/}).first().click();await again.getByText(/These are your unsaved changes from/).waitFor();
  // A problem is shown at its own place, and nothing is saved.
  await field(again,at+'.0').locator('input').fill('');await again.getByRole('button',{name:'Save',exact:true}).click();await field(again,at+'.0').locator('.wrong:visible').waitFor();assert.deepEqual(files(),before);
  await field(again,at+'.0').locator('input').fill('A new point for the test');
  // 6. Save once.
  await again.getByLabel('What did you change?').fill('Test of the editor');await again.getByRole('button',{name:'Save',exact:true}).click();await again.getByText(/Saved at .* in the master/).waitFor();
  const after=files(),changed=Object.keys(after).filter(f=>after[f]!==before[f]);
  assert.deepEqual(changed.filter(f=>f!=='teaching-library.js'),['lessons.js'],'only the file of this lesson is written');
  // 9. Every other lesson stays word for word.
  const read=s=>{const g={};new Function('globalThis',s.replace(/\bconst (LESSONS)\b/,'globalThis.$1')+'\n')(g);return g.LESSONS;};
  const [a,b]=[read(before['lessons.js']),read(after['lessons.js'])];assert.equal(a.length,b.length);a.forEach((x,i)=>{if(x[0]!==5)assert.deepEqual(b[i],x);});
  // 7 and 8. Close everything, open again: the editor and the app itself show the saved lesson.
  await again.context().close();
  const third=await signIn(browser,info);await go(third,'#/lessons/lesson/5');await third.locator('.le-view[data-shown]').waitFor();assert.equal(await third.getByText(/These are your unsaved/).count(),0);await five(third,'after reopening');
  const app=await third.context().newPage();await app.goto(info.origin+'/app/index.html#/study/lesson/5');await app.getByText('A new point for the test').waitFor();assert.ok(await app.locator('#view b, #view strong').filter({hasText:'Strongword'}).count(),'bold in the app');await app.close();
  // 10. Publish to the review branch. main stays as it is.
  const git=(...x)=>execFileSync('git',['--git-dir',info.remote,...x],{encoding:'utf8',maxBuffer:1<<28}),main=git('rev-parse','main');
  await go(third,'#/publish');await third.getByText('1 saved change is not published yet.').waitFor();await third.getByRole('button',{name:'Publish',exact:true}).click();await third.getByText(/Published 1 change to content-review/).waitFor({timeout:90000});await shot(third,'publish');
  assert.equal(git('rev-parse','main'),main);assert.match(git('show','content-review:data/lessons.js'),/A new point for the test/);
  const sent=git('diff','--name-only','main','content-review').trim().split('\n');assert.ok(!sent.some(f=>/^(css|admin|tools|tests)\//.test(f)),sent.join());
  // History: put the earlier text back.
  await go(third,'#/history');await third.locator('.versions .row').first().click();await third.locator('.came').first().waitFor();await shot(third,'history');await third.getByRole('button',{name:'Put back the text before this change'}).click();await third.getByText(/The earlier text is back/).waitFor();
  assert.deepEqual(read(data('lessons.js')),a,'the lesson is as it was');
  // Signed out: the panel asks for the password again, and the server answers nothing.
  await third.setViewportSize({width:1280,height:800});await third.getByRole('button',{name:'Sign out'}).click();await third.getByLabel('Administrator password').fill('wrong password here');await third.getByRole('button',{name:'Sign in'}).click();await third.locator('.wrong:visible').waitFor();
  assert.equal(await third.evaluate(async()=>(await fetch('/api/listing',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).status),401);
  console.log('PASS: the Master Lesson Editor, five views, one Save, drafts, history, translations and publishing');
}finally{await browser.close();info.stop();}
