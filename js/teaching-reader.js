// Teaching is for desktop/laptop pointer environments; normal mobile browsing stays unchanged.
const teachingDesktopAvailable = () => {
  const ua=navigator.userAgent||'',ipad=/Mac/.test(navigator.platform||'')&&navigator.maxTouchPoints>1;
  return !navigator.userAgentData?.mobile&&!/Mobi|Android|iPhone|iPad|iPod/i.test(ua)&&!ipad&&matchMedia('(any-hover: hover) and (any-pointer: fine)').matches;
};
// Screen reading only: original text is measured/copied, never rewritten or shortened.
// Automatic lesson-to-slide generation and timed slideshows are deliberately not implemented.
const TeachingReader = (() => {
  const MIN_PT=24, MAX_PT=64;
  let running=false, fontPt=32, mode='continuous', blocks=[], pages=[], index=0, selectedHTML='', selectedOrigin=null;
  let root,paper,canvas,measure,status,mutation,resize,frame=0,generation=0,pendingAnchor=null,selectionBuffer=null,scrollFrame=0,readingFocus=null;
  const source=()=>document.getElementById('view');
  const readable=()=>!!source()?.querySelector('.page')&&!source().querySelector('#draw,#web')&&document.body.dataset.view!=='time';
  const paged=()=>running&&readable()&&mode!=='continuous';
  const words=()=>LANG==='tl'?['Talata','Screen','Tuloy-tuloy','Pumili muna ng teksto sa nilalaman.']:LANG==='ceb'?['Bersikulo','Screen','Padayon','Pagpili una og teksto sa sulod.']:['Verses','Screen','Continuous','Select text in the content first.'];
  function collect(container,bibleOnly=false){
    if(bibleOnly)return [...container.querySelectorAll('#text .vrow')].filter(n=>!n.classList.contains('chead')).map((source,i)=>{const node=source.cloneNode(true);node.querySelectorAll('.xn,.pn').forEach(n=>n.remove());return{node,source,verse:+source.id.replace('v',''),section:'verse-'+i};});
    const out=[];let section='intro';
    const walk=node=>{
      if(node.nodeType===3){if(node.textContent.trim()){const span=document.createElement('span');span.textContent=node.textContent;out.push({node:span,source:node.parentElement,textIndex:[...node.parentElement.childNodes].indexOf(node),section});}return;}
      if(node.nodeType!==1||node.hidden||node.matches('nav,.bbar,.controls,.filters,.row.between,input,select,textarea,script,style,button:not(.vrow)'))return;
      if(node.matches('h2,h3'))section='heading-'+out.length;
      if(node.matches('.lpt'))section='point-'+out.length;
      if(node.matches('p,h1,h2,h3,h4,table,ul,ol,blockquote,details,.pcard,.wcard,.word,.vrow,svg')){out.push({node,section});return;}
      if(node.matches('a')&&!node.querySelector('p,h1,h2,h3,svg')){out.push({node,section});return;}
      [...node.childNodes].forEach(walk);
    };
    [...container.childNodes].forEach(walk);return out;
  }
  function keyOf(block,i){
    let node=block.source||block.node;if(!source().contains(node))return 'selection-'+i;
    const parts=[];while(node&&node!==source()){if(node.id){parts.unshift('#'+CSS.escape(node.id));break;}const parent=node.parentElement;if(!parent)break;parts.unshift(':nth-child('+([...parent.children].indexOf(node)+1)+')');node=parent;}
    return (parts[0]?.startsWith('#')?'':'#view > ')+parts.join(' > ')+(block.textIndex!=null?':text-'+block.textIndex:'');
  }
  function sourceBlocks(){return collect(source(),document.body.dataset.view==='bible').map((b,i)=>({...b,key:keyOf(b,i)}));}
  function visibleAnchor(){
    if(paged()&&readingFocus)return {...readingFocus};
    if(paged()&&pages[index]?.parts.length)return {...(readingFocus||pages[index].parts[0].anchor)};
    const all=sourceBlocks(),top=source().getBoundingClientRect().top+3;
    for(let i=0;i<all.length;i++){
      const node=all[i].source||all[i].node,r=node.getBoundingClientRect();if(r.bottom<top||!r.height)continue;
      let start=0;const y=Math.max(top,r.top+2),x=Math.max(r.left+2,source().getBoundingClientRect().left+8);
      const caret=document.caretRangeFromPoint?.(x,y);
      if(caret&&node.contains(caret.startContainer)){const range=document.createRange();range.selectNodeContents(node);try{range.setEnd(caret.startContainer,caret.startOffset);start=range.toString().length;}catch{}}
      return {block:i,start,key:all[i].key};
    }
    return {block:0,start:0};
  }
  function fragment(node,start,end){
    const clone=node.cloneNode(false);if(clone.nodeType!==1)return node.cloneNode(true);
    if(node.localName==='svg')return node.cloneNode(true);
    if(node.localName==='table'&&typeof LessonFigures!=='undefined')return LessonFigures.tableRows(node,start,end);
    const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT),texts=[];let text;while(text=walker.nextNode())texts.push(text);
    if(!texts.length)return node.cloneNode(true);
    const range=document.createRange();
    const locate=pos=>{let used=0;for(const t of texts){if(pos<=used+t.length)return[t,Math.max(0,pos-used)];used+=t.length;}return[texts.at(-1),texts.at(-1).length];};
    range.setStart(...locate(start));range.setEnd(...locate(end));
    clone.append(range.cloneContents());return clone;
  }
  function copy(block,start=0,end=block.node.textContent.length){
    let node=fragment(block.node,start,end);
    if(node.matches('details')){const div=document.createElement('div');div.className=node.className;div.append(...node.childNodes);node=div;}
    node.querySelectorAll('details').forEach(d=>d.open=true);
    if(node.id)node.removeAttribute('id');node.querySelectorAll('[id]').forEach(el=>{if(!el.closest('svg'))el.removeAttribute('id');});
    if(block.verse)node.classList.add('reading-verse');
    node.dataset.readingText='';return node;
  }
  function alignSource(anchor){
    const all=sourceBlocks(),b=all.find(b=>anchor?.key&&b.key===anchor.key)||all[anchor?.block||0];if(!b)return;
    const node=b.source||b.node;if(!node.isConnected)return;
    let rect=node.getBoundingClientRect();
    if(anchor?.start){const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);let t,offset=0;while(t=walker.nextNode()){if(offset+t.length>=anchor.start){const r=document.createRange();r.setStart(t,anchor.start-offset);r.setEnd(t,Math.min(t.length,anchor.start-offset+1));const found=r.getBoundingClientRect();if(found.height)rect=found;break;}offset+=t.length;}}
    source().scrollTop+=rect.top-source().getBoundingClientRect().top;
  }
  function snapshot(){return {mode,anchor:visibleAnchor(),index,scroll:paper?.scrollTop||0,selectedHTML,selectedOrigin};}
  function stopWatch(){cancelAnimationFrame(frame);cancelAnimationFrame(scrollFrame);generation++;mutation?.disconnect();resize?.disconnect();mutation=resize=null;}
  function setVisible(on){root.hidden=!on;document.body.classList.toggle('teaching-reading-pages',on);}
  function context(){return source().querySelector('h1')?.textContent||document.title.split(' · ')[0];}
  function label(){
    if(!status)return;
    const w=words();let range='',screen='';
    if(paged()){
      const p=pages[index],verses=p?.parts.map(p=>blocks[p.anchor.block]?.verse).filter(Boolean)||[];
      if(verses.length)range=w[0]+' '+Math.min(...verses)+(Math.max(...verses)!==Math.min(...verses)?'–'+Math.max(...verses):'');
      if(mode==='selected'&&selectedOrigin?.verseStart)range=w[0]+' '+selectedOrigin.verseStart+(selectedOrigin.verseEnd!==selectedOrigin.verseStart?'–'+selectedOrigin.verseEnd:'');
      if(mode==='section'&&p?.parts.length){const group=blocks[p.parts[0].anchor.block]?.section,heading=blocks.find(b=>b.section===group&&/^H[1-4]$/.test(b.node.tagName));if(heading)range=heading.node.textContent;}
      if(p?.parts.some(v=>v.anchor.start>0||v.end<blocks[v.anchor.block].node.textContent.length))range+=(range?' · ':'')+(LANG==='tl'?'Pagpapatuloy':LANG==='ceb'?'Padayon':'Continued');
      screen=w[1]+' '+(pages.length?index+1:0)+' / '+pages.length;
    }else{
      const h=Math.max(1,source().clientHeight),step=Math.max(1,h-fontPt*96/72*1.5),total=Math.max(1,Math.ceil(Math.max(0,source().scrollHeight-h)/step)+1);screen=w[2]+' · '+w[1]+' '+Math.min(total,Math.floor(source().scrollTop/step)+1)+' / '+total;
      const top=source().getBoundingClientRect().top,bottom=top+h;
      const verses=[...source().querySelectorAll('#text .vrow[id]')].filter(el=>{const r=el.getBoundingClientRect();return r.bottom>top&&r.top<bottom;}).map(el=>+el.id.replace('v',''));
      if(verses.length)range=w[0]+' '+Math.min(...verses)+'–'+Math.max(...verses);
    }
    const value=[context(),range,screen].filter(Boolean).join(' · ');if(status.textContent!==value)status.textContent=value;
    for(const id of ['teach-reading-status','teach-brief']){const output=document.getElementById(id);if(output&&output.textContent!==value){output.textContent=value;output.title=value;}}
    document.querySelectorAll('[data-teach="previous-screen"]').forEach(b=>b.disabled=paged()?index<=0:source().scrollTop<=1);
    document.querySelectorAll('[data-teach="next-screen"]').forEach(b=>b.disabled=paged()?index>=pages.length-1:source().scrollTop+source().clientHeight>=source().scrollHeight-1);
  }
  function show(n,anchor=null){
    index=Math.max(0,Math.min(pages.length-1,n));readingFocus=anchor||pages[index]?.parts[0]?.anchor||null;canvas.replaceChildren();
    if(!pages.length){const message=document.createElement('p');message.textContent=source().querySelector('#text p')?.textContent||t('loading');canvas.append(message);}
    if(pages[index])for(const p of pages[index].parts){const n=copy(blocks[p.anchor.block],p.anchor.start,p.end);n.dataset.readingBlock=p.anchor.block;n.dataset.readingStart=p.anchor.start;canvas.append(n);}
    paper.scrollTop=0;label();
  }
  function build(anchor){
    if(!running)return;
    if(!paged()){setVisible(false);label();return;}
    setVisible(true);
    let container=source(),bible=document.body.dataset.view==='bible';
    if(mode==='selected'){container=document.createElement('div');container.innerHTML=selectedHTML;bible=false;}
    blocks=collect(container,bible).map((b,i)=>({...b,key:container===source()?keyOf(b,i):'selection-'+i}));pages=[];
    measure.style.width=canvas.getBoundingClientRect().width+'px';measure.style.fontSize=fontPt*96/72+'px';measure.replaceChildren();
    const cs=getComputedStyle(paper),toolbar=document.getElementById('teaching-toolbar'),barHeight=toolbar&&!toolbar.hidden?toolbar.getBoundingClientRect().height:0,reserved=barHeight<paper.clientHeight*.5?barHeight+8:48, height=Math.max(40,paper.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom)-reserved-2);
    let parts=[],group=null;
    const fits=()=>measure.getBoundingClientRect().height<=height+.5;
    const flush=()=>{if(parts.length)pages.push({parts});parts=[];measure.replaceChildren();};
    for(let i=0;i<blocks.length;i++){
      const block=blocks[i],length=block.node.textContent.length;
      if((mode==='verse'||mode==='section'&&group!==null&&group!==block.section)&&parts.length)flush();group=block.section;
      let start=0;
      const table=block.node.localName==='table'&&typeof LessonFigures!=='undefined';
      if(!length||block.node.localName==='svg'||block.node.localName==='img'){const graphic=copy(block);graphic.style.maxHeight=height+'px';graphic.style.maxWidth='100%';measure.append(graphic);if(!fits()&&parts.length){graphic.remove();flush();measure.append(graphic);}parts.push({anchor:{block:i,start:0,key:block.key},end:length});continue;}
      while(start<length){
        let whole=copy(block,start,length);measure.append(whole);
        if(fits()){parts.push({anchor:{block:i,start,key:block.key},end:length});break;}
        whole.remove();
        const alone=copy(block,start,length);const saved=[...measure.childNodes];measure.replaceChildren(alone);const wholeFitsAlone=fits();measure.replaceChildren(...saved);
        if(parts.length&&wholeFitsAlone){flush();continue;}
        let ends=table?LessonFigures.rowEnds(block.node).filter(e=>e>start):[...block.node.textContent.slice(start).matchAll(/\S+\s*|\s+/gu)].map(m=>start+m.index+m[0].length);
        if(!ends.length)ends=[length];
        let lo=0,hi=ends.length-1,best=-1;
        while(lo<=hi){const mid=(lo+hi)>>1,test=copy(block,start,ends[mid]);measure.append(test);const yes=fits();test.remove();if(yes){best=mid;lo=mid+1;}else hi=mid-1;}
        if(best<0&&parts.length){flush();continue;}
        let end=best>=0?ends[best]:ends[0];
        if(best<0&&end-start>1&&!table){
          // A word can itself wrap across several lines. Split at Unicode character boundaries.
          const cuts=[];let at=start;for(const part of (typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(block.node.textContent.slice(start,end))].map(s=>s.segment):Array.from(block.node.textContent.slice(start,end)))){at+=part.length;cuts.push(at);}
          lo=0;hi=cuts.length-1;let cut=-1;while(lo<=hi){const mid=(lo+hi)>>1,test=copy(block,start,cuts[mid]);measure.append(test);const yes=fits();test.remove();if(yes){cut=mid;lo=mid+1;}else hi=mid-1;}
          end=cut>=0?cuts[cut]:cuts[0];
        }
        measure.append(copy(block,start,end));parts.push({anchor:{block:i,start,key:block.key},end});start=end;flush();
      }
      if(mode==='verse')flush();
    }
    flush();measure.replaceChildren();
    const prior=anchor||{block:0,start:0},matched=prior.key?blocks.findIndex(b=>b.key===prior.key):-1,a={...prior,block:matched>=0?matched:prior.block,key:matched>=0?blocks[matched].key:prior.key};let target=pages.findIndex(p=>p.parts.some(v=>v.anchor.block===a.block&&v.anchor.start<=a.start&&v.end>a.start));
    if(target<0)target=Math.max(0,Math.min(index,pages.length-1));show(target,a);
  }
  function schedule(anchor){
    if(anchor)pendingAnchor=anchor;cancelAnimationFrame(frame);const token=generation;
    frame=requestAnimationFrame(()=>{if(token!==generation||!running)return;const a=pendingAnchor;pendingAnchor=null;build(a);});
  }
  function watch(){
    stopWatch();if(!running)return;
    resize=new ResizeObserver(()=>schedule(visibleAnchor()));resize.observe(document.getElementById('body'));if(paged()){resize.observe(document.getElementById('teaching-toolbar'));resize.observe(paper);}
    if(readable()&&mode!=='continuous'){mutation=new MutationObserver(()=>schedule(visibleAnchor()));mutation.observe(source(),{childList:true,subtree:true});}
  }
  function restore(state){
    if(!running)return;
    if(!state){mode='continuous';index=0;readingFocus=null;selectedHTML='';selectedOrigin=null;}
    if(state){mode=state.mode;index=state.index;readingFocus=state.anchor;selectedHTML=state.selectedHTML||'';selectedOrigin=state.selectedOrigin;}
    watch();schedule(state?.anchor);syncControls();
  }
  function syncControls(){
    const input=document.querySelector('[data-teach-font]');if(input)input.value=fontPt;
    const select=document.querySelector('[data-reading-mode]');if(select)select.value=mode;
    label();
  }
  function start(entryAnchor){running=true;fontPt=32;mode='continuous';selectedHTML='';index=0;document.documentElement.style.setProperty('--teaching-font',fontPt*96/72+'px');restore();if(entryAnchor)reflow(entryAnchor);}
  function reflow(anchor){const token=generation;return new Promise(resolve=>{requestAnimationFrame(()=>{if(running&&token===generation){if(paged())build(anchor);else{alignSource(anchor);label();}}resolve();});});}
  function finish(){const anchor=visibleAnchor();stopWatch();running=false;setVisible(false);pages=[];blocks=[];canvas.replaceChildren();measure.replaceChildren();selectedHTML='';selectionBuffer=null;return mode==='selected'&&selectedOrigin?selectedOrigin:anchor;}
  function beforeRoute(){stopWatch();setVisible(false);pages=[];blocks=[];readingFocus=null;canvas.replaceChildren();measure.replaceChildren();selectionBuffer=null;}
  function setFont(value){
    const anchor=visibleAnchor();fontPt=Math.max(MIN_PT,Math.min(MAX_PT,+value||32));document.documentElement.style.setProperty('--teaching-font',fontPt*96/72+'px');
    if(paged())schedule(anchor);else frame=requestAnimationFrame(()=>{alignSource(anchor);label();});syncControls();
  }
  function setMode(value){
    const anchor=mode==='selected'&&selectedOrigin?selectedOrigin:visibleAnchor();
    if(value==='selected'){
      if(!selectionBuffer?.html){toast(words()[3]);syncControls();return;}
      selectedHTML=selectionBuffer.html;selectedOrigin=selectionBuffer.origin;
    }
    mode=value;index=0;watch();schedule(value==='selected'?{block:0,start:0}:anchor);syncControls();
    if(value==='continuous')frame=requestAnimationFrame(()=>{setVisible(false);alignSource(anchor);label();});
  }
  function move(delta){
    if(!running||!readable())return false;
    if(paged()){const target=Math.max(0,Math.min(pages.length-1,index+delta));if(target!==index)show(target);else label();}else{source().scrollBy({top:delta*Math.max(1,source().clientHeight-fontPt*96/72*1.5),behavior:'instant'});label();}return true;
  }
  function init(){
    if(!teachingDesktopAvailable())return;
    root=document.createElement('section');root.id='teaching-reader';root.hidden=true;root.setAttribute('aria-label','Teaching reading screen');
    root.innerHTML='<div id="reading-context" role="status" aria-live="polite"></div><div id="reading-paper" tabindex="0"><div id="reading-canvas" class="reading-canvas"></div></div>';
    root.addEventListener('click',e=>{const link=e.target.closest('[data-ev]');if(link)TL.goto='ev:'+link.dataset.ev;});
    document.getElementById('body').insertBefore(root,document.getElementById('panel'));paper=root.querySelector('#reading-paper');canvas=root.querySelector('#reading-canvas');status=root.querySelector('#reading-context');
    measure=document.createElement('div');measure.id='teaching-measure';measure.className='reading-canvas';measure.setAttribute('aria-hidden','true');measure.inert=true;document.body.append(measure);
    // If the local font finishes while teaching, remeasure using the final glyph metrics.
    document.addEventListener('fot-font-ready',()=>{if(running){const anchor=visibleAnchor();if(paged())schedule(anchor);else reflow(anchor);}});
    source().addEventListener('scroll',()=>{if(!running||scrollFrame)return;scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;label();});},{passive:true});
    document.addEventListener('selectionchange',()=>{
      if(!running)return;const selection=getSelection();if(!selection?.rangeCount||selection.isCollapsed)return;
      const range=selection.getRangeAt(0);if(!source().contains(range.commonAncestorContainer)&&!root.contains(range.commonAncestorContainer))return;
      const box=document.createElement('div');box.append(range.cloneContents());
      const all=sourceBlocks();let first=all.findIndex(b=>(b.source||b.node).contains(range.startContainer)),last=all.findIndex(b=>(b.source||b.node).contains(range.endContainer));
      if(first<0&&mode!=='selected'){
        const element=n=>n.nodeType===1?n:n.parentElement,firstPiece=element(range.startContainer)?.closest('[data-reading-block]'),lastPiece=element(range.endContainer)?.closest('[data-reading-block]');
        if(firstPiece){first=+firstPiece.dataset.readingBlock;last=lastPiece?+lastPiece.dataset.readingBlock:first;}
      }
      const origin=first<0?visibleAnchor():{block:first,start:0,key:all[first]?.key,verseStart:all[first]?.verse,verseEnd:all[last<0?first:last]?.verse};
      // DOM Ranges collapse when a reading screen reflows. Store the selection immediately, not a live Range.
      selectionBuffer={html:box.innerHTML,origin};
    });
  }
  document.addEventListener('DOMContentLoaded',init,{once:true});
  return {start,finish,beforeRoute,restore,snapshot,setFont,setMode,move,visibleAnchor,alignSource,syncControls,reflow,
    get active(){return paged();},get canPage(){return running&&readable();},get fontPt(){return fontPt;},get mode(){return mode;},
    get pageInfo(){return {index,total:pages.length,parts:pages[index]?.parts.map(p=>({...p}))||[]};},
    // Text-only diagnostics support coverage tests without altering the reading content.
    coverage(){return pages.map(p=>p.parts.map(v=>blocks[v.anchor.block].node.textContent.slice(v.anchor.start,v.end)).join('')).join('');}};
})();
