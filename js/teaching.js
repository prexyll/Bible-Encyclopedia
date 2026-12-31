// Teaching is session-only. The approved lesson/graphic renderers remain responsible for content.
const Teaching = (() => {
  const LIMIT = 30, IDLE_MS = 4000, adapters = new Map(), pressedPointers=new Set();
  const labels = {
    en: ['Full-screen view','Teaching controls','Move toolbar','Collapse toolbar','Expand toolbar','Back','Forward','Bible','Timeline','Prophecy','Maps','Theology','Lessons','Illustrations','Zoom in','Zoom out','Reset zoom','Return to lesson','Exit full-screen','Color theme','Language','Hebrew, Greek and Aramaic Dictionary','Calendar','Teaching font size (pt)','Reading mode','Previous reading screen','Next reading screen','Navigate','Display settings'],
    tl: ['Buong screen','Mga kontrol sa pagtuturo','Ilipat ang toolbar','Paliitin ang toolbar','Palawakin ang toolbar','Bumalik','Pasulong','Biblia','Timeline','Propesiya','Mga mapa','Teolohiya','Mga aralin','Mga larawan','Palakihin','Paliitin','Ibalik ang zoom','Bumalik sa aralin','Lumabas sa buong screen','Kulay','Wika','Diksiyonaryong Hebreo, Griyego at Aramaiko','Kalendaryo','Laki ng teksto (pt)','Paraan ng pagbasa','Naunang screen','Susunod na screen','Pumunta','Mga setting'],
    ceb: ['Tibuok screen','Mga kontrol sa pagtudlo','Ibalhin ang toolbar','Pakunhori ang toolbar','Palapda ang toolbar','Balik','Padayon','Biblia','Timeline','Propesiya','Mga mapa','Teolohiya','Mga leksyon','Mga hulagway','Padak-a','Pakunhori','Ibalik ang zoom','Balik sa leksyon','Gawas sa tibuok screen','Kolor','Pinulongan','Diksiyonaryong Hebreohanon, Griyego ug Aramaiko','Kalendaryo','Gidak-on sa teksto (pt)','Paagi sa pagbasa','Miaging screen','Sunod nga screen','Adto','Mga setting']
  };
  const links = [['bible',7,'▤','#/bible'],['time',8,'↔','#/time'],['prophecy',9,'⌁','#/prophecy'],['map',10,'⌖','#/map'],['theology',11,'T','#/study/theo'],['lessons',12,'L','#/study/lesson'],['dictionary',21,'א','#/words'],['illustrations',13,'▧','#/prophecy'],['calendar',22,'▦','#/calendar']];
  let active = false, native = false, session = null, pending = null, departure = null, rendered = '', scale = 1;
  let bar, content, toggle, idle = 0, lifecycle, restoreFrame = 0, restoreTimer = 0, observer, moving = null;
  let collapsed = false, hidden = false, position = null, localizedLang = null, restoreGeneration = 0, keyboardInteraction = false, modeRevision = 0;
  const view = () => document.getElementById('view');
  const hash = () => location.hash || '#/home';
  const text = i => (labels[LANG] || labels.en)[i];
  const isLesson = h => /^#\/study\/(theo|visuals|lesson(?!\/comparative|\/bible-notes(?:\/(?:law|history|wisdom|major|minor|gospels|acts|paul|general|revelation))?$)|story|term|name)\/[^/]+/.test(h) || /^#\/study\/(?:lesson\/)?comparative\/(?!(?:organizations|movements|ideologies|fraternal|worldviews|roman-catholicism)$)[^/]+/.test(h) || /^#\/(?:study\/)?(?:bc-ad|bible-history)\/\d+$/.test(h) || /^#\/calendar-lessons\/\d+$/.test(h);
  const nativeZoom = () => document.body.dataset.view === 'time' ? ['zi','zo','zr'] : document.body.dataset.view === 'map' ? ['mi','mo',null] : null;
  function pathOf(el) {
    if (el.id) return '#' + CSS.escape(el.id);
    const parts = [];
    while (el && el !== view()) { const p = el.parentElement; if (!p) return null; parts.unshift(':scope > :nth-child(' + ([...p.children].indexOf(el) + 1) + ')'); el = p; }
    return el === view() ? parts : null;
  }
  function find(path) { return typeof path === 'string' ? document.querySelector(path) : path?.reduce((el, part) => el?.querySelector(part), view()); }
  function capture() {
    const containers = [view(), ...view().querySelectorAll('#rows,.escroll,.tblw,.tscroll')];
    const extensions=Object.fromEntries([...adapters].map(([id,a])=>[id,a.capture()]));
    return { hash: extensions.map?.hash || rendered || hash(), scale, reader:TeachingReader.snapshot(), scroll: containers.map(el => ({path:pathOf(el),top:el.scrollTop,left:el.scrollLeft})),
      expanded:[...view().querySelectorAll('[aria-expanded][aria-controls]')].map(el=>({path:pathOf(el),open:el.getAttribute('aria-expanded')==='true'})),
      step: +(view().querySelector('.steps li.on')?.dataset.n || 0), details: [...view().querySelectorAll('details')].map(el=>({path:pathOf(el),open:el.open})), forms:[...view().querySelectorAll('input,select')].map(el=>({path:pathOf(el),value:el.value,checked:el.checked})), focus: view().contains(document.activeElement)?pathOf(document.activeElement):null,
      timeline: typeof TL === 'undefined' ? null : {...TL}, map: typeof MAP_CAM === 'undefined' ? null : {...MAP_CAM}, extensions };
  }
  function stopRestore() { restoreGeneration++; cancelAnimationFrame(restoreFrame); clearTimeout(restoreTimer); observer?.disconnect(); observer = null; }
  function setScale(n) {
    scale = Math.max(.75, Math.min(2.5, Math.round(n * 100) / 100));
    view().style.setProperty('--teaching-graphic-scale', nativeZoom() ? 1 : scale);
    document.documentElement.style.setProperty('--teaching-graphic-scale',nativeZoom()?1:scale);
    const status = document.getElementById('teach-scale');
    if (status) status.textContent = nativeZoom() ? '↔' : Math.round(scale * 100) + '%';
  }
  function restore(state) {
    if (!state) return;
    stopRestore(); const generation=restoreGeneration; setScale(state.scale);
    state.expanded?.forEach(s=>{const el=find(s.path);if(el&&(el.getAttribute('aria-expanded')==='true')!==s.open)el.click();});
    state.details?.forEach(s=>{const el=find(s.path);if(el)el.open=s.open;});
    state.forms?.forEach(s=>{const el=find(s.path);if(el&&(el.value!==s.value||el.checked!==s.checked)){el.value=s.value;if('checked' in el)el.checked=s.checked;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));}});
    const step=view().querySelector('.steps li.on');
    if(view().querySelector('.steps')&&+(step?.dataset.n||0)!==state.step) (state.step?view().querySelector('[data-n="'+state.step+'"] .stepb'):document.getElementById('whole'))?.click();
    if(state.focus)find(state.focus)?.focus({preventScroll:true});
    TeachingReader.restore(state.reader);
    const scroll = () => {if(generation!==restoreGeneration)return;state.scroll.forEach(s => { const el = find(s.path); if (el) { el.scrollTop = s.top; el.scrollLeft = s.left; } });};
    scroll();
    // Resize/layout and asynchronous Scripture can dispatch scroll events too.
    // Only actual teacher input cancels the bounded position restoration.
    // Only watch a restored page while already-requested Scripture finishes filling it.
    if (view().firstElementChild) { observer = new ResizeObserver(scroll); observer.observe(view().firstElementChild); restoreTimer = setTimeout(stopRestore, 1200); }
    restoreFrame = requestAnimationFrame(() => {
      scroll(); restoreFrame=requestAnimationFrame(()=>{
        if(generation!==restoreGeneration)return;
        for (const [id,value] of Object.entries(state.extensions)) adapters.get(id)?.restore(value);
        scroll();
      });
    });
  }
  function rememberOrigin(state) {
    if (!active || !session?.origin || session.excursion || rendered !== session.origin.hash) return;
    session.origin.state = state || capture();session.origin.hash=session.origin.state.hash;rendered=session.origin.state.hash;
  }
  // Save the departing DOM before a deferred data group or route can change it.
  // The route may be requested again when its classic scripts finish loading.
  function routeRequested(target = hash()) {
    if (!active || !session || !rendered || rendered === target) return;
    if (departure?.from === rendered && departure.to === target) return;
    departure = {from:rendered,to:target,state:capture()};
  }
  function makeOrigin() {
    if(!session.origin||(isLesson(rendered)&&session.origin.kind==='page'&&!session.excursion))session.origin={hash:rendered,title:document.querySelector('#view h1')?.textContent||'',state:capture(),fragment:null,parkable:isLesson(rendered),kind:isLesson(rendered)?'lesson':'page'};
  }
  function beforeRoute() {
    if (!active) { if (rendered && rendered !== hash()) { scale = 1; view().style.removeProperty('--teaching-graphic-scale'); } return; }
    stopRestore();
    const state = departure?.from === rendered && departure.to === hash() ? departure.state : capture();
    departure = null;
    if (rendered && session.entries[session.index]) session.entries[session.index] = state;
    rememberOrigin(state);
    const origin = session.origin;
    if(origin&&rendered===origin.hash&&rendered!==hash()){
      if(origin.parkable&&!origin.fragment){
        // One static lesson tree is parked, preserving exact expanded DOM state and per-node handlers.
        origin.fragment=document.createDocumentFragment();origin.fragment.append(...view().childNodes);
      }
      session.excursion=true;
    }
    TeachingReader.beforeRoute();
    if (pending) { if (pending.timeline && typeof TL !== 'undefined') Object.assign(TL,pending.timeline); if (pending.map && typeof MAP_CAM !== 'undefined') Object.assign(MAP_CAM,pending.map); scale = pending.scale; }
  }
  function restoreLesson(el) {
    const origin = session?.origin;
    if (!active || !origin?.fragment || hash() !== origin.hash) return false;
    el.replaceChildren(origin.fragment); origin.fragment = null; return true;
  }
  function afterRoute() {
    rendered = hash();
    if (!active) { if(localizedLang!==LANG)localize(); return; }
    makeOrigin();
    if (session.targetIndex != null) { session.index = session.targetIndex; session.targetIndex = null; }
    else if (session.entries[session.index]?.hash !== rendered) {
      session.entries.splice(session.index + 1); session.entries.push(capture());
      if (session.entries.length > LIMIT) session.entries.shift();
      session.index = session.entries.length - 1;
    }
    const state = pending || (rendered === session.origin?.hash && session.excursion ? session.origin.state : null);
    pending = null; setScale(state?.scale ?? 1); if(state)restore(state);else TeachingReader.restore();
    if (rendered === session.origin?.hash) session.excursion = false;
    localize(); update(); wake(); bar.querySelectorAll('details').forEach(d=>d.open=false); view().focus({preventScroll:true});
  }
  function navigate(state, index = null) {
    if (!active || !state) return;
    rememberOrigin(); pending = state; session.targetIndex = index;
    routeRequested(state.hash);
    if (hash() === state.hash) { closePanel(); restore(state); pending = null; session.excursion = false; update(); }
    else location.hash = state.hash;
  }
  function back(delta) { const index = session.index + delta; if (index >= 0 && index < session.entries.length) navigate(session.entries[index],index); }
  function returnLesson() { const origin = session?.origin; if (origin) navigate(origin.state); }
  function update() {
    if (!bar || !session) return;
    bar.querySelector('[data-teach="back"]').disabled = session.index <= 0;
    bar.querySelector('[data-teach="forward"]').disabled = session.index >= session.entries.length - 1;
    const b = bar.querySelector('[data-teach="return"]'); b.disabled = !session.origin; b.title = session.origin ? text(17) + ': ' + session.origin.title : text(17);
  }
  function showControls() { content.hidden = collapsed || hidden; if(content.hidden)bar.querySelectorAll('details').forEach(d=>d.open=false); toggle.setAttribute('aria-expanded',String(!content.hidden)); toggle.setAttribute('aria-label',text(content.hidden ? 4 : 3)); toggle.title = toggle.getAttribute('aria-label'); toggle.textContent = content.hidden ? '▾' : '▴'; clampPosition(); }
  function wake() { hidden = false; showControls(); resetIdle(); }
  function resetIdle() {
    clearTimeout(idle); idle = setTimeout(() => {
      if (pressedPointers.size || (bar.matches(':hover')&&matchMedia('(hover:hover)').matches) || (bar.contains(document.activeElement)&&keyboardInteraction)) { resetIdle(); return; }
      if(bar.contains(document.activeElement))(TeachingReader.active?document.getElementById('reading-paper'):view()).focus({preventScroll:true});
      hidden = true; showControls();
    },IDLE_MS);
  }
  function clampPosition() {
    if (!bar || !position) return;
    const r = bar.getBoundingClientRect(); position.x = Math.max(8,Math.min(innerWidth-r.width-8,position.x)); position.y = Math.max(8,Math.min(innerHeight-r.height-8,position.y));
    bar.style.left = position.x+'px'; bar.style.top = position.y+'px'; bar.style.right = 'auto'; bar.style.bottom = 'auto';
  }
  function localize() {
    localizedLang = LANG;
    const enter = document.getElementById('teach-enter'); if (enter) { enter.title = text(0); enter.setAttribute('aria-label',text(0)); }
    if (!bar) return;
    bar.setAttribute('aria-label',text(1)); bar.querySelectorAll('[data-label]').forEach(el => { const label=text(+el.dataset.label); el.setAttribute('aria-label',label); el.title=label; const span=el.querySelector('span'); if(span)span.textContent=label; });
    bar.querySelector('[data-teach-theme]').value = document.documentElement.dataset.theme || 'olive';
    bar.querySelector('[data-teach-lang]').value = LANG;
    bar.querySelectorAll('[data-setting-label]').forEach(el=>el.textContent=text(+el.dataset.settingLabel));
    const modes=LANG==='tl'?['Buong kabanata','Isang talata','Mga talatang kasya','Isang punto ng aralin','Napiling teksto']:LANG==='ceb'?['Tibuok kapitulo','Usa ka bersikulo','Mga bersikulong masulod','Usa ka punto sa leksyon','Gipiling teksto']:['Whole chapter / continuous','Single verse','Verses that fit the screen','One lesson section / point','Selected text only'];
    [...bar.querySelector('[data-reading-mode]').options].forEach((o,i)=>o.textContent=modes[i]);
    TeachingReader.syncControls(); showControls(); update();
  }
  function zoom(delta) {
    stopRestore(); const nativeControls = nativeZoom();
    if (nativeControls) {
      if (delta === 0 && !nativeControls[2]) { document.getElementById('msel')?.dispatchEvent(new Event('change',{bubbles:true})); }
      else document.getElementById(nativeControls[delta===0?2:delta>0?0:1])?.click();
    } else { const anchor=TeachingReader.visibleAnchor();setScale(delta===0?1:scale+delta);if(view().querySelector('svg,canvas,img')&&TeachingReader.canPage)TeachingReader.reflow(anchor); }
    view().focus({preventScroll:true}); resetIdle();
  }
  function finish() {
    if (!active) return;
    const state = capture(), readingAnchor=TeachingReader.finish(); active = false; native = false;const revision=++modeRevision;
    lifecycle.abort(); lifecycle=null; pressedPointers.clear();clearTimeout(idle); stopRestore();
    document.body.classList.remove('teaching'); bar.hidden = true;
    session = pending = departure = null; moving = null;
    requestAnimationFrame(()=>{if(active||revision!==modeRevision)return;TeachingReader.alignSource(readingAnchor);document.getElementById('teach-enter').focus({preventScroll:true});});
  }
  async function exit() {
    const owns = native && document.fullscreenElement === document.documentElement;
    finish(); if (owns) { try { await document.exitFullscreen(); } catch {} }
  }
  async function enter() {
    if (active||!teachingDesktopAvailable()) return;
    const revision=++modeRevision;rendered = hash(); const entryAnchor=TeachingReader.visibleAnchor(),state = capture(); active = true;
    session = {entries:[state],index:0,targetIndex:null,origin:null,excursion:false}; makeOrigin();
    collapsed = hidden = false; lifecycle = new AbortController();
    document.body.classList.add('teaching'); bar.hidden = false; localize(); setScale(scale); TeachingReader.start(entryAnchor);
    const opts = {signal:lifecycle.signal};
    document.addEventListener('pointerdown',e=>{pressedPointers.add(e.pointerId);keyboardInteraction=false;stopRestore();resetIdle();},opts);
    const releasePointer=e=>{pressedPointers.delete(e.pointerId);resetIdle();};
    document.addEventListener('pointerup',releasePointer,opts);document.addEventListener('pointercancel',releasePointer,opts);
    document.addEventListener('wheel',stopRestore,{passive:true,signal:lifecycle.signal});
    document.addEventListener('panelclosed',()=>{if(session?.origin?.hash===rendered&&hash()===rendered)session.excursion=false;},opts);
    addEventListener('resize',clampPosition,opts);
    // Capture the lesson before a verse panel changes its width/scroll position.
    document.addEventListener('click',e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const toolbarRoute=e.target.closest('[data-teach-route]');
      if(toolbarRoute){routeRequested(toolbarRoute.getAttribute('href'));return;}
      const ref=e.target.closest('#view [data-ref],#view a[href^="#/"],#teaching-reader [data-ref],#teaching-reader a[href^="#/"]');
      if(!ref)return;
      const routeLink=!ref.hasAttribute('data-ref')&&ref.matches('a[href^="#/"]');
      if(routeLink)routeRequested(ref.getAttribute('href'));
      rememberOrigin(routeLink&&departure?.from===rendered?departure.state:null);
      if (session?.origin?.hash === rendered) session.excursion = true;
    },{capture:true,signal:lifecycle.signal});
    document.addEventListener('fullscreenchange',() => { if (document.fullscreenElement === document.documentElement) native = true; else if (native) finish(); },opts);
    try { if (document.documentElement.requestFullscreen) { await document.documentElement.requestFullscreen(); native = document.fullscreenElement === document.documentElement; } } catch { native = document.fullscreenElement===document.documentElement; }
    if(revision!==modeRevision){if(!active&&document.fullscreenElement===document.documentElement)try{await document.exitFullscreen();}catch{}return;}
    if(!active&&document.fullscreenElement===document.documentElement){try{await document.exitFullscreen();}catch{}native=false;return;}
    if (active) { await TeachingReader.reflow(entryAnchor); if(!active||revision!==modeRevision)return;rememberOrigin(); wake(); view().focus({preventScroll:true}); }
  }
  function init() {
    const button = document.getElementById('teach-enter'); if (!button) return;button.hidden=!teachingDesktopAvailable();if(button.hidden)return;
    button.onclick = enter;
    const control = (key,i,icon) => `<button type="button" data-teach="${key}" data-label="${i}">${icon}<span>${text(i)}</span></button>`;
    bar = document.createElement('aside'); bar.id='teaching-toolbar'; bar.hidden=true;
    const modeNames=['continuous','verse','fit','section','selected'];
    bar.innerHTML=`<div class="teach-handle"><button type="button" id="teach-move" data-label="2">⠿<span>${text(1)}</span></button><output id="teach-brief"></output><button type="button" id="teach-toggle" aria-controls="teach-content"></button><button type="button" data-teach="exit" data-label="18">×</button></div>
      <div id="teach-content"><div class="teach-primary">${control('previous-screen',25,'◀')}${control('next-screen',26,'▶')}${control('return',17,'↩')}
      ${control('out',15,'−')}<output id="teach-scale" aria-live="polite">100%</output>${control('in',14,'+')}${control('reset',16,'↺')}
      <details id="teach-navigation"><summary data-label="27">☰ <span>${text(27)}</span></summary><div class="teach-links">${control('back',5,'←')}${control('forward',6,'→')}${links.map(([key,i,icon,url])=>`<a href="${url}" data-label="${i}" data-teach-route="${key}">${icon}<span>${key==='dictionary'?'Dictionary':text(i)}</span></a>`).join('')}</div></details>
      <details id="teach-display"><summary data-label="28">⚙ <span>${text(28)}</span></summary><div class="teach-settings">
      <label><span data-setting-label="23">${text(23)}</span><div class="teach-font-control"><input type="range" min="24" max="64" step="1" value="32" data-teach-font aria-label="Teaching font size"><output data-teach-font-value>32 pt</output><select data-teach-font-preset aria-label="Choose teaching font size"><option value="24">24 pt</option><option value="28">28 pt</option><option value="32" selected>32 pt</option><option value="36">36 pt</option><option value="40">40 pt</option><option value="44">44 pt</option><option value="48">48 pt</option><option value="56">56 pt</option><option value="64">64 pt</option></select></div></label>
      <label><span data-setting-label="24">${text(24)}</span><select data-reading-mode data-label="24">${modeNames.map(m=>`<option value="${m}">${m}</option>`).join('')}</select></label>
      <select data-teach-theme data-label="19">${Object.entries(THEMES).map(([id,t])=>`<option value="${id}">${t.name}</option>`).join('')}</select><select data-teach-lang data-label="20"><option value="en">English</option><option value="tl">Tagalog</option><option value="ceb">Bisaya (Cebuano)</option></select>
      </div></details></div><output id="teach-reading-status" aria-live="polite"></output></div>`;
    document.body.append(bar); content=bar.querySelector('#teach-content'); toggle=bar.querySelector('#teach-toggle');
    toggle.onclick=()=>{ if(hidden){hidden=false;collapsed=false;}else collapsed=!collapsed;showControls();resetIdle(); };
    bar.onclick=e=>{const b=e.target.closest('[data-teach]');if(!b)return;const act=b.dataset.teach;
      if(act==='exit')exit();else if(act==='back')back(-1);else if(act==='forward')back(1);else if(act==='return')returnLesson();
      else if(act==='previous-screen'||act==='next-screen'){stopRestore();TeachingReader.move(act==='next-screen'?1:-1);view().focus({preventScroll:true});resetIdle();}
      else zoom(act==='in'?.15:act==='out'?-.15:0);
    };
    const syncFontControls=value=>{const n=Math.max(24,Math.min(64,Number(value)||32));bar.querySelector('[data-teach-font]').value=n;bar.querySelector('[data-teach-font-value]').textContent=n+' pt';const preset=bar.querySelector('[data-teach-font-preset]');preset.value=String(n);if(preset.selectedIndex<0)preset.value='';};
    bar.addEventListener('input',e=>{if(e.target.matches('[data-teach-font]')){stopRestore();TeachingReader.setFont(e.target.value);syncFontControls(e.target.value);resetIdle();}});
    bar.onchange=e=>{
      if(e.target.matches('[data-teach-theme]'))applyTheme(e.target.value,true);
      else if(e.target.matches('[data-teach-font],[data-teach-font-preset]')){stopRestore();TeachingReader.setFont(e.target.value);syncFontControls(e.target.value);}
      else if(e.target.matches('[data-reading-mode]')){stopRestore();TeachingReader.setMode(e.target.value);}
      else if(e.target.matches('[data-teach-lang]')){
        pending=capture();rememberOrigin();setLang(e.target.value);
        if(document.body.dataset.view==='bible')store.set('be-compare',false);
        chrome();route();
      }
    };
    bar.addEventListener('toggle',clampPosition,true);
    bar.onpointerenter=()=>{if(active)wake();}; bar.addEventListener('focusin',()=>{if(active)wake();});
    const handle=bar.querySelector('#teach-move');
    handle.onpointerdown=e=>{if(e.button)return;const r=bar.getBoundingClientRect();position={x:r.left,y:r.top};moving={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top};handle.setPointerCapture(e.pointerId);};
    handle.onpointermove=e=>{if(!moving||e.pointerId!==moving.id)return;position={x:moving.left+e.clientX-moving.x,y:moving.top+e.clientY-moving.y};clampPosition();};
    handle.onpointerup=handle.onpointercancel=()=>{moving=null;};
    handle.onkeydown=e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d)return;e.preventDefault();const r=bar.getBoundingClientRect(),n=e.shiftKey?32:8;position={x:r.left+d[0]*n,y:r.top+d[1]*n};clampPosition();};
    handle.onclick=()=>{if(hidden){collapsed=false;wake();}};
    document.addEventListener('keydown',e=>{
      if(active)keyboardInteraction=true;
      if(e.key==='Escape'&&active){e.preventDefault();e.stopImmediatePropagation();exit();return;}
      if(e.altKey&&e.key==='Enter'){e.preventDefault();active?exit():enter();return;}
      const closedSettings=!!e.target.closest('details:not([open])');
      if(!active||e.ctrlKey||e.metaKey||e.altKey||((/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable)&&!closedSettings))return;
      if(e.shiftKey&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','PageUp','PageDown'].includes(e.key))return;
      const outside=!e.target.closest('#teaching-toolbar');
      const screenKey=['PageDown','PageUp'].includes(e.key)||((outside||closedSettings)&&['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(e.key))||(outside&&e.key===' ');
      if(outside&&['Home','End','PageUp','PageDown','ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))stopRestore();
      if(TeachingReader.canPage&&screenKey){e.preventDefault();e.stopImmediatePropagation();stopRestore();TeachingReader.move(['PageUp','ArrowLeft','ArrowUp'].includes(e.key)?-1:1);return;}
      if(['+','=','-','0'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();zoom(e.key==='0'?0:e.key==='-'?-.15:.15);}
    },true);
    localize();
  }
  document.addEventListener('DOMContentLoaded',init,{once:true});
  return {enter,exit,routeRequested,beforeRoute,afterRoute,restoreLesson,returnLesson,
    registerStateAdapter(id,adapter){adapters.set(id,adapter);return()=>adapters.delete(id);},
    get active(){return active;}, get scale(){return scale;}};
})();
