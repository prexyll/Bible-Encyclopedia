// Hymn-to-slide adapter. Uses the existing Presentation controller, not a second player.
const FOTHymnSlides = (() => {
  function build(hymn) {
    if (!hymn || !['public-domain','licensed','permission'].includes(hymn.rights))
      return null;
    const title = hymn.number + ' · ' + hymn.title;
    const slides = [PresentationSlides.opening('title',title,'hymn-title')];
    let ordinal=0;
    // A collection record lists its unique parts once and the singing order separately.
    (hymn.order||[]).forEach((i,position)=>{
      const [kind,words]=hymn.parts[i];
      slides.push(...PresentationSlides.text(kind==='c'?'Chorus':'Verse '+(++ordinal),words,'hymn-part-'+position,{split:false}));
    });
    for(const verse of hymn.order?.length?[]:hymn.verses||[]){
      if(!verse.trim())continue;
      slides.push(...PresentationSlides.text('Verse '+(++ordinal),verse,'hymn-verse-'+ordinal,{split:false}));
    }
    if(!hymn.order?.length&&hymn.chorus?.trim())
      slides.push(...PresentationSlides.text('Chorus',hymn.chorus,'hymn-chorus',{split:false}));
    return slides.length>1?{title,slides}:null;
  }
  return Object.freeze({build});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FOTHymnSlides;
