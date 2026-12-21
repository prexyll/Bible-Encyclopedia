// User-owned, session-only hymn editor. No catalog import, storage or publication.
const FOTHymnEditor=(()=>{
 function normalize(record){
  if(!record||typeof record!=='object')throw Error('Invalid hymn');
  const language=record.language||'en';if(!['en','tl','ceb'].includes(language))throw Error('Invalid hymn language');
  const title=String(record.title||'').trim();if(!title||title.length>200)throw Error('Enter a hymn title (up to 200 characters).');
  let parts=record.parts;
  if(!parts){parts=(record.verses||[]).map(text=>({kind:'verse',text}));if(record.chorus)parts.push({kind:'chorus',text:record.chorus});if(!parts.length&&(record.raw_body||record.body))parts=[{kind:'verse',text:record.raw_body||record.body}];}
  if(!Array.isArray(parts)||parts.length>200)throw Error('Invalid hymn parts');
  parts=parts.map(p=>{if(!p||!['verse','chorus'].includes(p.kind)||typeof p.text!=='string'||!p.text.trim())throw Error('Each verse or chorus needs text.');return Object.freeze({kind:p.kind,text:p.text});});
  if(!parts.length||parts.reduce((n,p)=>n+p.text.length,0)>49000)throw Error('Enter hymn text (up to 49,000 characters).');
  return Object.freeze({title,language,number:String(record.number||''),author:String(record.author||''),composer:String(record.composer||''),parts:Object.freeze(parts)});
 }
 function importJSON(text){
  const data=JSON.parse(text);if(data?.format==='fot-ceb-hymns')throw Error('Use the existing password unlock for encrypted packages.');
  const records=Array.isArray(data)?data:Array.isArray(data?.hymns)?data.hymns:[data];
  if(records.length>200)throw Error('Import at most 200 hymns per session.');
  return records.map(normalize);
 }
 function move(parts,from,to){if(![from,to].every(i=>Number.isInteger(i)&&i>=0&&i<parts.length))throw Error('Invalid part position');const out=[...parts];out.splice(to,0,...out.splice(from,1));return out;}
 function mount(target,{title,language,body,onChange=()=>{}}){
  const root=document.createElement('section');root.className='fot-hymn-editor';
  const field=(label)=>{const el=document.createElement('input');el.placeholder=label;el.setAttribute('aria-label',label);root.append(el);return el;};
  const number=field('Hymn number (optional)'),author=field('Author (optional)'),composer=field('Composer (optional)');
  const list=document.createElement('div');root.append(list);let parts=[],original='';
  const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b;};
  function render(){body.hidden=parts.length>0;list.replaceChildren();parts.forEach((part,i)=>{const row=document.createElement('div'),text=document.createElement('textarea');text.rows=3;text.value=part.text;text.setAttribute('aria-label',part.kind+' '+(i+1));text.oninput=()=>{part.text=text.value;onChange();};const h=document.createElement('h3');h.textContent=(i+1)+'. '+part.kind;const up=button('Move up',()=>{parts=move(parts,i,i-1);render();onChange();}),down=button('Move down',()=>{parts=move(parts,i,i+1);render();onChange();});up.disabled=i===0;down.disabled=i===parts.length-1;row.append(h,text,up,down,button('Repeat this part',()=>{parts.splice(i+1,0,{...part});render();onChange();}),button('Delete part',()=>{parts.splice(i,1);render();onChange();}));list.append(row);});}
  root.append(button('Add Verse',()=>{parts.push({kind:'verse',text:''});render();onChange();}),button('Add Chorus',()=>{parts.push({kind:'chorus',text:''});render();onChange();}));
  const help=document.createElement('p');help.textContent='Parts play in this order. Repeat a chorus only where needed. Plain pasted text is kept as one part until you split it manually.';root.append(help);
  target.append(root);
  return {element:root,read(){return normalize({title:title.value,language:language.value,number:number.value,author:author.value,composer:composer.value,parts:parts.length?parts:[{kind:'verse',text:body.value}]});},load(record){const h=normalize(record);title.value=h.title;language.value=h.language;number.value=h.number;author.value=h.author;composer.value=h.composer;parts=h.parts.map(p=>({...p}));body.value='';original=JSON.stringify(record,null,2);render();onChange();},reset(){parts=[];number.value=author.value=composer.value='';render();},original(){return original;}};
 }
 return Object.freeze({normalize,importJSON,move,mount});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FOTHymnEditor;
