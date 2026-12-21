// FOT hymnal browser: explicit, isolated mount. No bundled lyrics or startup work.
const FOTHymnalView = (() => {
  function mount(target, records, doc = document) {
    const hymns = FOTHymnal.normalize(records);
    let current = null, index = 0;
    const root = doc.createElement('section');
    root.className = 'fot-hymnal-view';
    const title = doc.createElement('h2');title.textContent = 'Hymnal';
    const search = doc.createElement('input');search.type='search';search.placeholder='Search number or title';search.setAttribute('aria-label','Search hymns');
    const language = doc.createElement('select');language.setAttribute('aria-label','Hymn language');
    for(const [code,label] of [['all','All languages'],['en','English'],['ceb','Cebuano / Bisaya'],['tl','Tagalog']]){
      const opt=doc.createElement('option');opt.value=code;opt.textContent=label;language.appendChild(opt);
    }
    const list = doc.createElement('div');list.className='fot-hymnal-results';
    const reader = doc.createElement('article');reader.className='fot-hymnal-reader';reader.setAttribute('aria-live','polite');
    const controls=doc.createElement('div');
    const previous=doc.createElement('button');previous.textContent='Previous';
    const next=doc.createElement('button');next.textContent='Next';
    controls.append(previous,next);
    reader.appendChild(controls);
    const present=doc.createElement('button');present.type='button';present.textContent='Present Hymn';
    present.onclick=()=>{const deck=typeof FOTHymnSlides!=='undefined'&&FOTHymnSlides.build(current);if(deck&&typeof Presentation!=='undefined')Presentation.presentDeck(deck);};
    reader.appendChild(present);
    const content=doc.createElement('div');reader.appendChild(content);
    function show(){
      content.replaceChildren();
      if(!current){present.hidden=true;return;}
      present.hidden=!(typeof FOTHymnSlides!=='undefined'&&FOTHymnSlides.build(current));
      const heading=doc.createElement('h3');heading.textContent=current.number+' — '+current.title;content.appendChild(heading);
      const parts=current.verses.map((text,i)=>({label:'Verse '+(i+1),text}));
      if(current.chorus)parts.push({label:'Chorus',text:current.chorus});
      if(!parts.length){const p=doc.createElement('p');p.textContent='Lyrics unavailable until rights review.';content.appendChild(p);}
      else {
        index=Math.max(0,Math.min(index,parts.length-1));
        const h=doc.createElement('h4');h.textContent=parts[index].label;
        const p=doc.createElement('p');p.textContent=parts[index].text;p.style.whiteSpace='pre-wrap';
        content.append(h,p);
      }
      previous.disabled=!parts.length||index===0;
      next.disabled=!parts.length||index===parts.length-1;
    }
    function filter(){
      list.replaceChildren();
      const q=search.value.trim().toLocaleLowerCase();
      for(const hymn of hymns.filter(h=>(language.value==='all'||h.language===language.value)&&(!q||(h.number+' '+h.title).toLocaleLowerCase().includes(q)))){
        const button=doc.createElement('button');button.type='button';
        button.textContent=hymn.number+' · '+hymn.title+' ('+hymn.language+')';
        button.onclick=()=>{current=hymn;index=0;show();};
        list.appendChild(button);
      }
    }
    previous.onclick=()=>{if(current&&index>0){index--;show();}};
    next.onclick=()=>{if(current){index++;show();}};
    search.oninput=filter;language.onchange=filter;
    root.append(title,search,language,list,reader);
    target.appendChild(root);filter();
    return {element:root,dispose(){root.remove();}};
  }
  return Object.freeze({mount});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FOTHymnalView;
