import assert from 'node:assert/strict';
import {chromium,launchOptions,serve,fileURL,root} from './browser-support.mjs';
const host=await serve(root),browser=await chromium.launch(launchOptions);const errors=[];
// A direct deep-link alone cannot detect stale route pages; use the actual navigation links.
// Below 1580px the menu keeps some pages under More. Both ways must reach Hymnal and Presentation.
async function openMenu(page,name){
 const link=page.locator('#nav [data-to="'+name+'"]');
 if(await link.isVisible())return link.click();
 await page.locator('#nav [data-to="more"]').click();await page.locator('#view a.card[href="#/'+name+'"]').click();
}
async function verifyMenuSwitching(page,url){
 await page.goto(url+'#/time');
 for(let i=0;i<2;i++){
  await openMenu(page,'hymnal');
  await page.getByRole('heading',{name:'Hymnal · English / Bisaya',exact:true}).waitFor();
  assert.equal(await page.locator('#view > .page').count(),1,'Hymnal must replace the prior page');
  assert.equal(await page.locator('#view .fot-hymnal-view').count(),1,'exactly one catalog');
  assert.equal(await page.locator('#view .fot-control-center').count(),0);
  if(i===0)await page.getByRole('link',{name:'Create Hymn Manually / Import hymn JSON in Presentation Control Center',exact:true}).click();
  else await openMenu(page,'control');
  await page.getByRole('heading',{name:'Presentation Control Center',exact:true}).waitFor();
  assert.equal(await page.locator('#view > .page').count(),1,'Presentation must replace the prior page');
  assert.equal(await page.locator('#view .fot-hymnal-view').count(),0);
  assert.equal(await page.getByRole('heading',{name:'Hymnal · English / Bisaya',exact:true}).count(),0);
 }
}

try{
 const context=await browser.newContext({viewport:{width:1440,height:1000}}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));await p.setViewportSize({width:1600,height:1000});await verifyMenuSwitching(p,host.url);assert.ok(await p.locator('#nav [data-to="control"]').isVisible());await p.setViewportSize({width:1366,height:768});await verifyMenuSwitching(p,host.url);await p.setViewportSize({width:1440,height:1000});
 await p.getByRole('button',{name:'Create Hymn Manually',exact:true}).click();await p.getByLabel('Content title',{exact:true}).fill('Service test hymn');await p.getByLabel('Content language',{exact:true}).selectOption('ceb');await p.getByRole('button',{name:'Add Verse',exact:true}).click();await p.getByLabel('verse 1',{exact:true}).fill('First test stanza');await p.getByRole('button',{name:'Add Chorus',exact:true}).click();await p.getByLabel('chorus 2',{exact:true}).fill('Test response');await p.getByRole('button',{name:'Repeat this part',exact:true}).last().click();await p.getByRole('button',{name:'Move up',exact:true}).last().click();await p.getByRole('button',{name:'Preview selected',exact:true}).click();assert.match(await p.locator('.fot-operator-preview').innerText(),/First test stanza[\s\S]*Test response/);await p.getByRole('button',{name:'Insert into schedule',exact:true}).click();assert.match(await p.locator('.fot-control-center ol').innerText(),/Service test hymn \(ceb\)/);
 await p.getByRole('button',{name:'Add Verse',exact:true}).scrollIntoViewIfNeeded();await p.screenshot({path:process.env.VERIFY_OUTPUT+'/hymnal-editor.png'});
 await p.getByLabel('Selected hymn part',{exact:true}).selectOption('1');assert.doesNotMatch(await p.locator('.fot-operator-preview').innerText(),/First test stanza/);
 const popup=context.waitForEvent('page');await p.getByRole('button',{name:'Open Live Window',exact:true}).click();const live=await popup;await live.waitForLoadState();await p.waitForFunction(()=>[...document.querySelectorAll('button')].find(b=>b.textContent==='Go Live'&&!b.disabled));await p.getByRole('button',{name:'Go Live',exact:true}).click();await live.getByText('Test response',{exact:true}).waitFor();await p.getByRole('button',{name:'Preview selected',exact:true}).click();assert.equal(await live.locator('#body').innerText(),'Test response');
 await p.getByLabel('Standby screen',{exact:true}).selectOption('god-bless');await p.getByRole('button',{name:'Clear Live',exact:true}).click();await live.getByRole('heading',{name:'God Bless',exact:true}).waitFor();
 await p.getByRole('button',{name:'Bible',exact:true}).click();await p.getByLabel('Content language',{exact:true}).selectOption('tl');await p.getByLabel('Bible reference',{exact:true}).fill('John 3:36-4:2');await p.getByRole('button',{name:'Load Bible verses',exact:true}).click();await p.getByText('3 verses loaded. Select the verses to insert.').waitFor();const verses=p.getByLabel('Bible verse results').locator('input');assert.equal(await verses.count(),3);await verses.first().uncheck();await p.getByRole('button',{name:'Select All verses',exact:true}).click();await p.getByRole('button',{name:'Insert into schedule',exact:true}).click();assert.match(await p.locator('.fot-control-center ol').innerText(),/John 3:36-4:2 \(tl\)/);
 await p.evaluate(()=>document.querySelector('#view').scrollTop=0);await p.screenshot({path:process.env.VERIFY_OUTPUT+'/control-center.png',fullPage:true});
 for(const size of [{width:390,height:844},{width:844,height:390}]){await p.setViewportSize(size);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));}
 await p.setViewportSize({width:1440,height:1000});await p.getByRole('button',{name:'Hymnal',exact:true}).click();await p.getByLabel('Import hymn JSON',{exact:true}).setInputFiles({name:'fixture.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({title:'Imported test',verses:['A','B'],chorus:'C'}))});await p.waitForFunction(()=>document.querySelector('[aria-label="Content title"]').value==='Imported test');assert.equal(await p.locator('.fot-hymn-editor textarea').count(),3);
 await p.getByLabel('Sample public-domain hymn titles',{exact:true}).selectOption('Amazing Grace');assert.equal(await p.locator('.fot-hymn-editor textarea').count(),0);
 await p.getByRole('button',{name:'Lessons',exact:true}).click();await p.getByLabel('Lesson search results').locator('button').first().click();await p.getByRole('button',{name:'Insert into schedule',exact:true}).click();
 await p.getByRole('button',{name:'Media',exact:true}).click();await p.getByLabel('Add local media',{exact:true}).setInputFiles({name:'test.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a9L8AAAAASUVORK5CYII=','base64')});await p.getByRole('button',{name:'Preview selected',exact:true}).click();await p.locator('.fot-operator-selection img').waitFor();await p.getByRole('button',{name:'Go Live selected content',exact:true}).click();await live.locator('img').waitFor();
 await context.setOffline(true);const offline=await context.newPage();offline.on('pageerror',e=>errors.push(e.message));await verifyMenuSwitching(offline,fileURL(root));await offline.getByRole('button',{name:'Bible',exact:true}).click();await offline.getByLabel('Bible reference',{exact:true}).fill('John 3');await offline.getByRole('button',{name:'Load Bible verses',exact:true}).click();await offline.getByText('36 verses loaded. Select the verses to insert.').waitFor();assert.deepEqual(errors,[]);console.log('PASS hymn editing/order/import/part projection; Bible range/language; lessons; media; standby; responsive and offline file operation');
}finally{await browser.close();await host.close();}
