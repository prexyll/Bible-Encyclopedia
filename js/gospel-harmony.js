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
// Locations are shown only where the passage identifies a place clearly.
const GOSPEL_KNOWN_PLACES=[
 [/wedding at cana|nobleman.s son|royal official/i,'Cana of Galilee'],
 [/announcement to mary|rejection at nazareth/i,'Nazareth'],
 [/birth of jesus at bethlehem/i,'Bethlehem'],
 [/jesus and the samaritan woman|samaritan|jacob.s well/i,'Samaria'],
 [/bethesda/i,'Jerusalem (Bethesda)'],
 [/gethsemane/i,'Gethsemane, Jerusalem'],
 [/bethany/i,'Bethany'],
 [/jericho|zacchaeus|bartimaeus/i,'Jericho'],
 [/gennesaret/i,'Gennesaret'],
 [/bethsaida/i,'Bethsaida'],
 [/capernaum/i,'Capernaum'],
 [/jerusalem|temple cleansing|nicodemus/i,'Jerusalem']
];
function gospelPlace(title){return GOSPEL_KNOWN_PLACES.find(([pattern])=>pattern.test(title))?.[1]||null;}
function gospelEventPanel(index){
 gospelMarkEvent(index);
 const event=GOSPEL_HARMONY[index];if(!event)return;
 const [title,refs,note]=event;
 const references=refList(refs);
 const place=gospelPlace(title);
 const html='<h2 class="gospel-sticky-title">'+(index+1)+'. '+esc(title)+'</h2>'+
   '<p>'+esc(note)+'</p>'+gospelChronologyNote(note)+
   (place?'<p class="gospel-location"><strong>Location:</strong> '+esc(place)+'</p>':'<p class="hint">Location: not established from this event title.</p>')+
   '<p><a class="btn" href="#/map">Open Bible Map</a></p>'+
   '<p><button type="button" class="btn" id="gospel-present-event">Present Event</button> <button type="button" class="btn" id="gospel-prev-event" '+(index===0?'disabled':'')+'>Previous Event</button> <button type="button" class="btn" id="gospel-next-event" '+(index===GOSPEL_HARMONY.length-1?'disabled':'')+'>Next Event</button></p>'+ 
   '<h3>Parallel Scripture accounts</h3>'+
   references.map(r=>'<section class="gospel-passage"><h3>'+refLink(r)+'</h3><div data-verse="'+refData(r)+'" data-max="1000"></div></section>').join('')+
   '<p class="hint">Chronological order is approximate where Scripture does not explicitly establish the sequence. Accounts are compared, not combined into invented quotations.</p>';
 document.body.classList.add('gospel-detail-open');
 openPanel(html);
 const body=document.getElementById('pbody');
 body.querySelector('#gospel-present-event').onclick=()=>{closePanel();Presentation.presentGospelEvent(index);};
 body.querySelector('#gospel-prev-event').onclick=()=>{if(index>0)gospelEventPanel(index-1);};
 body.querySelector('#gospel-next-event').onclick=()=>{if(index<GOSPEL_HARMONY.length-1)gospelEventPanel(index+1);};
}
function viewGospelHarmony(el){
 const rows=GOSPEL_HARMONY.map(([title,refs,note],i)=>{
  const links=refList(refs).map(r=>refLink(r)).join(' · ');
  return '<article class="gospel-event"><button class="gospel-event-open" type="button" data-gospel-event="'+i+'"><strong>'+(i+1)+'. '+esc(title)+'</strong><span>View explanation and KJV passages</span></button><p>'+esc(note)+'</p><p class="gospel-refs">'+links+'</p></article>';
 }).join('');
 el.innerHTML='<div class="page wide gospel-harmony"><h1>Chronological Gospel Harmony</h1><p class="lead">Matthew · Mark · Luke · John · Acts</p><p class="hint">Phase 5 review draft: '+GOSPEL_HARMONY.length+' study episodes. The complete original-topic reconciliation remains under review.</p><label for="gospel-filter">Find an event or Scripture reference</label><input id="gospel-filter" type="search" autocomplete="off" placeholder="Search 304 events, e.g. Cana or John 3"><p id="gospel-results" role="status" aria-live="polite"></p><div id="gospel-event-list">'+rows+'</div></div>';
 const cards=[...el.querySelectorAll('.gospel-event')];
 const filter=el.querySelector('#gospel-filter'),status=el.querySelector('#gospel-results');
 filter.oninput=()=>{
   const query=filter.value.trim().toLowerCase();let shown=0;
   cards.forEach((card,i)=>{const event=GOSPEL_HARMONY[i];const found=!query||event.some(part=>part.toLowerCase().includes(query))||String(i+1)===query;card.hidden=!found;if(found)shown++;});
   status.textContent=shown+' of '+GOSPEL_HARMONY.length+' episodes';
 };
 filter.oninput();
 gospelMarkEvent(gospelSelectedEvent);
 el.querySelectorAll('[data-gospel-event]').forEach(button=>button.onclick=()=>gospelEventPanel(Number(button.dataset.gospelEvent)));
}
