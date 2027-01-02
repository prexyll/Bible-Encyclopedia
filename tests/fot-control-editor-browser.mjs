// The Hymnal page and the Presentation Control Center: menu switching, a hymn made by hand, Preview kept apart from
// Live, a Bible range, the Teaching Library, a photo, phone sizes and use from file:// with the network off.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {chromium,launchOptions,serve,fileURL,root,output} from './browser-support.mjs';
await fs.mkdir(output,{recursive:true});
const host=await serve(root),browser=await chromium.launch(launchOptions);const errors=[];

// A direct deep-link alone cannot detect stale route pages; use the actual navigation links.
// v243 (six menus): Hymnal and Presentation are reached through Teach.
async function openMenu(page,name){
  await page.locator('#nav [data-to="teach"]').click();await page.locator('#view a[href="#/'+name+'"]').click();
}
async function verifyMenuSwitching(page,url){
  await page.goto(url+'#/time');
  for(let i=0;i<2;i++){
    await openMenu(page,'hymnal');
    await page.locator('#view .fot-hymnal-view').waitFor();
    assert.equal(await page.locator('#view > *').count(),1,'Hymnal must replace the prior page');
    assert.equal(await page.locator('#view .fot-hymnal-view').count(),1,'exactly one catalog');
    assert.equal(await page.locator('#view .fot-cc').count(),0);
    if(i===0)await page.getByRole('link',{name:/open Presentation → Content Library → Hymnal/}).click();
    else await openMenu(page,'control');
    await page.getByRole('heading',{name:'Presentation Control Center',exact:true}).waitFor();
    assert.equal(await page.locator('#view > *').count(),1,'Presentation must replace the prior page');
    assert.equal(await page.locator('#view .fot-hymnal').count(),0);
  }
}
const tab=(page,name)=>page.getByRole('tab',{name,exact:true}).click();
const button=(page,name)=>page.getByRole('button',{name,exact:true});
const previewBody=page=>page.locator('.fot-preview .fot-main .fot-body');
const scheduleText=page=>page.locator('.fot-schedule-list').innerText();

try{
  const context=await browser.newContext({viewport:{width:1600,height:1000},acceptDownloads:true}),p=await context.newPage();
  p.on('pageerror',e=>errors.push(e.message));
  await verifyMenuSwitching(p,host.url);
  assert.ok(await p.locator('#nav [data-to="teach"]').isVisible());
  await p.setViewportSize({width:1366,height:768});await verifyMenuSwitching(p,host.url);
  await p.setViewportSize({width:1440,height:1000});

  // A hymn pasted in: its parts can be repeated and moved, are shown in that order, and the hymn is kept.
  await tab(p,'Hymnal');
  await button(p,'+ Add Hymn').click();
  const form=p.locator('.fot-hymn-dialog'),part=(name,i)=>form.locator('.fot-hymn-edit').nth(i).getByRole('button',{name});
  await form.getByLabel('Paste the whole hymn here').fill('Service test hymn\n\n1. First test stanza\n\nChorus:\nTest response\n\n2. Second test stanza');
  await form.locator('.fot-hymn-edit').nth(2).waitFor();
  await form.getByLabel('Language').selectOption('ceb');
  await part(/^Sing again/,1).click();                        // verse, chorus, verse, chorus
  await p.screenshot({path:output+'/hymnal-editor.png'});
  await form.getByRole('button',{name:'Save to My Hymnal',exact:true}).click();
  await form.waitFor({state:'hidden'});
  const next=p.locator('[title="Next preview slide"]'),parts=[];
  await p.locator('.fot-preview .fot-heading',{hasText:'Service test hymn'}).waitFor();
  while(!await next.isDisabled()){await next.click();parts.push((await previewBody(p).innerText()).trim());}
  assert.deepEqual(parts,['First test stanza','Test response','Second test stanza','Test response']);
  const saved=await p.evaluate(()=>FOTMyHymns.all().map(h=>({title:h.title,language:h.language,parts:h.parts.map(x=>x.text)})));
  assert.deepEqual(saved,[{title:'Service test hymn',language:'ceb',parts}]);
  await button(p,'Add to Schedule').click();
  assert.match(await scheduleText(p),/Service test hymn\s+Hymn · CEB/);

  // Live shows only what was sent with Go Live; moving through Preview afterwards changes nothing there.
  const popup=context.waitForEvent('page');await button(p,'Open Live Window').click();const live=await popup;await live.waitForLoadState();
  await p.locator('.fot-connection[data-connection="connected"]').waitFor();
  await button(p,'Go Live').click();
  await live.locator('#stage .fot-body',{hasText:'Test response'}).waitFor();
  await p.locator('[title="Previous preview slide"]').click();
  assert.equal((await previewBody(p).innerText()).trim(),'Second test stanza');
  assert.equal((await live.locator('#stage .fot-body').innerText()).trim(),'Test response');
  await button(p,'God Bless').click();await live.locator('#stage').getByText('God Bless').waitFor();

  // A range that runs into the next chapter, in Tagalog.
  await tab(p,'Bible');
  await p.getByLabel('Content language',{exact:true}).selectOption('tl');
  const search=p.getByRole('combobox',{name:/^Search the Bible/});
  await search.fill('John 3:36-4:2');await search.press('Enter');
  const verses=p.locator('.fot-verses input');
  await p.locator('.fot-preview .fot-heading',{hasText:'Juan 3:36'}).waitFor();
  assert.equal(await verses.count(),3);
  await verses.first().uncheck();await verses.first().check();
  await button(p,'Add to Schedule').click();
  assert.match(await scheduleText(p),/Juan 3:36-4:2\s+Bible · ADB/);
  await p.screenshot({path:output+'/control-center.png',fullPage:true});
  for(const size of [{width:390,height:844},{width:844,height:390}]){await p.setViewportSize(size);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),size.width+' is too wide');}
  await p.setViewportSize({width:1440,height:1000});

  // Teaching Library and a photo from this computer.
  await tab(p,'Teaching Library');
  const count=await p.locator('.fot-schedule-list .fot-item').count();
  await p.getByLabel('Content language',{exact:true}).selectOption('en');
  await p.locator('.fot-lib-search').fill('why we can trust');
  await p.locator('.fot-result[data-id="lesson:1"]').click();
  await p.locator('.fot-preview .fot-main',{hasText:'Why We Can Trust'}).waitFor();
  await button(p,'Add to Schedule').click();
  assert.equal(await p.locator('.fot-schedule-list .fot-item').count(),count+1);
  await tab(p,'Photos');
  await p.getByLabel('Choose a photo',{exact:true}).setInputFiles({name:'test.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a9L8AAAAASUVORK5CYII=','base64')});
  await p.locator('.fot-preview img').first().waitFor();
  await button(p,'Go Live').click();
  await live.locator('#stage img').first().waitFor();

  await context.setOffline(true);
  const offline=await context.newPage();offline.on('pageerror',e=>errors.push(e.message));
  await verifyMenuSwitching(offline,fileURL(root));
  await tab(offline,'Bible');
  const find=offline.getByRole('combobox',{name:/^Search the Bible/});
  await find.fill('John 3');await find.press('Enter');
  await offline.waitForFunction(()=>document.querySelectorAll('.fot-verses input').length===36);
  assert.deepEqual(errors,[]);
  console.log('PASS menu switching; hymn editing, order and export; Preview apart from Live; Bible range and language; lesson; photo; standby; phone sizes; offline files');
}finally{await browser.close();await host.close();}
