// Phase 4 presentation preview. Session-only, desktop only; never rewrites source lessons.
// Shared presentation slide model. Source adapters own content order; the model owns pagination.
const PresentationSlides = (() => {
  const limit=420;
  const opening=(kind,title,sourceId)=>({title,html:'',kind,sourceId});
  function text(title,body,sourceId,{split=true}={}){
    if(!body)return [];
    const parts=[];
    if(!split)parts.push(body);
    else{
      let part='';
      for(const word of body.split(/\s+/)){
        if(part&&(part+' '+word).length>limit){parts.push(part);part='';}
        part+=(part?' ':'')+word;
      }
      if(part)parts.push(part);
    }
    return parts.map((part,chunk)=>({title,html:'<p>'+esc(part)+'</p>',kind:'point',sourceId,chunk}));
  }
  const coordinate=v=>v.c+':'+v.v;
  const verseKey=value=>{const [c,v]=value.split(':').map(Number);return c*1000+v;};
  const notice=(ref,sourceId,message,edition)=>({title:refName(ref,edition),html:'<p>'+esc(message)+'</p>',kind:'notice',ref,sourceId});
  async function scripture(ref,edition,sourceId,{failure='Scripture could not be loaded. Open in Bible to read it.'}={}){
    try{
      const all=await verses(ref,edition,10000),result=[];
      let batch=[],length=0;
      const flush=()=>{
        if(!batch.length)return;
        const html=batch.map(v=>'<p><sup>'+coordinate(v)+'</sup> '+esc(v.t)+'</p>').join('');
        result.push({title:refName(ref,edition)+' · '+edition,html,kind:'verse',ref,sourceId,
          firstVerse:coordinate(batch[0]),lastVerse:coordinate(batch[batch.length-1])});
        batch=[];length=0;
      };
      for(const v of all){
        const size=v.t.length+12;
        if(batch.length&&length+size>limit)flush();
        batch.push(v);length+=size;
      }
      flush();
      if(all.more)result.push(notice(ref,sourceId,'Passage exceeds the supported reading limit. Open in Bible for the remainder.',edition));
      else if(!result.length)result.push(notice(ref,sourceId,failure,edition));
      return result;
    }catch{return [notice(ref,sourceId,failure,edition)];}
  }
  function restoreIndex(deck,prior,priorIndex=0){
    if(!deck.length)return 0;
    if(prior){
      const sameSource=slide=>slide.sourceId===prior.sourceId;
      const exact=deck.findIndex(slide=>{
        if(!sameSource(slide)||slide.kind!==prior.kind)return false;
        if(prior.kind==='verse'){
          if(!prior.firstVerse||!slide.firstVerse||!slide.lastVerse)return false;
          const target=verseKey(prior.firstVerse);
          return verseKey(slide.firstVerse)<=target&&target<=verseKey(slide.lastVerse);
        }
        return slide.chunk===prior.chunk&&(slide.part||0)===(prior.part||0);
      });
      if(exact>=0)return exact;
      const sameKind=deck.findIndex(slide=>sameSource(slide)&&slide.kind===prior.kind);
      if(sameKind>=0)return sameKind;
      const source=deck.findIndex(sameSource);
      if(source>=0)return source;
    }
    return Math.max(0,Math.min(priorIndex,deck.length-1));
  }
  // Divides a slide that is taller than the screen into more slides: whole verses first, then word ends.
  // Every word is kept, in order; the letters are not made smaller.
  function paginate(slide,fits){
    if(!['verse','point','notice'].includes(slide.kind)||fits(slide))return [slide];
    const blocks=[...slide.html.matchAll(/<p>(?:<sup>([^<]*)<\/sup> )?([\s\S]*?)<\/p>/g)].map(m=>({at:m[1],words:m[2].split(' ')}));
    const html=page=>page.map(b=>'<p>'+(b.at&&!b.continued?'<sup>'+b.at+'</sup> ':'')+b.words.join(' ')+'</p>').join('');
    const size=b=>b.words.join(' ').length;
    const room=page=>fits({...slide,html:html(page)});
    const pack=most=>{
      const pages=[];let page=[],used=0;
      const close=()=>{if(page.length)pages.push(page);page=[];used=0;};
      for(const block of blocks){
        if(page.length&&used+size(block)>most)close();
        if(room([...page,block])){page.push(block);used+=size(block);continue;}
        close();
        if(room([block])){page=[block];used=size(block);continue;}
        let rest=block.words,continued=false;
        while(rest.length){
          let low=1,high=rest.length;
          while(low<high){const mid=Math.ceil((low+high)/2);if(room([{at:block.at,continued,words:rest.slice(0,mid)}]))low=mid;else high=mid-1;}
          // Parts of similar length, so the last slide is not left with a few words.
          const take=low>=rest.length?rest.length:Math.ceil(rest.length/Math.ceil(rest.length/low));
          pages.push([{at:block.at,continued,words:rest.slice(0,take)}]);
          rest=rest.slice(take);continued=true;
        }
      }
      close();return pages;
    };
    let pages=pack(Infinity);
    if(pages.length>1){
      const even=pack(Math.ceil(blocks.reduce((n,b)=>n+size(b),0)/pages.length)+40);
      if(even.length===pages.length)pages=even;
    }
    return pages.map((page,part)=>({...slide,html:html(page),part,
      ...(slide.kind==='verse'?{firstVerse:page[0].at,lastVerse:page[page.length-1].at}:{})}));
  }
  return {opening,text,scripture,restoreIndex,paginate};
})();

const Presentation = (() => {
  let root, paper, label, slides=[], whole=[], measured='', resized=0, index=0, timer=0, seconds=12, origin='', resume=false, lessonTitle='', edition='KJV', chosen='', stale=false, buildRevision=0, gospelEventIndex=null, charting=false, loading=false, anchor=null, hymnDeck=null, hymnLock=null;
  const available=()=>typeof window!=='undefined'&&typeof matchMedia==='function'&&typeof teachingDesktopAvailable==='function'&&teachingDesktopAvailable();
  const isLesson=()=>/^#\/study\/(gospel-roads\/three-standards$|(theo|visuals|lesson(?!\/comparative|\/bible-notes(?:\/(?:law|history|wisdom|major|minor|gospels|acts|paul|general|revelation))?$))\/)/.test(location.hash)||/^#\/study\/(?:lesson\/)?comparative\/(?!(?:organizations|movements|ideologies|fraternal|worldviews|roman-catholicism)$)[^/]+/.test(location.hash)||/^#\/study\/(term|name)\/./.test(location.hash);
  const stop=()=>{clearInterval(timer);timer=0;};
  const visible=()=>root&&!root.hidden;
  const textOnly=el=>el.textContent.replace(/\s+/g,' ').trim();
  async function build(requestedEdition){
    const page=document.querySelector('#view .page');if(!page)return {title:'',slides:[]};
    const title=textOnly(page.querySelector('h1')||page);
    const result=[PresentationSlides.opening('title',title,'lesson-title')];
    let ordinal=0;
    const source=()=> 'lesson-'+(++ordinal);
    const emit=(heading,body)=>result.push(...PresentationSlides.text(heading,body,source()));
    const scripture=async node=>{
      for(const a of node.querySelectorAll('a[data-ref]')){
        const ref=refFromData(a.dataset.ref);
        if(!ref?.b||!ref?.c)continue;
        const found=await PresentationSlides.scripture(ref,requestedEdition,source());
        result.push(...(event?found.map(slide=>({...slide,event})):found));
      }
    };
    // Walk semantic sections once. Never collect nested headings and paragraphs twice.
    let heading=title,event='';
    // In a Jesus lesson the name of the event stays on its Scripture slides.
    const named=Boolean(page.querySelector('.jesus-lesson'));
    const graphics=typeof LessonFigures!=='undefined'?LessonFigures.selector:'';
    const draw=el=>result.push(...LessonFigures.slides(el,heading,source(),slide=>fits(slide,title)));
    const container=page;
    // Written glossary entries and profiles: their facts, lists, tables and words are part of the teaching.
    const written=Boolean(page.querySelector('.enc-sec'));
    const extra=written?',.enc-sec li,.enc-facts tr,.enc-sec .ltbl tbody tr,.enc-sec .word,[data-places] li':'';
    const sections=[...container.querySelectorAll('h2,.lpt,.quote,.wcard,.mis,p.lead,p:not(.hint):not(.meta):not(.jl-event),.lvl > h2'+(graphics&&','+graphics)+extra)];
    for(const el of sections){
      if(written){
        const box=el.closest('.enc-sec');
        if(el.matches('p')&&el.querySelector(':scope > a.btn'))continue; // a button, not teaching
        if(el.matches('.enc-cats')||(box&&!box.querySelector(':scope > p,:scope > ul,:scope > ol,:scope > .tblw,:scope > .word,:scope > .quote')))continue; // a row of links only
        if(el.closest('.word')&&el!==el.closest('.word'))continue;
        const cell=x=>{const basis=x.querySelector('.basis'),text=textOnly(x);return basis?text.slice(0,-textOnly(basis).length).trim()+' ('+textOnly(basis)+')':text;};
        if(el.matches('h2')&&box){heading=cell(el);result.push(PresentationSlides.opening('section',heading,source()));continue;}
        if(el.matches('.word')){emit(heading,[...el.querySelectorAll(':scope > b,:scope > span,:scope > a,:scope > p')].map(textOnly).join(' — '));continue;}
        if(el.matches('tr')){const [name,...rest]=el.children;emit(heading,textOnly(name)+': '+rest.map(cell).join('. '));continue;}
        if(el.matches('li')){emit(heading,textOnly(el));continue;}
        if(el.matches('.enc-refs')){await scripture(el);continue;}
      }
      if(el.closest('.lpt')&&el!==el.closest('.lpt'))continue;
      if(el.closest('.quote')&&el!==el.closest('.quote'))continue;
      if(graphics&&el.matches(graphics)){draw(el);continue;} // first: a diagram may also be a lesson section
      if(el.closest('.row.between,.crumbs,nav,.filters,.controls,.bbar'))continue;
      if(el.closest('.wcard,.mis')&&el!==el.closest('.wcard,.mis'))continue;
      if(el.matches('h2')){
        heading=textOnly(el);
        const lines=[];
        for(let next=el.nextElementSibling;next?.matches('.jl-event');next=next.nextElementSibling)lines.push(textOnly(next));
        event=named?heading:'';
        if(heading)result.push({...PresentationSlides.opening('section',heading,source()),...(lines.length?{lines}:{})});
      }else if(el.matches('.lpt')){
        const from=result.length;
        const h=textOnly(el.querySelector('h2,h3')||el);
        if(h){heading=h;result.push(PresentationSlides.opening('section',h,source()));}
        for(const p of el.querySelectorAll(':scope > p'))emit(heading,textOnly(p));
        if(graphics)el.querySelectorAll(graphics).forEach(draw);
        // Comparison rows of the comparative studies: teaching, Biblical Truth — Rightly Divided, then the KJV passages.
        for(const row of el.querySelectorAll('.cmp-table tbody tr')){
          for(const p of row.querySelectorAll('p'))emit(p.closest('td').dataset.label,textOnly(p));
          await scripture(row);
        }
        for(const quote of el.querySelectorAll('.quote'))await scripture(quote);
        // A doctrinal comparison names its part on every slide, so a projected verse is never mistaken for the other side.
        if(el.dataset.part)for(let i=from;i<result.length;i++)result[i]={...result[i],event:el.dataset.part};
      }else if(el.matches('.wcard')){
        const word=el.querySelector('.orig')?.textContent?.trim()||'Original-language word';
        const strong=el.querySelector('a[href^="#/words/"]')?.textContent?.trim()||'';
        const transliteration=el.querySelector('i')?.textContent?.trim()||'';
        emit(heading,[word,transliteration,strong].filter(Boolean).join(' — '));
        for(const p of el.querySelectorAll('p')){
          if(p.querySelector('.orig'))continue;
          emit(heading,textOnly(p));
        }
        await scripture(el);
      }else if(el.matches('.mis')){
        for(const p of el.querySelectorAll('p'))emit(heading,textOnly(p));
        for(const quote of el.querySelectorAll('.quote'))await scripture(quote);
      }else if(el.matches('.quote')){
        await scripture(el);
      }else if(el.matches('p')){
        if(el.closest('.quote,.lpt,.wcard,.mis,figure'))continue; // a drawing's caption is part of its slide
        emit(heading,textOnly(el));
      }
    }
    return {title,slides:result};
  }
  // The chart itself, as pictures (Bible Drawing 71): the whole seven years, then the judgments two at a time.
  function chartDeck(){
    const title=Trib.word('title');
    return {title,slides:[{title,svg:Trib.overview()},...Trib.slides()].map((s,i)=>({title:s.title,html:s.svg,kind:'art',bare:i===0,sourceId:'chart-'+i}))};
  }
  async function buildGospel(eventIndex,requestedEdition){
    const [title,refs,note]=GOSPEL_HARMONY[eventIndex];
    const prefix='gospel-'+eventIndex;
    const allRefs=typeof gospelAllRefs==='function'?gospelAllRefs(eventIndex):refs,why=typeof gospelWhyText==='function'?gospelWhyText(eventIndex):'';
    const nextSlides=[PresentationSlides.opening('title',(eventIndex+1)+'. '+title,prefix+'-title'),
      ...PresentationSlides.text(title,note,prefix+'-note',{split:false}),
      ...(why?PresentationSlides.text('Why it is here',why,prefix+'-why',{split:false}):[])];
    let ordinal=0;
    for(const ref of refList(allRefs)){
      nextSlides.push(...await PresentationSlides.scripture(ref,requestedEdition,prefix+'-ref-'+(++ordinal),
        {failure:'Open this passage in the Bible to load its text.'}));
    }
    return {title:'Chronological Gospel Harmony',slides:nextSlides};
  }
  const body=(slide,heading)=>slide.kind==='art'?(slide.bare?'':'<h2 class="presentation-topic">'+esc(slide.title)+'</h2>')+'<div class="presentation-art">'+slide.html+'</div>':
    '<div class="presentation-lesson-title">'+(slide.event?'<span class="presentation-event">'+esc(slide.event)+'</span> <small>'+esc(heading)+'</small>':esc(heading))+'</div>'+
    '<h2 class="presentation-topic">'+esc(slide.title)+'</h2><div class="presentation-body">'+slide.html+'</div>';
  const openingBody=slide=>'<div class="presentation-centered"><h1>'+esc(slide.title)+'</h1>'+(slide.lines||[]).map(line=>'<p class="presentation-label">'+esc(line)+'</p>').join('')+'</div>';
  const layout=()=>[paper.clientWidth,paper.clientHeight,getComputedStyle(paper).fontSize].join(' ');
  // Measures a table slide on the real page, then puts the page back. No frame is painted in between.
  function fits(slide,heading){
    const keep=paper.innerHTML;paper.dataset.kind=slide.kind;paper.innerHTML=body(slide,heading);
    const ok=paper.scrollHeight<=paper.clientHeight+1;
    paper.innerHTML=keep;delete paper.dataset.kind;return ok;
  }
  // Divides the deck for this screen and letter size, so that no slide has to be scrolled.
  function arrange(){
    measured=layout();
    if(hymnDeck)return whole; // hymn slides keep their verses together, as before
    const keep=paper.innerHTML,kind=paper.dataset.kind,centred=paper.classList.contains('presentation-opening');
    const jump=root.querySelector('[data-present-ref]'),hidden=jump.hidden,count=label.textContent;
    // Measured with the tallest toolbar a slide can have.
    jump.hidden=false;label.textContent='888 / 888';
    paper.classList.remove('presentation-opening');
    const fits=slide=>{paper.dataset.kind=slide.kind;paper.innerHTML=body(slide,lessonTitle);return paper.scrollHeight<=paper.clientHeight+1;};
    const deck=whole.flatMap(slide=>PresentationSlides.paginate(slide,fits));
    paper.innerHTML=keep;paper.classList.toggle('presentation-opening',centred);
    if(kind)paper.dataset.kind=kind;else delete paper.dataset.kind;
    jump.hidden=hidden;label.textContent=count;
    return deck;
  }
  // After the screen or the letter size changes, the slides are divided again and the place is kept.
  function reflow(){
    if(!visible()||loading||!whole.length||layout()===measured)return false;
    const prior=anchor||slides[index],priorIndex=index;
    slides=arrange();
    index=PresentationSlides.restoreIndex(slides,prior,priorIndex);
    anchor=prior||slides[index];
    if(timer&&index===slides.length-1)stop();
    show();return true;
  }
  // A single row that is still too tall gets smaller letters; it is never cut off.
  function shrink(){
    const box=paper.querySelector('.presentation-body');if(!box||paper.dataset.kind!=='table')return;
    box.style.fontSize='';
    for(let size=parseFloat(getComputedStyle(box).fontSize);paper.scrollHeight>paper.clientHeight+1&&size>18;)box.style.fontSize=(size-=2)+'px';
  }
  function show(){
    if(loading||!slides.length)return;
    const slide=slides[index];
    const opening=slide.kind==='title'||slide.kind==='section';
    paper.classList.toggle('presentation-opening',opening);
    paper.dataset.kind=slide.kind;
    paper.innerHTML=opening?openingBody(slide):body(slide,lessonTitle);
    shrink();
    // A very long title on a small screen is set smaller, so that it is all seen.
    const big=opening&&paper.querySelector('h1');
    if(big)for(let size=parseFloat(getComputedStyle(big).fontSize);paper.scrollHeight>paper.clientHeight+1&&size>28;)big.style.fontSize=(size-=4)+'px';
    paper.translate=!(slide.ref||hymnDeck||slide.kind==='art');
    paper.scrollTop=0;
    label.textContent=(index+1)+' / '+slides.length;
    root.querySelector('[data-present-prev]').disabled=index===0;
    root.querySelector('[data-present-next]').disabled=index===slides.length-1;
    root.querySelector('[data-present-ref]').hidden=!slide.ref;
    root.querySelector('[data-present-play]').textContent=timer?'Pause':'Play';
    root.querySelector('[data-present-play]').disabled=index===slides.length-1;
  }
  function move(delta){
    if(loading||!slides.length)return;
    index=Math.max(0,Math.min(slides.length-1,index+delta));
    anchor=slides[index];
    if(timer&&index===slides.length-1)stop();
    show();
  }
  function close(keep=false){
    keep=keep&&!loading&&slides.length>0;
    ++buildRevision;loading=false;stop();if(root){root.hidden=true;root.querySelector('[data-present-lock-hymn]').hidden=true;}
    document.body.classList.remove('presenting');resume=keep;
    if(hymnLock&&!keep)whole=[]; // a locked hymn's words are not kept
    if(hymnLock&&!keep){hymnDeck=null;slides=[];anchor=null;lessonTitle='';hymnLock=null;}
    document.querySelector('#present-return')?.toggleAttribute('hidden',!keep);
  }
  function preparing(message){
    loading=true;stop();delete paper.dataset.kind;paper.textContent=message;label.textContent='';
    paper.classList.remove('presentation-opening');
    for(const action of ['prev','next','play'])root.querySelector('[data-present-'+action+']').disabled=true;
    root.querySelector('[data-present-play]').textContent='Play';
    root.querySelector('[data-present-ref]').hidden=true;
  }
  async function rebuild(requestedEdition,{preserveSlide=false,message,focus=false}={}){
    const prior=preserveSlide?(anchor||slides[index]):null,priorIndex=preserveSlide?index:0;
    const revision=++buildRevision,route=origin,eventIndex=gospelEventIndex;
    preparing(message);
    let deck;
    try{deck=hymnDeck || (charting?chartDeck():eventIndex===null?await build(requestedEdition):await buildGospel(eventIndex,requestedEdition));}
    catch{deck=null;}
    if(revision!==buildRevision||!visible()||location.hash!==route)return;
    if(!deck?.slides.length){loading=false;close();return;}
    whole=deck.slides;lessonTitle=deck.title;
    await document.fonts?.ready;
    if(revision!==buildRevision||!visible()||location.hash!==route)return;
    slides=arrange();loading=false;
    index=PresentationSlides.restoreIndex(slides,prior,priorIndex);
    anchor=prior||slides[index];
    show();
    if(focus)root.querySelector('[data-present-close]').focus();
  }
  function pickEdition(){
    edition=chosen||ED();
    root.querySelector('[data-present-edition]').value=edition;
    const back=root.querySelector('[data-present-language]');
    back.hidden=!chosen||Boolean(hymnDeck);
    if(!back.hidden){back.textContent=useTopText();back.title=chosenNote(edition);}
  }
  // After a language change, a parked presentation is redrawn in the new Bible at the same slide.
  function refresh(){if(!stale)return false;stale=false;if(hymnDeck)return false;pickEdition();rebuild(edition,{preserveSlide:true,message:'Loading Scripture translation…'});return true;}
  async function open(chart){
    if(!root||!available()||!isLesson())return;
    charting=chart===true;
    hymnDeck=null;hymnLock=null;gospelEventIndex=null;origin=location.hash;resume=false;stale=false;slides=[];index=0;anchor=null;
    document.querySelector('#present-return')?.toggleAttribute('hidden',true);
    root.hidden=false;document.body.classList.add('presenting');
    root.querySelector('[data-present-edition]').hidden=charting;pickEdition();
    await rebuild(edition,{message:'Preparing complete lesson and Scripture slides…',focus:true});
  }
  async function changeEdition(value){
    if(!['KJV','ADB','BUGNA'].includes(value)||value===edition||!visible())return;
    chosen=value===ED()?'':value;pickEdition();
    await rebuild(value,{preserveSlide:true,message:'Loading Scripture translation…'});
  }
  async function presentGospelEvent(eventIndex){
    const event=typeof GOSPEL_HARMONY!=='undefined'&&GOSPEL_HARMONY[eventIndex];
    if(!root||!event||!available())return;
    hymnDeck=null;hymnLock=null;charting=false;gospelEventIndex=eventIndex;origin=location.hash;resume=false;stale=false;slides=[];index=0;anchor=null;
    document.querySelector('#present-return')?.toggleAttribute('hidden',true);
    root.hidden=false;document.body.classList.add('presenting');
    root.querySelector('[data-present-edition]').hidden=false;pickEdition();
    await rebuild(edition,{message:'Loading Scripture…',focus:true});
  }
  async function presentDeck(deck){
    if(!root||!available()||!deck||!Array.isArray(deck.slides)||!deck.slides.length)return false;
    close();hymnDeck={title:String(deck.title||'Hymnal'),slides:deck.slides};
    hymnLock=typeof deck.onLock==='function'?deck.onLock:null;
    gospelEventIndex=null;origin=location.hash;resume=false;slides=[];index=0;anchor=null;
    document.querySelector('#present-return')?.toggleAttribute('hidden',true);
    root.hidden=false;document.body.classList.add('presenting');
    root.querySelector('[data-present-edition]').hidden=true;root.querySelector('[data-present-language]').hidden=true;
    root.querySelector('[data-present-lock-hymn]').hidden=!hymnLock;
    await rebuild(edition,{message:'Preparing hymn slides…',focus:true});
    return true;
  }
  function play(){
    if(loading||!slides.length||index===slides.length-1)return;
    if(timer){stop();show();return;}
    timer=setInterval(()=>move(1),seconds*1000);show();
  }
  function init(){
    if(!available())return;
    root=document.createElement('section');root.id='presentation-overlay';root.hidden=true;root.setAttribute('aria-label','Lesson presentation');
    root.innerHTML='<header><button data-present-close type="button">Exit presentation</button><button data-present-lock-hymn type="button" hidden>Lock Cebuano</button><button data-present-prev type="button">◀ Previous</button><output id="presentation-count"></output><button data-present-next type="button">Next ▶</button><button data-present-play type="button">Play</button><label>Translation <select data-present-edition aria-label="Scripture translation"><option value="KJV">EN · KJV</option><option value="ADB">TL · ADB</option><option value="BUGNA">CEB · BUGNA</option></select></label><button data-present-language type="button" hidden></button><label>Seconds <input data-present-seconds type="number" min="3" max="300" value="12"></label><button data-present-ref type="button" hidden>Open in Bible</button></header><article id="presentation-paper" tabindex="-1"></article>';
    document.body.append(root);paper=root.querySelector('#presentation-paper');label=root.querySelector('#presentation-count');
    const launch=document.createElement('button');launch.id='present-launch';launch.type='button';launch.textContent='Present Lesson';launch.onclick=()=>open();
    const chart=document.createElement('button');chart.id='present-chart';chart.type='button';chart.textContent='Present Chart';chart.onclick=()=>open(true);
    const back=document.createElement('button');back.id='present-return';back.type='button';back.hidden=true;back.textContent='Return to Presentation';back.onclick=()=>{if(origin!==location.hash){location.hash=origin;return;}resume=false;back.hidden=true;root.hidden=false;document.body.classList.add('presenting');if(!refresh()&&!reflow())show();};
    document.body.append(back);
    addEventListener('resize',()=>{clearTimeout(resized);resized=setTimeout(()=>{if(visible()&&!loading&&!reflow())shrink();},120);});
    root.onclick=e=>{
      const a=e.target.closest('a[href^="#"]');
      if(a){e.preventDefault();e.stopPropagation();if(a.dataset.tl)TL.goto=a.dataset.tl;close(true);location.hash=a.getAttribute('href');return;}
      const b=e.target.closest('button');if(!b)return;
      if(b.hasAttribute('data-present-lock-hymn')){const lock=hymnLock;close();hymnLock=null;hymnDeck=null;lock?.();return;}
      if(b.hasAttribute('data-present-close'))close();
      if(b.hasAttribute('data-present-language'))changeEdition(ED());
      if(b.hasAttribute('data-present-prev'))move(-1);
      if(b.hasAttribute('data-present-next'))move(1);
      if(b.hasAttribute('data-present-play'))play();
      if(b.hasAttribute('data-present-ref')&&!loading){const r=slides[index]?.ref;if(r){close(true);location.hash=refUrl(r);}}
    };
    document.addEventListener('fot-language',()=>{chosen='';stale=true;});
    root.querySelector('[data-present-edition]').onchange=e=>changeEdition(e.target.value);
    root.querySelector('[data-present-seconds]').onchange=e=>{seconds=Math.max(3,Math.min(300,+e.target.value||12));e.target.value=seconds;if(timer){stop();play();}};
    document.addEventListener('keydown',e=>{if(!visible()||e.target.matches('input,select,textarea'))return;
      if(e.key==='Escape'){e.preventDefault();close();}
      if(['ArrowRight','ArrowDown','PageDown',' '].includes(e.key)){e.preventDefault();move(1);}
      if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();move(-1);}
    });
    const sync=()=>{
      if(resume&&location.hash===origin){back.hidden=true;resume=false;root.hidden=false;document.body.classList.add('presenting');if(!refresh()&&!reflow())show();}
      const page=document.querySelector('#view .page');
      launch.remove();chart.remove();if(isLesson()&&page){const h=page.querySelector('h1');if(h)h.after(launch);else page.prepend(launch);
        if(page.querySelector('.trib-list'))launch.after(' ',chart);}
    };
    new MutationObserver(()=>{if(!visible())sync();}).observe(document.getElementById('view'),{childList:true,subtree:false});
    addEventListener('hashchange',()=>{if(visible())close(true);setTimeout(sync,0);});
    sync();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  return {open,close,presentGospelEvent,presentDeck};
})();
