// Phase 4 presentation preview. Session-only, desktop only; never rewrites source lessons.
const Presentation = (() => {
  let root, paper, label, slides=[], index=0, timer=0, seconds=12, origin='', resume=false, lessonTitle='', edition='KJV', buildRevision=0, gospelEventIndex=null;
  const available=()=>typeof window!=='undefined'&&typeof matchMedia==='function'&&typeof teachingDesktopAvailable==='function'&&teachingDesktopAvailable();
  const isLesson=()=>/^#\/study\/(theo|lesson)\//.test(location.hash);
  const stop=()=>{clearInterval(timer);timer=0;};
  const visible=()=>root&&!root.hidden;
  const textOnly=el=>el.textContent.replace(/\s+/g,' ').trim();
  function chunks(text,limit=360){
    const words=text.split(/\s+/),out=[];let part='';
    for(const word of words){if(part&&(part+' '+word).length>limit){out.push(part);part='';}part+=(part?' ':'')+word;}
    if(part)out.push(part);return out;
  }
  async function build(){
    const page=document.querySelector('#view .page');if(!page)return [];
    const title=textOnly(page.querySelector('h1')||page);lessonTitle=title;
    const result=[{title,html:'',kind:'title'}];
    const emit=(heading,body)=>{
      if(!body)return;
      for(const part of chunks(body,420))result.push({title:heading,html:'<p>'+esc(part)+'</p>',kind:'point'});
    };
    const scripture=async node=>{
      const refs=[...node.querySelectorAll('a[data-ref]')];
      for(const a of refs){
        const ref=refFromData(a.dataset.ref);
        if(!ref?.b||!ref?.c)continue;
        try{
          // Read complete KJV text in bounded batches; never use the preview's four-verse limit.
          const full=await verses(ref,edition,10000);
          let current=[];
          for(const v of full){
            const length=[...current,v].reduce((n,x)=>n+x.t.length+12,0);
            if(current.length&&length>420){result.push(verseSlide(ref,current));current=[];}
            current.push(v);
          }
          if(current.length)result.push(verseSlide(ref,current));
          if(full.more)result.push({title:refName(ref),html:'<p>Passage exceeds the supported reading limit. Open in Bible for the remainder.</p>',kind:'notice',ref});
        }catch{result.push({title:refName(ref),html:'<p>Scripture could not be loaded. Open in Bible to read it.</p>',kind:'notice',ref});}
      }
    };
    // Walk semantic sections once. Never collect nested headings and paragraphs twice.
    let heading=title;
    const container=page;
    const sections=[...container.querySelectorAll('h2,.lpt,.quote,.wcard,.mis,p.lead,p:not(.hint):not(.meta),.lvl > h2')];
    for(const el of sections){
      if(el.closest('.lpt')&&el!==el.closest('.lpt'))continue;
      if(el.closest('.quote')&&el!==el.closest('.quote'))continue;
      if(el.closest('.row.between,.crumbs,nav,.filters,.controls,.bbar'))continue;
      if(el.closest('.wcard,.mis')&&el!==el.closest('.wcard,.mis'))continue;
      if(el.matches('h2')){
        heading=textOnly(el);
        if(heading)result.push({title:heading,html:'',kind:'section'});
      }else if(el.matches('.lpt')){
        const h=textOnly(el.querySelector('h2,h3')||el);
        if(h){heading=h;result.push({title:h,html:'',kind:'section'});}
        for(const p of el.querySelectorAll(':scope > p'))emit(heading,textOnly(p));
        for(const quote of el.querySelectorAll('.quote'))await scripture(quote);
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
        if(el.closest('.quote,.lpt,.wcard,.mis'))continue;
        emit(heading,textOnly(el));
      }
    }
    return result;
  }
  function verseSlide(ref,items){
    const html=items.map(v=>'<p><sup>'+v.c+':'+v.v+'</sup> '+esc(v.t)+'</p>').join('');
    return {title:refName(ref)+' · '+edition,html,kind:'verse',ref,firstVerse:items[0]?.c+':'+items[0]?.v};
  }
  function show(){
    if(!slides.length)return;
    const slide=slides[index];
    const opening=slide.kind==='title'||slide.kind==='section';
    paper.classList.toggle('presentation-opening',opening);
    paper.innerHTML=opening
      ? '<div class="presentation-centered"><h1>'+esc(slide.title)+'</h1></div>'
      : '<div class="presentation-lesson-title">'+esc(lessonTitle)+'</div>'+
        '<h2 class="presentation-topic">'+esc(slide.title)+'</h2><div class="presentation-body">'+slide.html+'</div>';
    paper.scrollTop=0;
    label.textContent=(index+1)+' / '+slides.length;
    root.querySelector('[data-present-prev]').disabled=index===0;
    root.querySelector('[data-present-next]').disabled=index===slides.length-1;
    root.querySelector('[data-present-ref]').hidden=!slide.ref;
    root.querySelector('[data-present-play]').textContent=timer?'Pause':'Play';
  }
  function move(delta){index=Math.max(0,Math.min(slides.length-1,index+delta));show();if(timer&&index===slides.length-1)stop();}
  function close(keep=false){if(!keep)++buildRevision;stop();if(root)root.hidden=true;document.body.classList.remove('presenting');resume=keep;document.querySelector('#present-return')?.toggleAttribute('hidden',!keep);}
  async function open(){
    if(!available()||!isLesson())return;
    gospelEventIndex=null;origin=location.hash;resume=false;stop();root.hidden=false;document.body.classList.add('presenting');
    paper.textContent='Preparing complete lesson and Scripture slides…';
    const revision=++buildRevision;slides=await build();if(revision!==buildRevision)return;index=0;
    if(!slides.length){close();return;}show();root.querySelector('[data-present-close]').focus();
  }
  async function changeEdition(value){
    if(!['KJV','ADB','BUGNA'].includes(value)||value===edition)return;
    const old=slides[index], oldIndex=index;
    edition=value;stop();paper.textContent='Loading Scripture translation…';
    const revision=++buildRevision;
    if(gospelEventIndex!==null){await presentGospelEvent(gospelEventIndex,{preserveSlide:true,revision});return;}
    const rebuilt=await build();if(revision!==buildRevision)return;
    slides=rebuilt;
    if(old?.ref){const match=slides.findIndex(s=>s.kind===old.kind&&s.ref&&refData(s.ref)===refData(old.ref));index=match>=0?match:Math.min(oldIndex,slides.length-1);}
    else index=Math.min(oldIndex,slides.length-1);
    show();
  }
  async function presentGospelEvent(eventIndex,{preserveSlide=false,revision=null}={}){
    const event=typeof GOSPEL_HARMONY!=='undefined'&&GOSPEL_HARMONY[eventIndex];
    if(!event||!available())return;
    const prior=preserveSlide?slides[index]:null;
    const priorIndex=index;
    const currentRevision=revision===null?++buildRevision:revision;
    gospelEventIndex=eventIndex;
    stop();if(!preserveSlide){origin=location.hash;resume=false;}
    root.hidden=false;document.body.classList.add('presenting');
    lessonTitle='Chronological Gospel Harmony';
    const [title,refs,note]=event;
    const nextSlides=[{title:(eventIndex+1)+'. '+title,html:'',kind:'title'},{title,html:'<p>'+esc(note)+'</p>',kind:'point'}];
    paper.textContent='Loading Scripture…';
    for(const ref of refList(refs)){
      try{
        const all=await verses(ref,edition,10000);
        let batch=[];
        for(const verse of all){
          if(batch.length&&[...batch,verse].reduce((n,x)=>n+x.t.length+12,0)>420){nextSlides.push(verseSlide(ref,batch));batch=[];}
          batch.push(verse);
        }
        if(batch.length)nextSlides.push(verseSlide(ref,batch));
      }catch{nextSlides.push({title:refName(ref),html:'<p>Open this passage in the Bible to load its text.</p>',kind:'notice',ref});}
    }
    if(currentRevision!==buildRevision)return;
    slides=nextSlides;
    if(prior?.ref){
      const priorVerse=prior.firstVerse;
      const match=slides.findIndex(slide=>slide.kind===prior.kind&&slide.ref&&refData(slide.ref)===refData(prior.ref)&&slide.firstVerse===priorVerse);
      const fallback=slides.findIndex(slide=>slide.kind===prior.kind&&slide.ref&&refData(slide.ref)===refData(prior.ref));
      index=match>=0?match:fallback>=0?fallback:Math.min(priorIndex,slides.length-1);
    }else index=preserveSlide?Math.min(priorIndex,slides.length-1):0;
    show();
  }
  function play(){if(timer){stop();show();return;}timer=setInterval(()=>{if(index<slides.length-1)move(1);else{stop();show();}},seconds*1000);show();}
  function init(){
    if(!available())return;
    root=document.createElement('section');root.id='presentation-overlay';root.hidden=true;root.setAttribute('aria-label','Lesson presentation');
    root.innerHTML='<header><button data-present-close type="button">Exit presentation</button><button data-present-prev type="button">◀ Previous</button><output id="presentation-count"></output><button data-present-next type="button">Next ▶</button><button data-present-play type="button">Play</button><label>Translation <select data-present-edition aria-label="Scripture translation"><option value="KJV">EN · KJV</option><option value="ADB">TL · ADB</option><option value="BUGNA">CEB · BUGNA</option></select></label><label>Seconds <input data-present-seconds type="number" min="3" max="300" value="12"></label><button data-present-ref type="button" hidden>Open in Bible</button></header><article id="presentation-paper" tabindex="-1"></article>';
    document.body.append(root);paper=root.querySelector('#presentation-paper');label=root.querySelector('#presentation-count');
    const launch=document.createElement('button');launch.id='present-launch';launch.type='button';launch.textContent='Present Lesson';launch.onclick=open;
    const back=document.createElement('button');back.id='present-return';back.type='button';back.hidden=true;back.textContent='Return to Presentation';back.onclick=()=>{if(origin!==location.hash){location.hash=origin;return;}resume=false;back.hidden=true;root.hidden=false;document.body.classList.add('presenting');show();};
    document.body.append(back);
    root.onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b.hasAttribute('data-present-close'))close();
      if(b.hasAttribute('data-present-prev'))move(-1);
      if(b.hasAttribute('data-present-next'))move(1);
      if(b.hasAttribute('data-present-play'))play();
      if(b.hasAttribute('data-present-ref')){const r=slides[index].ref;if(r){close(true);location.hash=refUrl(r);}}
    };
    root.querySelector('[data-present-edition]').onchange=e=>changeEdition(e.target.value);
    root.querySelector('[data-present-seconds]').onchange=e=>{seconds=Math.max(3,Math.min(300,+e.target.value||12));e.target.value=seconds;if(timer){stop();play();}};
    document.addEventListener('keydown',e=>{if(!visible()||e.target.matches('input,select,textarea'))return;
      if(e.key==='Escape'){e.preventDefault();close();}
      if(['ArrowRight','ArrowDown','PageDown',' '].includes(e.key)){e.preventDefault();move(1);}
      if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();move(-1);}
    });
    const sync=()=>{
      if(resume&&location.hash===origin){back.hidden=true;resume=false;root.hidden=false;document.body.classList.add('presenting');show();}
      const page=document.querySelector('#view .page');
      launch.remove();if(isLesson()&&page){const h=page.querySelector('h1');if(h)h.after(launch);else page.prepend(launch);}
    };
    new MutationObserver(()=>{if(!visible())sync();}).observe(document.getElementById('view'),{childList:true,subtree:false});
    addEventListener('hashchange',()=>{if(visible())close(true);setTimeout(sync,0);});
    sync();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  return {open,close,presentGospelEvent};
})();
