// Gospel harmony review: event list and Bible-style right detail panel.
function gospelEventPanel(index){
 const event=GOSPEL_HARMONY[index];if(!event)return;
 const [title,refs,note]=event;
 const references=refList(refs);
 const html='<h2>'+(index+1)+'. '+esc(title)+'</h2>'+
   '<p>'+esc(note)+'</p>'+
   '<h3>Parallel Scripture accounts</h3>'+
   references.map(r=>'<section class="gospel-passage"><h3>'+refLink(r)+'</h3><div data-verse="'+refData(r)+'" data-max="1000"></div></section>').join('')+
   '<p class="hint">Chronological order is approximate where Scripture does not explicitly establish the sequence. Accounts are compared, not combined into invented quotations.</p>';
 openPanel(html);
}
function viewGospelHarmony(el){
 const rows=GOSPEL_HARMONY.map(([title,refs,note],i)=>{
  const links=refList(refs).map(r=>refLink(r)).join(' · ');
  return '<article class="gospel-event"><button class="gospel-event-open" type="button" data-gospel-event="'+i+'"><strong>'+(i+1)+'. '+esc(title)+'</strong><span>View explanation and KJV passages</span></button><p>'+esc(note)+'</p><p class="gospel-refs">'+links+'</p></article>';
 }).join('');
 el.innerHTML='<div class="page wide gospel-harmony"><h1>Chronological Gospel Harmony</h1><p class="lead">Matthew · Mark · Luke · John · Acts</p><p class="hint">Phase 5 review draft: '+GOSPEL_HARMONY.length+' verified-entry candidates so far. Full 300+ event coverage and presentation controls remain under development.</p>'+rows+'</div>';
 el.querySelectorAll('[data-gospel-event]').forEach(button=>button.onclick=()=>gospelEventPanel(Number(button.dataset.gospelEvent)));
}
