// Presentation operator session model: pure, in-memory, no hymn catalog dependencies.
// This module intentionally does not persist, broadcast or expose private hymn text.
const FOTServiceSchedule = (() => {
  const languages=new Set(['en','tl','ceb']);
  const types=new Set(['bible','lesson','media','manual-hymn','standby']);
  const clean=s=>String(s??'').trim();
  function hymnParts(parts) {
    if(!Array.isArray(parts)||!parts.length||parts.length>100)throw Error('Add at least one verse or chorus (maximum 100 sections).');
    let verse=0,chorus=0;
    const result=parts.map(p=>{
      if(!p||!['verse','chorus','bridge','other'].includes(p.kind)||typeof p.text!=='string'||!p.text.trim())throw Error('Every hymn section needs text.');
      const label=p.kind==='verse'?'Verse '+(++verse):p.kind==='chorus'?'Chorus'+(++chorus>1?' '+chorus:''):p.kind==='bridge'?'Bridge':'Other';
      return Object.freeze({kind:p.kind,label,text:p.text.trim()});
    });
    if(result.map(p=>p.text).join('\n\n').length>50000)throw Error('Hymn text exceeds 50,000 characters.');
    return Object.freeze(result);
  }
  function manualHymn(input){
    if(!input||!languages.has(input.language))throw Error('Choose a hymn language.');
    const title=clean(input.title),number=clean(input.number),author=clean(input.author);
    if(!title||title.length>200||number.length>24||author.length>200)throw Error('Enter a title and valid hymn details.');
    return Object.freeze({title,number,author,language:input.language,parts:hymnParts(input.parts)});
  }
  function hymnItem(input){
    const hymn=manualHymn(input);
    return item({type:'manual-hymn',language:hymn.language,title:hymn.title,parts:hymn.parts});
  }
  function item(input) {
    if(!input||!types.has(input.type)||!languages.has(input.language))
      throw Error('Invalid presentation item type or language.');
    const parts=input.type==='manual-hymn'&&input.parts!==undefined?hymnParts(input.parts):null;
    const title=clean(input.title),body=parts?parts.map(p=>p.label+'\n'+p.text).join('\n\n'):clean(input.body),ref=clean(input.ref);
    if(!title||title.length>200||body.length>50000||ref.length>200)
      throw Error('Invalid presentation item content.');
    if(input.type==='manual-hymn'&&!body)
      throw Error('Manually entered hymn text is required.');
    if(input.type==='bible'&&!ref)
      throw Error('Bible reference required.');
    return Object.freeze({type:input.type,language:input.language,title,body,ref,...(parts?{parts}: {})});
  }
  function insert(schedule,input,at=schedule.length){
    if(!Array.isArray(schedule)||!Number.isInteger(at)||at<0||at>schedule.length)
      throw Error('Invalid schedule position.');
    return Object.freeze([...schedule.slice(0,at),item(input),...schedule.slice(at)]);
  }
  function remove(schedule,index){
    if(!Array.isArray(schedule)||!Number.isInteger(index)||index<0||index>=schedule.length)
      throw Error('Invalid schedule index.');
    return Object.freeze(schedule.filter((_,i)=>i!==index));
  }
  function move(schedule,from,to){
    if(!Array.isArray(schedule)||![from,to].every(i=>Number.isInteger(i)&&i>=0&&i<schedule.length))
      throw Error('Invalid schedule move.');
    const result=[...schedule], [selected]=result.splice(from,1);result.splice(to,0,selected);
    return Object.freeze(result);
  }
  function standby(kind,message=''){
    if(!['logo','god-bless','happy-birthday','custom'].includes(kind))throw Error('Invalid standby screen.');
    if(kind==='custom'&&(!clean(message)||message.length>500))throw Error('Invalid standby message.');
    return Object.freeze({kind,message:kind==='custom'?clean(message):''});
  }
  return Object.freeze({item,insert,remove,move,standby,manualHymn,hymnItem});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FOTServiceSchedule;
