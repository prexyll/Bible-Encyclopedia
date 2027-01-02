// The Administrator panel: setting up the Cebuano hymnal once from the supplied kind of file, its hymns, one password for
// each installation, reissue, revoke, and the English hymns. All the words here are made up; no test reads the real hymnal.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {startPanel,signIn,go,shot,preview,PASSWORD,chromium,launchOptions} from './admin-support.mjs';
import {serve} from './browser-support.mjs';
import {machineId} from './hymnal-support.mjs';
const {encrypt}=createRequire(import.meta.url)('../js/fot-hymn-crypto.js');
const info=await startPanel(),site=await serve(info.site),browser=await chromium.launch(launchOptions),MASTER='practice master 1234';
const everything=()=>{let all='';const walk=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory()){if(e.name!=='.git')walk(p);}else if(!/\.(png|woff2)$/.test(p))all+=fs.readFileSync(p,'latin1');}};walk(info.home);return all;};
// One person with the app: the same folder that is published, from a web server of its own. The panel shows it to nobody else.
const user=async()=>{const context=await browser.newContext({viewport:{width:1000,height:800}}),page=await context.newPage();page.setDefaultTimeout(20000);await page.goto(site.url+'index.html#/hymnal');await page.getByRole('tab',{name:'Bisaya (Cebuano)',exact:true}).click();return page;};
const open=async p=>{await p.reload();await p.getByRole('tab',{name:'Bisaya (Cebuano)',exact:true}).click();};
const activate=async(p,password)=>{await p.getByLabel('Activation password',{exact:true}).fill(password);await p.getByRole('button',{name:'Activate the Cebuano Hymnal',exact:true}).click();};
try{
  const records=Array.from({length:254},(_,i)=>({language:'ceb',number:String(i+1),title:'Sulayan '+(i+1),raw_body:`1. PRIVATE-MARKER ${i+1}\nikaduhang linya,\n\nCoro:\nkoro sa sulay`}));
  const file={name:'fot-cebuano-encrypted.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(await encrypt(records,MASTER)))};
  const page=await signIn(browser,info,{first:true});
  const early=await user();await early.getByText(/not in this version of the app yet/).waitFor();assert.equal(await early.getByRole('button',{name:'Activate the Cebuano Hymnal',exact:true}).isDisabled(),true);assert.equal(await early.getByRole('button',{name:'Copy Machine ID'}).isEnabled(),true);await early.context().close();
  await go(page,'#/activations');await page.getByText('Set up the Cebuano hymnal first').waitFor();
  await go(page,'#/cebuano');const set=page.getByRole('button',{name:'Set up the hymnal'});await set.waitFor();await shot(page,'cebuano-setup');
  await page.getByLabel('The encrypted hymnal file').setInputFiles(file);await page.getByLabel('Its master password').fill('not the password');await set.click();await page.locator('.wrong:visible').waitFor();
  await page.getByLabel('Its master password').fill(MASTER);await set.click();await page.getByText('254 hymns').first().waitFor({timeout:40000});await page.getByText('It is not published yet.').waitFor();
  await shot(page,'cebuano-list');
  // A correction of one hymn.
  await page.getByLabel('Search').fill('sulayan 77');await page.getByRole('link',{name:/Sulayan 77/}).click();await page.locator('.le-view[data-shown]').waitFor();
  await page.getByLabel('Words').fill('1. PRIVATE-MARKER 77\nbag-ong linya\n\nCoro:\nkoro nga bag-o');for(const v of ['Reading','Presentation','Mobile'])assert.match(await preview(page,v),/bag-ong linya/,v);await shot(page,'cebuano-hymn');
  await page.getByRole('button',{name:'Save',exact:true}).click();await page.getByText(/Saved and locked again/).waitFor();
  await page.getByRole('link',{name:'+ Add a hymn'}).click();await page.getByLabel('Hymn number').fill('77');await page.getByLabel('Title').fill('Dugang');await page.getByLabel('Words').fill('1. PRIVATE-MARKER dugang');await page.getByRole('button',{name:'Save',exact:true}).click();await page.getByText('Number 77 is already another hymn.').waitFor();
  await page.getByLabel('Hymn number').fill('255');await page.getByRole('button',{name:'Save',exact:true}).click();await page.getByText('255 hymns').first().waitFor();
  const kept=everything();for(const word of ['PRIVATE-MARKER','bag-ong linya',MASTER,PASSWORD])assert.ok(!kept.includes(word),`“${word}” is not written anywhere on the disk in plain words`);

  // Two installations, each with its own password.
  const a=await user(),b=await user(),idA=await machineId(a),idB=await machineId(b);assert.notEqual(idA,idB);
  await go(page,'#/activations');
  const give=async(id,owner,church)=>{
    await page.getByRole('button',{name:'+ New activation'}).click();const w=page.getByRole('dialog');await w.getByLabel('Machine ID').fill(id);await w.getByText(/Machine ID name:/).waitFor();
    await w.getByLabel('Owner name').fill(owner);await w.getByLabel('Church name').fill(church);await w.getByLabel('Device').fill('Practice laptop');await w.getByRole('button',{name:'Generate Password'}).click();
    const words=page.getByRole('dialog').getByLabel('Activation password');await words.waitFor();await shot(page,'activation-password');const password=await words.inputValue();await page.getByRole('dialog').getByRole('button',{name:'Close'}).click();return password;
  };
  const passA=await give(idA,'Owner A','First Practice Church'),passB=await give(idB,'Owner B','Second Practice Church');assert.notEqual(passA,passB);
  await page.getByRole('button',{name:'+ New activation'}).click();await page.getByRole('dialog').getByLabel('Machine ID').fill(idA);await page.getByRole('dialog').getByLabel('Owner name').fill('Again');await page.getByRole('dialog').getByRole('button',{name:'Generate Password'}).click();await page.getByText(/already in the list \(Owner A\)/).waitFor();await page.getByRole('dialog').getByRole('button',{name:'Cancel'}).click();
  await activate(b,passA);await b.getByRole('alert').filter({hasText:/./}).first().waitFor();assert.equal(await b.getByText('This device is activated',{exact:true}).count(),0,'the password of A does not open B');
  await activate(a,passA);await a.getByText('This device is activated',{exact:true}).waitFor();await activate(b,passB);await b.getByText('This device is activated',{exact:true}).waitFor();
  await a.getByText('255 hymns').waitFor();
  await shot(page,'activations');await shot(a,'activated');
  // Search, filter, reissue with an end date.
  await page.getByLabel('Search').fill('second');await page.getByText('1 activation',{exact:true}).waitFor();assert.equal(await page.getByRole('button',{name:'Owner A'}).count(),0);await page.getByLabel('Search').fill('');
  await page.getByRole('button',{name:'Owner B'}).click();await shot(page,'activation-open');await page.getByRole('dialog').getByRole('button',{name:'Reissue'}).click();await page.getByRole('dialog').getByLabel('End date').fill('2099-12-31');await page.getByRole('dialog').getByRole('button',{name:'Generate Password'}).click();
  const again=await page.getByRole('dialog').getByLabel('Activation password').inputValue();assert.notEqual(again,passB);await page.getByRole('dialog').getByRole('button',{name:'Close'}).click();await page.getByText(/until .*2099/).first().waitFor();
  // Revoke A, with a new key. B goes on without typing anything; A closes, also with its old password.
  await page.getByRole('button',{name:'Owner A'}).click();await page.getByRole('dialog').getByRole('button',{name:'Revoke'}).click();await page.getByText(/never comes online again cannot be reached/).waitFor();await page.getByRole('dialog').getByRole('button',{name:'Revoke'}).click();await page.getByText(/Revoked\. Publish/).waitFor();
  await page.getByLabel('Status').selectOption('revoked');await page.getByText('1 activation',{exact:true}).waitFor();await page.getByRole('button',{name:'Owner A'}).waitFor();
  await open(b);await b.getByText('255 hymns').waitFor();assert.equal(await b.getByLabel('Activation password',{exact:true}).count(),0,'B is never asked again');
  await open(a);await a.getByLabel('Activation password',{exact:true}).waitFor();await activate(a,passA);await a.getByRole('alert').filter({hasText:/./}).first().waitFor();assert.equal(await a.getByText('255 hymns').count(),0);
  // The list and the keys open again after the page is loaded again, with the password only. A new password keeps them.
  await page.reload();await page.getByLabel('Administrator password').fill(PASSWORD);await page.getByRole('dialog').getByRole('button',{name:'Open'}).click();await page.getByRole('button',{name:'Owner B'}).waitFor();
  await go(page,'#/settings');await page.getByRole('button',{name:'Change the password…'}).click();const w=page.getByRole('dialog');await w.getByLabel('Password now').fill(PASSWORD);await w.getByLabel('New password').fill('another good password');await w.getByLabel('The same again').fill('another good password');await w.getByRole('button',{name:'Change'}).click();await page.getByText('The password is changed.').waitFor();
  await page.getByRole('button',{name:'Sign out'}).click();await page.getByLabel('Administrator password').fill('another good password');await page.getByRole('button',{name:'Sign in'}).click();await page.getByRole('heading',{name:'Lessons',exact:true}).waitFor();await go(page,'#/activations');await page.getByRole('button',{name:'Owner B'}).waitFor();

  // The English hymnal: paste a whole hymn, save, and find it in the app.
  await go(page,'#/hymns');await page.getByRole('link',{name:'+ Add a hymn'}).click();await page.locator('.le-view[data-shown]').waitFor();
  await page.getByLabel('Paste the whole hymn').fill('A Practice Hymn\n\n1. First line of praise\nSecond line of praise\n\nChorus\nSing the practice chorus\n\n2. Another verse of praise');await page.getByRole('button',{name:'Divide into verses and chorus'}).click();
  for(const v of ['Reading','Presentation','Mobile'])assert.match(await preview(page,v),/Sing the practice chorus/,v);
  await shot(page,'english-hymn');
  const fill=async(place,text)=>page.locator(`[data-path="${place}"] input`).first().fill(text);
  await fill('author','A Practice Writer');await fill('year','1875');await fill('category','Praise');await fill('source','Practice hymnal of 1875');await fill('rightsNote','Public domain');await fill('textCheck','Checked for the test');
  const ref=page.locator('[data-path="refs"]').getByLabel('Add a Bible verse');await ref.fill('Psalm 100:1');await ref.press('Enter');await page.getByRole('button',{name:'Psalm 100:1',exact:true}).waitFor();
  await page.getByRole('button',{name:'Save',exact:true}).click();await page.waitForURL(/hymns\/hymn\/E\d+$/).catch(async e=>{throw Error('The hymn was not saved: '+await page.locator('.save-state').innerText()+' '+(await page.locator('.wrong:visible').allInnerTexts()).join(' | '),{cause:e});});
  await b.goto(site.url+'index.html#/hymnal');await b.reload();await b.getByRole('tab',{name:/^English/}).click();await b.locator('#view').getByRole('searchbox').first().fill('practice hymn');await shot(b,'hymn-in-app');await b.getByText('A Practice Hymn').first().waitFor();
  console.log('PASS: one setup, hymns, one password for each installation, reissue, revoke and English hymns in the panel');
}finally{await browser.close();await site.close();info.stop();}
