// Private, user-loaded Cebuano hymn adapter for the existing presentation controller.
// Nothing is bundled, uploaded or stored. Unknown chorus boundaries remain unclassified.
const FOTPrivateHymnSlides = (() => {
  function build(record) {
    if (!record || record.language !== 'ceb' || !/^(?:[1-9]|[1-9][0-9]|1[0-9][0-9]|2[0-4][0-9]|25[0-4])$/.test(String(record.number)) ||
        typeof record.title !== 'string' || !record.title.trim() ||
        typeof record.raw_body !== 'string' || !record.raw_body.trim()) return null;
    const title = String(record.number) + ' · ' + record.title.trim();
    // Blank lines are the only trusted boundaries; do not silently interpret refrains.
    const blocks = record.raw_body.replace(/\r\n?/g,'\n').split(/\n\s*\n/).filter(x=>x.trim());
    const slides=[PresentationSlides.opening('title',title,'private-hymn-title')];
    for(let i=0;i<blocks.length;i++){
      const body=blocks[i].trim();
      const safe=body.replace(/[&<>\"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[ch]));
      slides.push({title:'Part '+(i+1),html:'<p style="white-space:pre-wrap">'+safe+'</p>',kind:'point',sourceId:'private-hymn-part-'+i,chunk:0});
    }
    return {title,slides,partCount:blocks.length};
  }
  return Object.freeze({build});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FOTPrivateHymnSlides;
