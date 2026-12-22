import {chromium,launchOptions} from './browser-support.mjs';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const root=process.env.APP_ROOT||process.cwd(),output=process.env.HISTORY_SCREENSHOTS||process.cwd()+'/work/pdf-note-screens';await fs.mkdir(output,{recursive:true});
const browser=await chromium.launch(launchOptions),results=[];
try{for(const [name,width,height,mobile] of [['desktop',1440,1000,false],['portrait',390,844,true],['landscape',844,390,true]]){
 const context=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,offline:true}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(root+'/index.html').href+'#/bible/43/10');await page.locator('#text .vrow').first().waitFor();await page.evaluate(()=>loadLater(['links']));
 const notes=await page.evaluate(()=>PASSAGE_NOTES.filter(n=>n.sources?.length).map(n=>({title:n.title,ref:n.primary})));assert.equal(notes.length,28); // 14 before schema v16, 10 from PDF pages 43-82 and 4 from pages 83-162
 for(const note of notes){await page.evaluate(ref=>versePanelNow(parseRef(ref)),note.ref);await page.locator('#panel').getByRole('heading',{name:note.title,exact:true}).waitFor();assert.ok(await page.locator('#panel').getByText('PDF pp.',{exact:false}).count());}
 if(process.env.PDF_SCREENSHOT_REF) await page.evaluate(ref=>versePanelNow(parseRef(ref)),process.env.PDF_SCREENSHOT_REF);
 await page.locator('#panel p.hint').filter({hasText:'Source studies:'}).first().scrollIntoViewIfNeeded();
 await page.screenshot({path:output+'/pdf-notes-'+name+'.png',fullPage:true});assert.deepEqual(errors,[]);results.push({name,enrichedNotes:notes.length,sourceCitations:true,offline:true,pageErrors:errors});await context.close();
}}finally{await browser.close();}
await fs.writeFile(output+'/pdf-note-results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
