// The separate Live Output window: nothing reaches it without Go Live, Preview stays apart, standby, reconnect, full screen.
import assert from 'node:assert/strict';
import {chromium,root,launchOptions,serve} from './browser-support.mjs';
const host=await serve(root),browser=await chromium.launch(launchOptions);
try{
 const context=await browser.newContext({viewport:{width:1366,height:768}});
 const operator=await context.newPage(),errors=[];
 operator.on('pageerror',e=>errors.push(e.message));
 await operator.goto(host.url+'index.html#/control');
 await operator.getByRole('heading',{name:'Presentation Control Center',exact:true}).waitFor();
 const button=name=>operator.getByRole('button',{name,exact:true});
 const preview=operator.locator('.fot-preview .fot-main');
 const text=async(title,body)=>{
  await operator.getByRole('tab',{name:'Text',exact:true}).click();
  await operator.getByLabel('Title (optional)',{exact:true}).fill(title);
  await operator.getByLabel('Type or paste the text to present',{exact:true}).fill(body);
  await button('Preview text').click();
  await preview.filter({hasText:body}).waitFor();
 };
 await text('Opening Song','First line for projection');
 await button('Add to Schedule').click();
 const popup=context.waitForEvent('page');
 await button('Open Live Window').click();
 const output=await popup;
 output.on('pageerror',e=>errors.push(e.message));
 await output.waitForLoadState();
 const stage=output.locator('#stage'),connected=operator.locator('.fot-connection[data-connection="connected"]');
 await connected.waitFor();
 assert.doesNotMatch(await stage.innerText(),/First line for projection/,'nothing is shown before Go Live');
 await button('Go Live').click();
 await stage.getByText('First line for projection').waitFor();
 await text('Preview Only','Not yet live');
 assert.match(await stage.innerText(),/First line for projection/);
 assert.doesNotMatch(await stage.innerText(),/Not yet live/);
 await button('God Bless').click();
 await stage.getByText('God Bless').waitFor();
 assert.doesNotMatch(await stage.innerText(),/First line for projection/);
 await button('Reconnect Live').click();
 await connected.waitFor();
 // Full screen needs the Live window in front, as it is when a person clicks it.
 await output.bringToFront();
 await output.getByRole('button',{name:'Fullscreen',exact:true}).click();
 await output.waitForFunction(()=>!!document.fullscreenElement);
 await output.getByRole('button',{name:'Exit Fullscreen'}).click();
 await output.waitForFunction(()=>!document.fullscreenElement);
 assert.deepEqual(errors,[]);
 console.log('PASS separate Live output, explicit Go Live, Preview isolation, standby, reconnect and full screen');
}finally{await browser.close();await host.close();}
