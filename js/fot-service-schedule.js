// Presentation operator session model: pure, in-memory, no hymn catalog dependencies.
// This module intentionally does not persist, broadcast or expose private hymn text.
const FOTServiceSchedule = (() => {
  // A person's own song may be in any language.
  const languages=new Set(['en','tl','ceb']);
  const types=new Set(['bible','lesson','media','manual-hymn','standby','hymn','text','photo']);
  const clean=s=>String(s??'').trim();
  function item(input) {
    if(!input||!types.has(input.type)||!(languages.has(input.language)||input.type==='manual-hymn'&&/^[a-z]{2,3}$/.test(input.language)))
      throw Error('Invalid presentation item type or language.');
    const title=clean(input.title),body=clean(input.body),ref=clean(input.ref);
    if(!title||title.length>200||body.length>50000||ref.length>200)
      throw Error('Invalid presentation item content.');
    if(input.type==='manual-hymn'&&!body)
      throw Error('Manually entered hymn text is required.');
    if(input.type==='bible'&&!ref)
      throw Error('Bible reference required.');
    const extra={};if(input.id)extra.id=String(input.id).slice(0,40);if(input.data){const data=JSON.stringify(input.data);if(data.length>200000)throw Error('Presentation item is too large.');extra.data=JSON.parse(data);if(extra.data?.url!==undefined&&!/^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]{11}$/.test(extra.data.url))throw Error('Invalid YouTube link');}if(input.hymn)extra.hymn=FOTHymnEditor.normalize(input.hymn);if(input.media){const m=input.media;if(!m.local&&!FOTMedia.validate(m).ok)throw Error('Invalid media');if(m.local&&(!['image','video','audio'].includes(m.type)||!String(m.source).startsWith('blob:')))throw Error('Invalid local media');extra.media=Object.freeze({...m});}return Object.freeze({type:input.type,language:input.language,title,body,ref,...extra});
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
  return Object.freeze({item,insert,remove,move,standby});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FOTServiceSchedule;
