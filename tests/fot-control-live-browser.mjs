import assert from 'node:assert/strict';
import {chromium,root,launchOptions} from './browser-support.mjs';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
const server=createServer(async(req,res)=>{
 const path=resolve(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1));
 if(path!==root&&!path.startsWith(root+sep)){res.writeHead(403);res.end();return;}
 try{const actual=path===root?resolve(root,'index.html'):path;
 const body=await readFile(actual);res.writeHead(200,{'content-type':mime[extname(actual)]||'application/octet-stream'});res.end(body);}
 catch{res.writeHead(404);res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch(launchOptions);
try{
 const context=await browser.newContext({viewport:{width:1366,height:768}});
 const operator=await context.newPage(),errors=[];
 operator.on('pageerror',e=>errors.push(e.message));
 await operator.goto('http://127.0.0.1:'+server.address().port+'/#/control');
 await operator.getByRole('heading',{name:'Presentation Control Center'}).waitFor();
 await operator.getByRole('textbox',{name:'Content title'}).fill('Opening Song');
 await operator.getByRole('textbox',{name:'Manual content text'}).fill('First line for projection');
 await operator.getByRole('button',{name:'Insert into schedule'}).click();
 const popup=context.waitForEvent('page');
 await operator.getByRole('button',{name:'Open Live Window'}).click();
 const output=await popup;
 await output.waitForLoadState();
 await operator.getByRole('button',{name:'Go Live',exact:true}).waitFor({state:'visible'});
 await operator.getByRole('button',{name:'Go Live',exact:true}).waitFor({state:'visible'});
 await operator.waitForFunction(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent==='Go Live');return b&&!b.disabled;});
 await operator.getByRole('button',{name:'Go Live',exact:true}).click();
 await output.getByRole('heading',{name:'Opening Song'}).waitFor();
 assert.match(await output.locator('#body').innerText(),/First line for projection/);
 await operator.getByRole('textbox',{name:'Content title'}).fill('Preview Only');
 await operator.getByRole('textbox',{name:'Manual content text'}).fill('Not yet live');
 await operator.getByRole('button',{name:'Preview selected'}).click();
 assert.equal(await output.locator('#heading').innerText(),'Opening Song');
 await operator.getByRole('button',{name:'Clear Live'}).click();
 await output.getByText('Standby').waitFor();
 await operator.getByRole('button',{name:'Reconnect Live'}).click();
 await operator.waitForFunction(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent==='Go Live');return b&&!b.disabled;});
 // Full screen needs the Live window in front, as it is when a person clicks it.
 await output.bringToFront();
 await output.getByRole('button',{name:'Fullscreen',exact:true}).click();
 await output.waitForFunction(()=>!!document.fullscreenElement);
 await output.getByRole('button',{name:'Exit Fullscreen'}).click();
 await output.waitForFunction(()=>!document.fullscreenElement);
 assert.deepEqual(errors,[]);
 console.log('PASS separate Live output, explicit Go Live, Preview isolation and Clear Live');
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
