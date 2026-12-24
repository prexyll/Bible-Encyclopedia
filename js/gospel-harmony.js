// Gospel harmony review: event list and Bible-style right detail panel.
const GOSPEL_UNCERTAIN = /uncertain|debated|not precisely|not stated|not specified|differ|distinct|textual.history|exact (?:date|time|place|interval)|may differ|different settings|whether/i;
function gospelChronologyNote(note){return GOSPEL_UNCERTAIN.test(note)?'<p class="gospel-caution">Chronology or interpretation note: the precise placement or relationship of these accounts is not certain.</p>':'';}
document.addEventListener('panelclosed',()=>document.body.classList.remove('gospel-detail-open'));
// In Gospel fullscreen details, each rendered Scripture verse opens the normal
// Bible information panel (study notes, cross-references, Treasury, and Strong's).
document.addEventListener('click',event=>{
 const verse=event.target.closest?.('#pbody .gospel-passage [data-verse] .vs');
 if(!verse||event.target.closest('a,button')||event.ctrlKey||event.metaKey)return;
 const holder=verse.closest('[data-verse]');
 const passage=refFromData(holder.dataset.verse);
 const marker=verse.querySelector('sup')?.textContent?.trim()||'';
 const match=marker.match(/^(?:(\d+):)?(\d+)$/);
 if(!match)return;
 const chapter=match[1]?Number(match[1]):passage.c;
 const number=Number(match[2]);
 event.preventDefault();
 document.querySelectorAll('#pbody .gospel-passage .vs.gospel-verse-selected').forEach(el=>el.classList.remove('gospel-verse-selected'));
 verse.classList.add('gospel-verse-selected');
 versePanel({b:passage.b,c:chapter,v:number,c2:chapter,v2:number});
});
let gospelSelectedEvent=-1;
function gospelMarkEvent(index){
 gospelSelectedEvent=index;
 document.querySelectorAll('[data-gospel-event]').forEach(button=>{
  const selected=Number(button.dataset.gospelEvent)===index;
  button.classList.toggle('gospel-selected',selected);
  if(selected)button.setAttribute('aria-current','true');else button.removeAttribute('aria-current');
 });
}
// Only link a Gospel topic to an explicitly corresponding existing Bible-map event.
// Do not send unrelated topics to the generic map or imply a location for them.
const GOSPEL_MAP_MATCHES=[
 [/^birth of jesus at bethlehem$/i,'Jesus is born in Bethlehem'],
 [/^flight (?:into|to) egypt\b|^the family flees to egypt$/i,'The family flees to Egypt'],
 [/^jesus at twelve years old$|^boy jesus (?:in|at) the temple$/i,'The boy Jesus goes to the Temple'],
 [/^baptism of jesus$/i,'Jesus is baptized'],
 [/^wedding at cana$/i,'Jesus teaches in Galilee'],
 [/^jesus offers living water$|^jesus asks a samaritan woman for water$|^true worship in spirit and truth$/i,"Jesus at Jacob's well"],
 [/^raising lazarus$/i,'Lazarus is raised'],
 [/^jesus is crucified$|^jesus dies on the cross$/i,'The Cross and the empty tomb'],
 [/^ascension witnessed from olivet$/i,'Jesus goes up to heaven']
];
function gospelMapRoute(title){
 const match=GOSPEL_MAP_MATCHES.find(([pattern])=>pattern.test(title));
 if(!match||typeof MAP_EVENTS==='undefined')return null;
 const index=MAP_EVENTS.findIndex(event=>event.t===match[1]);
 return index<0?null:'#/map/bible/'+(index+1);
}
// ---------- Chronology overlay (data/gospel-chronology.js) ----------
// GOSPEL_HARMONY keeps the records and their permanent numbers. The overlay gives the reading order,
// the groups and why each event sits where it does. Without it the list falls back to number order.
const gospelChron=()=>typeof GOSPEL_CHRONOLOGY==='undefined'?null:GOSPEL_CHRONOLOGY;
function gospelOrder(){
 const data=gospelChron();
 if(!data)return GOSPEL_HARMONY.map((_,i)=>i);
 return data.periods.flatMap(p=>p.groups).flatMap(g=>g.items).filter(x=>typeof x==='number').map(id=>id-1);
}
const gospelInfo=index=>gospelChron()?.events[index+1];
function gospelPlace(index){
 const data=gospelChron(),id=index+1;
 for(const period of data?.periods||[])for(const group of period.groups)if(group.items.includes(id))return {period,group};
 return null;
}
const gospelAllRefs=index=>[GOSPEL_HARMONY[index]?.[1],gospelInfo(index)?.add].filter(Boolean).join('; ');
const GOSPEL_BADGES={S:'Linked by Scripture',O:'Gospel order',U:'Uncertain',N:'Not one moment'};
const GOSPEL_SCOPES={H:'A historical event',I:'Given to Israel under the law or the kingdom message',T:'Given to the Twelve or to named persons',L:'Teaching with lasting use (our reading)',P:'Looks forward (prophecy)'};
const GOSPEL_KINDS={introduction:'Introduction, not an event in time',genealogy:'Genealogy, not an event in time',summary:'Summary covering more than one moment'};
const gospelList=names=>names.length>1?names.slice(0,-1).join(', ')+' and '+names[names.length-1]:names[0]||'';
// Why an event sits here, as plain text. Used by the list, the panel and Presentation Mode.
function gospelWhyText(index){
 const info=gospelInfo(index);if(!info)return '';
 const quote=info.q?'“'+info.q+'” ('+info.r+'). ':'';
 if(info.c==='S')return quote+info.w;
 if(info.c==='O')return (info.g?'Follows the order of '+gospelList(info.g)+'. ':'')+info.w;
 if(info.c==='N')return info.w;
 return info.w+(info.q?' Scripture says: '+quote.trim():'');
}
const gospelBadge=code=>'<span class="gospel-badge gospel-c-'+code+'">'+GOSPEL_BADGES[code]+'</span>';
const gospelJump=id=>'<button type="button" class="gospel-goto" data-gospel-goto="'+(id-1)+'" title="'+esc(GOSPEL_HARMONY[id-1][0])+'">#'+id+'</button>';
const gospelRefLinks=refs=>refList(refs).map(r=>refLink(r)).join(' · ');
function gospelContextHtml(index){
 const info=gospelInfo(index),where=gospelPlace(index);if(!info||!where)return '';
 const data=gospelChron(),order=gospelOrder();
 const row=(label,value)=>value?'<p><strong>'+label+':</strong> '+value+'</p>':'';
 const notes=(info.n||[]).map(n=>n==='gifts'?data.gifts:n).map(([kind,text])=>'<li><strong>'+esc(kind)+':</strong> '+esc(text)+'</li>').join('');
 const related=(info.rel||[]).map(([refs,id])=>'<p><strong>Told at another step:</strong> '+gospelRefLinks(refs)+' is shown with '+gospelJump(id)+'.</p>').join('');
 return '<p class="gospel-step">Step '+(order.indexOf(index)+1)+' of '+order.length+' · '+esc(where.period.t)+' · '+esc(where.group.t)+'</p>'+
  '<h3>Why it is here</h3><p>'+gospelBadge(info.c)+' '+esc(gospelWhyText(index))+(info.d?' '+esc(gospelList(info.d))+(info.d.length>1?' tell':' tells')+' it in a different order.':'')+'</p>'+
  (where.group.note?'<p class="gospel-caution">'+esc(where.group.note)+'</p>':'')+
  row('Where',esc(info.at))+row('Who',esc(info.who))+row('Speaker and hearers',info.by?esc(info.by+' → '+info.to):'')+
  row('Setting',esc(info.set))+row('Kind',esc(GOSPEL_KINDS[info.type]||''))+row('How to read it',esc([...info.sc].map(x=>GOSPEL_SCOPES[x]).join('; ')))+
  row('Miracle',esc(info.p||''))+(notes?'<ul class="gospel-notes">'+notes+'</ul>':'')+related+
  (info.map?'<p><a class="btn gospel-map-link" href="'+info.map[0]+'">Bible Map: '+esc(info.map[1])+'</a></p>':'');
}
function gospelWireJumps(root){root.querySelectorAll?.('[data-gospel-goto]').forEach(b=>b.onclick=()=>gospelEventPanel(Number(b.dataset.gospelGoto)));}
function gospelEventPanel(index){
 gospelMarkEvent(index);
 const event=GOSPEL_HARMONY[index];if(!event)return;
 const [title,refs,note]=event;
 const references=refList(refs);
 const mapRoute=gospelMapRoute(title);
 const order=gospelOrder(),at=order.indexOf(index),info=gospelInfo(index);
 const context=gospelContextHtml(index);
 const added=info?.add?'<h3>Verses also belonging to this event</h3>'+LessonView.passages(refList(info.add),{layout:'parallel',max:1000}):'';
 const html='<h2 class="gospel-sticky-title">'+(index+1)+'. '+esc(title)+'</h2>'+
   '<p>'+esc(note)+'</p>'+gospelChronologyNote(note)+
   (mapRoute?'<p><a class="btn" href="'+mapRoute+'">Show this event on Bible Map</a></p>':'')+
   (context?'<!--gospel-context--><div class="gospel-context">'+context+'</div><!--/gospel-context-->':'')+
   '<p><button type="button" class="btn" id="gospel-present-event">Present Event</button> <button type="button" class="btn" id="gospel-prev-event" '+(at===0?'disabled':'')+'>Previous Event</button> <button type="button" class="btn" id="gospel-next-event" '+(at===order.length-1?'disabled':'')+'>Next Event</button></p>'+ 
   '<h3>Parallel Scripture accounts</h3>'+
   LessonView.passages(references,{layout:'parallel',max:1000})+
   (added?'<!--gospel-added--><div class="gospel-added">'+added+'</div><!--/gospel-added-->':'')+
   '<p class="hint">Chronological order is approximate where Scripture does not explicitly establish the sequence. Accounts are compared, not combined into invented quotations.</p>';
 document.body.classList.add('gospel-detail-open');
 openPanel(html);
 const body=document.getElementById('pbody');
 body.querySelector('#gospel-present-event').onclick=()=>{closePanel();Presentation.presentGospelEvent(index);};
 body.querySelector('#gospel-prev-event').onclick=()=>{if(at>0)gospelEventPanel(order[at-1]);};
 body.querySelector('#gospel-next-event').onclick=()=>{if(at<order.length-1)gospelEventPanel(order[at+1]);};
 gospelWireJumps(body);
}
function gospelCard(index){
 const [title,refs,note]=GOSPEL_HARMONY[index],info=gospelInfo(index);
 return '<article class="gospel-event" data-id="'+(index+1)+'"><button class="gospel-event-open" type="button" data-gospel-event="'+index+'"><strong>'+(index+1)+'. '+esc(title)+'</strong><span>'+scriptureTitle('View explanation and KJV passages','View explanation and passages')+'</span></button><p>'+esc(note)+'</p>'+
  (info?'<p class="gospel-why">'+gospelBadge(info.c)+' '+esc(gospelWhyText(index))+'</p>':'')+
  '<p class="gospel-refs">'+gospelRefLinks(refs)+(info?.add?' · <span class="gospel-also">also</span> '+gospelRefLinks(info.add):'')+'</p></article>';
}
function gospelMarker(marker){
 return '<div class="gospel-marker"><p><strong>Also at this step:</strong> '+gospelRefLinks(marker.ref)+'. '+esc(marker.text)+' See '+marker.see.map(gospelJump).join(' ')+'.</p></div>';
}
function gospelListHtml(){
 const data=gospelChron();
 if(!data)return GOSPEL_HARMONY.map((_,i)=>gospelCard(i)).join('');
 return data.periods.map((period,n)=>'<section class="gospel-period" id="gospel-period-'+n+'"><h2>'+esc(period.t)+'</h2>'+period.groups.map(group=>
  '<section class="gospel-group"><h3>'+esc(group.t)+'</h3><p class="gospel-setting">'+esc(group.setting)+' '+esc(group.link)+'</p>'+(group.note?'<p class="gospel-caution">'+esc(group.note)+'</p>':'')+
  group.items.map(x=>typeof x==='number'?gospelCard(x-1):gospelMarker(data.markers[x])).join('')+'</section>').join('')+'</section>').join('');
}
function viewGospelHarmony(el){
 const data=gospelChron(),total=GOSPEL_HARMONY.length;
 const tools=data?'<div class="gospel-tools"><label for="gospel-thread">Follow one thread</label> <select id="gospel-thread"><option value="">All events</option>'+data.threads.map((t,i)=>'<option value="'+i+'">'+esc(t.t)+'</option>').join('')+'</select> <label class="gospel-check"><input type="checkbox" id="gospel-uncertain"> Only uncertain places</label></div>'+
  '<div class="row gospel-periods" role="group" aria-label="Jump to a period">'+data.periods.map((p,i)=>'<button type="button" class="btn" data-gospel-period="'+i+'">'+esc(p.t)+'</button>').join('')+'</div>':'';
 const legend=data?'<p class="hint">Read from top to bottom, from the birth to the ascension. The number on each event is its permanent reference number, so numbers are not always in sequence.</p><p class="hint gospel-legend">'+gospelBadge('S')+' a phrase in Scripture ties it to its place. '+gospelBadge('O')+' it follows a Gospel’s own order. '+gospelBadge('U')+' Scripture does not fix the place. '+gospelBadge('N')+' introduction, genealogy or summary.</p>':'';
 el.innerHTML='<div class="page wide gospel-harmony">'+LessonView.crumb('#/study','Study')+'<h1>Chronological Gospel Harmony</h1><p class="lead">Matthew · Mark · Luke · John · Acts</p><p class="hint">Phase 5 review draft: '+total+' study episodes. The complete original-topic reconciliation remains under review.</p>'+legend+'<label for="gospel-filter">Find an event or Scripture reference</label><input id="gospel-filter" type="search" autocomplete="off" placeholder="Search '+total+' events, e.g. Cana or John 3">'+tools+'<p id="gospel-results" role="status" aria-live="polite"></p><div id="gospel-event-list">'+gospelListHtml()+'</div></div>';
 const cards=[...el.querySelectorAll('.gospel-event')];
 const filter=el.querySelector('#gospel-filter'),status=el.querySelector('#gospel-results');
 const thread=el.querySelector('#gospel-thread'),uncertain=el.querySelector('#gospel-uncertain');
 const apply=()=>{
   const query=filter.value.trim().toLowerCase(),ids=thread?.value?data.threads[Number(thread.value)].ids:null;let shown=0;
   cards.forEach(card=>{
     const id=Number(card.dataset.id),info=data?.events[id];
     const words=[...GOSPEL_HARMONY[id-1],info?.add,info?.at,info?.who];
     const found=(!query||words.some(part=>part&&part.toLowerCase().includes(query))||String(id)===query)&&(!ids||ids.includes(id))&&(!uncertain?.checked||info?.c==='U');
     card.hidden=!found;if(found)shown++;
   });
   const plain=!query&&!ids&&!uncertain?.checked;
   el.querySelectorAll('.gospel-marker').forEach(m=>m.hidden=!plain);
   el.querySelectorAll('.gospel-group,.gospel-period').forEach(box=>box.hidden=![...box.querySelectorAll('.gospel-event')].some(card=>!card.hidden));
   status.textContent=shown+' of '+total+' episodes';
 };
 filter.oninput=apply;
 if(thread)thread.onchange=apply;
 if(uncertain)uncertain.onchange=apply;
 el.querySelectorAll('[data-gospel-period]').forEach(button=>button.onclick=()=>el.querySelector('#gospel-period-'+button.dataset.gospelPeriod)?.scrollIntoView({block:'start'}));
 apply();
 gospelMarkEvent(gospelSelectedEvent);
 el.querySelectorAll('[data-gospel-event]').forEach(button=>button.onclick=()=>gospelEventPanel(Number(button.dataset.gospelEvent)));
 gospelWireJumps(el);
}
