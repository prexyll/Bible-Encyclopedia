// Private, user-loaded Cebuano hymn adapter for the existing presentation controller.
// Nothing is bundled, uploaded or stored. Unknown chorus boundaries remain unclassified.
const FOTPrivateHymnSlides = (() => {
  function build(record) {
    if (!record || record.language !== 'ceb' || !/^(?:[1-9]|[1-9][0-9]|1[0-9][0-9]|2[0-4][0-9]|25[0-4])$/.test(String(record.number)) ||
        typeof record.title !== 'string' || !record.title.trim() ||
        typeof record.raw_body !== 'string' || !record.raw_body.trim()) return null;
    const title = String(record.number) + ' · ' + record.title.trim();
    // Blank lines preserve source order; label only explicit stanza/refrain markers.
    const blocks = record.raw_body.replace(/\r\n?/g,'\n').split(/\n\s*\n/).filter(x=>x.trim());
    const slides=[PresentationSlides.opening('title',title,'private-hymn-title')];
    const warnings=[];
    const credits=[];
    const performanceNotes=[];
    for(let i=0;i<blocks.length;i++){
      const body=blocks[i].trim();
      const safe=body.replace(/[&<>\"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[ch]));
      const first=body.split('\n')[0].trim();
      // Only explicitly labelled credit blocks are excluded from projection.
      // Unlabelled names stay visible for review instead of risking lost lyrics.
      const credit=/^(?:words by|music by|lyrics by|author|composer|text by|tune by)\s*:/i.test(first);
      if(credit){credits.push({part:i+1,text:body});continue;}
      const instruction=/^(?:refrain|coro|chorus)\s*\(([^\n]*)\)\s*:/i.exec(first);
      if(instruction)performanceNotes.push({part:i+1,instruction:instruction[1]});
      const stanza=/^(\d{1,2})\s*[.)]\s+/.exec(first);
      const chorus=/^(?:coro|chorus|refrain)(?:\s*\([^\n]*\))?\s*:/i.test(first);
      const label=stanza?'Stanza '+stanza[1]:chorus?'Chorus / Refrain':'Part '+(i+1);
      if(!stanza&&!chorus)warnings.push({part:i+1,reason:'No explicit stanza or chorus marker'});
      slides.push({title:label,html:'<p style="white-space:pre-wrap">'+safe+'</p>',kind:'point',sourceId:'private-hymn-part-'+i,chunk:0});
    }
    return {title,slides,partCount:slides.length-1,warnings,credits,performanceNotes};
  }
  return Object.freeze({build});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FOTPrivateHymnSlides;
