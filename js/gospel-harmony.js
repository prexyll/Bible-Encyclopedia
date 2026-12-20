// Gospel chronology pilot: ordered parallel-account study, not a claim of exhaustive harmonization.
function viewGospelHarmony(el){
 const rows=GOSPEL_HARMONY.map(([title,refs,note],i)=>{
  const links=refList(refs).map(r=>refLink(r)).join(' · ');
  return '<article class="gospel-event"><h2>'+(i+1)+'. '+esc(title)+'</h2><p>'+esc(note)+'</p><p class="gospel-refs">'+links+'</p></article>';
 }).join('');
 el.innerHTML='<div class="page wide gospel-harmony"><h1>Chronological Gospel Harmony</h1><p class="lead">Matthew · Mark · Luke · John · Acts</p><p class="hint">Phase 5 review draft. Events with uncertain relative order are identified; this is an initial set, not yet the complete earthly ministry. Open each KJV reference for the full Scripture text.</p>'+rows+'</div>';
}
