// Rules of docs/v267/SECURITY.md that can be read from the files: the Content Security Policy of every published page, no
// script inside a page, no secret in the app, and Office files made to harm. The behaviour is in tests/security-browser.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
const root=path.resolve(import.meta.dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),require=createRequire(import.meta.url);
const pages=fs.readdirSync(root).filter(f=>f.endsWith('.html')),scripts=['js','admin','ministry'].flatMap(d=>fs.readdirSync(path.join(root,d)).filter(f=>f.endsWith('.js')).map(f=>`${d}/${f}`));
const policy=html=>html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1];

test('every published page has a strict policy, before anything is loaded, and only known scripts run',()=>{
  assert.ok(pages.length>=5);
  for(const page of pages){
    const html=read(page),csp=policy(html);assert.ok(csp,page);
    assert.ok(html.indexOf('Content-Security-Policy')<Math.min(...['<script','<link','<style'].map(t=>html.indexOf(t)).filter(i=>i>=0)),page+': the policy comes first');
    for(const part of ["default-src 'none'","base-uri 'none'"])assert.ok(csp.includes(part),`${page}: ${part}`);
    assert.match(csp,/form-action '(?:self|none)'/,page);
    const allowed=csp.match(/script-src ([^;]+)/)[1];assert.match(allowed,/^(?:'self'|'sha256-[\w+/=]+'| )+$/,page);
    for(const [,attributes,body] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g))if(!/\bsrc=/.test(attributes))
      assert.ok(allowed.includes(`'sha256-${createHash('sha256').update(body).digest('base64')}'`),`${page}: a script in the page is not the one in the policy`);
    assert.doesNotMatch(html.replace(/<script[\s\S]*?<\/script>/g,''),/<[^>]+\son[a-z]+\s*=/i,page+': no script in an attribute');
  }
});
test('no code is made out of words, and nothing is loaded from another website',()=>{
  for(const file of scripts){
    const text=read(file);
    assert.doesNotMatch(text,/\beval\(|new Function\(|document\.write\(|set(?:Timeout|Interval)\(\s*['"`]/,file);
    assert.doesNotMatch(text,/<[a-z][^>`]*\son(?:click|submit|load|error|change|input)=/i,file+': a script in an attribute');
  }
  for(const page of pages)assert.doesNotMatch(read(page),/<(?:script|link|img)[^>]+(?:src|href)="(?:https?:)?\/\//,page);
});
test('an Excel file made to harm is refused: an impossible column, a zip bomb, thousands of parts, half a file',async()=>{
  const office=require('../js/fot-office.js'),file=b=>new File([b],'a.xlsx'),sheet=cells=>`<worksheet><sheetData>${cells}</sheetData></worksheet>`;
  const make=(xml,count=3)=>{
    const parts={'xl/workbook.xml':'<workbook><sheets><sheet name="S" sheetId="1" r:id="r1"/></sheets></workbook>','xl/_rels/workbook.xml.rels':'<Relationships><Relationship Id="r1" Target="worksheets/s.xml"/></Relationships>','xl/worksheets/s.xml':xml},out=[],dir=[];let at=0;
    for(const [name,text] of Object.entries(parts)){
      const n=Buffer.from(name),data=zlib.deflateRawSync(Buffer.from(text)),head=Buffer.alloc(30),entry=Buffer.alloc(46);
      head.writeUInt32LE(0x04034b50,0);head.writeUInt16LE(8,8);head.writeUInt32LE(data.length,18);head.writeUInt16LE(n.length,26);
      entry.writeUInt32LE(0x02014b50,0);entry.writeUInt16LE(8,10);entry.writeUInt32LE(data.length,20);entry.writeUInt16LE(n.length,28);entry.writeUInt32LE(at,42);
      out.push(head,n,data);dir.push(entry,n);at+=30+n.length+data.length;
    }
    const end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(count,10);end.writeUInt32LE(at,16);return Buffer.concat([...out,...dir,end]);
  };
  const cell=(at,text)=>`<row r="1"><c r="${at}1" t="inlineStr"><is><t>${text}</t></is></c></row>`;
  assert.equal((await office.readSheet(file(make(sheet(cell('A','Words')))))).flat(3).some(x=>/Words/.test(JSON.stringify(x))),true,'the ordinary file opens');
  await assert.rejects(office.readSheet(file(make(sheet(cell('ZZZZZZ','x'))))),/damaged/);
  const bomb=make(sheet(cell('A','0'.repeat(60*1024*1024))));assert.ok(bomb.length<100000,'small outside');await assert.rejects(office.readSheet(file(bomb)),/too large inside/);
  await assert.rejects(office.readSheet(file(make(sheet(''),60000))),/damaged/);
  const good=make(sheet(cell('A','x')));await assert.rejects(office.readSheet(file(good.subarray(0,good.length-30))),/damaged/);
});
