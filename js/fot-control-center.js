// FOT Presentation Control Center: operator-only candidate.
// The library shell and manual entry are usable; Bible/Lessons/Media adapters are pending.
function viewFOTControlCenter(target){
 const page=document.createElement('div');page.className='page fot-control-center';
 const h=document.createElement('h1');h.textContent='Presentation Control Center';
 const description=document.createElement('p');description.textContent='Build a service schedule, review content, and prepare slides. Preview and Live are separate future outputs.';
 const layout=document.createElement('div');layout.className='fot-operator-grid';
 const top=document.createElement('div');top.className='fot-operator-top';
 const bottom=document.createElement('div');bottom.className='fot-operator-bottom';
 const library=document.createElement('section'),preview=document.createElement('section'),scheduleBox=document.createElement('section');
 const heading=(parent,text)=>{const h=document.createElement('h2');h.textContent=text;parent.append(h);};
 heading(library,'Content Library');
 const tabs=document.createElement('div');tabs.className='fot-operator-tabs';
 const search=document.createElement('input');search.type='search';search.placeholder='Search content';search.setAttribute('aria-label','Search content');
 const language=document.createElement('select');language.setAttribute('aria-label','Content language');
 for(const [code,label] of [['en','English'],['tl','Tagalog'],['ceb','Cebuano']]){
   const option=document.createElement('option');option.value=code;option.textContent=label;language.append(option);
 }
 const samples=document.createElement('select');samples.setAttribute('aria-label','Sample public-domain hymn titles');
 for(const [value,label] of [['','Choose a sample hymn title'],['Amazing Grace','Amazing Grace'],['Holy, Holy, Holy','Holy, Holy, Holy']]){const option=document.createElement('option');option.value=value;option.textContent=label;samples.append(option);}
 const sampleNote=document.createElement('p');sampleNote.textContent='Sample titles only. Type or paste text you are permitted to present; no lyrics are bundled.';
 const title=document.createElement('input');title.placeholder='Title';title.setAttribute('aria-label','Content title');
 const body=document.createElement('textarea');body.rows=6;body.placeholder='Type or paste text here';body.setAttribute('aria-label','Manual content text');
 const ref=document.createElement('input');ref.placeholder='Bible reference (e.g. John 3:16)';ref.setAttribute('aria-label','Bible reference');
 const findVerses=document.createElement('button');findVerses.type='button';findVerses.textContent='Load Bible verses';
 const verseResults=document.createElement('div');verseResults.setAttribute('aria-label','Bible verse results');
 const lessonResults=document.createElement('div');lessonResults.setAttribute('aria-label','Lesson search results');
 const add=document.createElement('button');add.type='button';add.textContent='Insert into schedule';
 const notice=document.createElement('p');notice.setAttribute('role','status');
 const fields=document.createElement('div');fields.className='fot-operator-fields';
 fields.append(search,language,samples,sampleNote,title,ref,findVerses,verseResults,lessonResults,body,add,notice);
 samples.onchange=()=>{if(samples.value){title.value=samples.value;body.value='';}};
 library.append(tabs,fields);
 heading(preview,'Selection Preview');
 const previewText=document.createElement('div');previewText.className='fot-operator-preview';previewText.setAttribute('aria-live','polite');
 const previewButton=document.createElement('button');previewButton.type='button';previewButton.textContent='Preview selected';preview.append(previewText,previewButton);
 heading(scheduleBox,'Service Schedule');
 const scheduleList=document.createElement('ol');
 const standby=document.createElement('select');standby.setAttribute('aria-label','Standby screen');
 for(const [value,label] of [['logo','Logo'],['god-bless','God Bless'],['happy-birthday','Happy Birthday'],['custom','Custom message']]){
   const opt=document.createElement('option');opt.value=value;opt.textContent=label;standby.append(opt);
 }
 const custom=document.createElement('input');custom.placeholder='Custom standby message';custom.setAttribute('aria-label','Custom standby message');
 const addStandby=document.createElement('button');addStandby.type='button';addStandby.textContent='Add standby';
 const mode=document.createElement('select');mode.setAttribute('aria-label','Display mode');
 for(const [value,label] of [['auto','Auto Detect'],['second','Second Monitor'],['single','Single Screen']]){
   const opt=document.createElement('option');opt.value=value;opt.textContent=label;mode.append(opt);
 }
 const openLive=document.createElement('button');openLive.type='button';openLive.textContent='Open Live Window';
 const reconnect=document.createElement('button');reconnect.type='button';reconnect.textContent='Reconnect Live';
 const live=document.createElement('button');live.type='button';live.textContent='Go Live';live.disabled=true;
 const clearLive=document.createElement('button');clearLive.type='button';clearLive.textContent='Clear Live';
 const liveNotice=document.createElement('p');liveNotice.setAttribute('role','status');liveNotice.textContent='Open Live Window before going live.';
 scheduleBox.append(scheduleList,standby,custom,addStandby,mode,openLive,reconnect,live,clearLive,liveNotice);
 const livePanel=document.createElement('section');livePanel.className='fot-operator-live';
 const liveHeading=document.createElement('h2');liveHeading.textContent='Live Output';
 livePanel.append(liveHeading);
 // Schedule and live controls are above the library; selection is beside search results.
 const selection=document.createElement('section');selection.className='fot-operator-selection';
 const selectionHeading=document.createElement('h2');selectionHeading.textContent='Selected Content';
 selection.append(selectionHeading,previewText,previewButton);
 preview.remove();
 const controls=[mode,openLive,reconnect,live,clearLive,liveNotice];
 controls.forEach(el=>livePanel.append(el));
 top.append(scheduleBox,livePanel);
 bottom.append(library,selection);
 layout.append(top,bottom);page.append(h,description,layout);target.append(page);
 let active='manual-hymn',entries=[],selected=null,lookupRevision=0,loadedBible=null,loadedLesson=null,liveWindow=null,liveReady=false;
 const labels=[['bible','Bible'],['manual-hymn','Hymnal'],['lesson','Lessons'],['media','Media']];
 const renderPreview=()=>{previewText.textContent=selected?selected.title+' — '+selected.language+'\n'+(selected.body||selected.ref):'Select or enter content to preview.';};
 const renderSchedule=()=>{
   scheduleList.replaceChildren();
   entries.forEach((entry,i)=>{
     const li=document.createElement('li'),name=document.createElement('button'),up=document.createElement('button'),down=document.createElement('button'),del=document.createElement('button');
     name.type='button';name.textContent=entry.title+' ('+entry.language+')';name.onclick=()=>{selected=entry;renderPreview();};
     up.type='button';up.textContent='↑';up.disabled=i===0;up.onclick=()=>{entries=FOTServiceSchedule.move(entries,i,i-1);renderSchedule();};
     down.type='button';down.textContent='↓';down.disabled=i===entries.length-1;down.onclick=()=>{entries=FOTServiceSchedule.move(entries,i,i+1);renderSchedule();};
     del.type='button';del.textContent='Remove';del.onclick=()=>{entries=FOTServiceSchedule.remove(entries,i);if(selected===entry)selected=null;renderSchedule();renderPreview();};
     li.append(name,up,down,del);scheduleList.append(li);
   });
 };
 const setTab=type=>{
   active=type;for(const b of tabs.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.type===type));
   ++lookupRevision;loadedBible=null;loadedLesson=null;verseResults.replaceChildren();lessonResults.replaceChildren();
   ref.hidden=type!=='bible';findVerses.hidden=type!=='bible';verseResults.hidden=type!=='bible';lessonResults.hidden=type!=='lesson';body.hidden=type==='bible'||type==='lesson';samples.hidden=type!=='manual-hymn';sampleNote.hidden=type!=='manual-hymn';
   if(type==='lesson')renderLessons();
   notice.textContent=type==='manual-hymn'?'Enter hymn lyrics manually. No hymnal database is loaded.':type==='bible'?'Enter a Bible reference. Verse retrieval and range selection are coming next.':type==='lesson'?'Choose a lesson below. Source lessons are English; no automatic translation is provided.':'Media catalog browsing is not connected yet; you may enter a draft item.';
   renderPreview();
 };
 for(const [type,label] of labels){
   const button=document.createElement('button');button.type='button';button.dataset.type=type;button.textContent=label;button.onclick=()=>setTab(type);tabs.append(button);
 }
 const renderLessons=()=>{
   if(active!=='lesson')return;
   lessonResults.replaceChildren();
   const term=search.value.trim().toLowerCase();
   const matches=LESSONS.filter(x=>String(x[0]).includes(term)||x[1].toLowerCase().includes(term)||x[2].toLowerCase().includes(term)).slice(0,60);
   const count=document.createElement('p');count.textContent=matches.length+' matching lessons'+(matches.length===60?' (first 60)':'');lessonResults.append(count);
   for(const lesson of matches){
     const button=document.createElement('button');button.type='button';button.textContent=lesson[0]+'. '+lesson[1];
     button.onclick=()=>{
       // LESSONS contains English source text. Do not mislabel it as a translation.
       language.value='en';loadedLesson=lesson;
       title.value=lesson[1];selected=FOTServiceSchedule.item({type:'lesson',language:'en',title:lesson[1],body:[lesson[7],...lesson[8].map(p=>p[0]+'\\n'+p[1]+'\\n'+p[2].join('; '))].join('\\n\\n')});
       renderPreview();notice.textContent='English lesson selected. Insert into schedule or Preview.';
     };
     lessonResults.append(button);
   }
 };
 search.addEventListener('input',()=>{if(active==='lesson')renderLessons();});
 const draft=()=>({type:active,language:language.value,title:active==='bible'?(loadedBible?.title||title.value||ref.value):(title.value||search.value),body:active==='bible'?(loadedBible?.body||''):body.value,ref:ref.value});
 findVerses.onclick=async()=>{
   const revision=++lookupRevision;loadedBible=null;verseResults.replaceChildren();
   const parsed=parseRef(ref.value);if(!parsed||!parsed.v||parsed.c2!==parsed.c||parsed.v2<parsed.v||parsed.v2-parsed.v>49){notice.textContent='Enter a valid single-chapter range of up to 50 verses (example: John 3:16-20).';return;}
   const edition={en:'KJV',tl:'ADB',ceb:'BUGNA'}[language.value];
   notice.textContent='Loading '+edition+' Scripture…';
   try{
     const book=await loadBook(edition,parsed.b);if(revision!==lookupRevision||active!=='bible')return;
     const verses=book[parsed.c-1]||[];
     const selected=[];
     for(let v=parsed.v;v<=parsed.v2;v++){
       if(typeof verses[v-1]!=='string'||!verses[v-1])throw Error('Selected Scripture verse is unavailable.');
       selected.push({verse:v,text:verses[v-1]});
     }
     const bookTitle=bookName(parsed.b),heading=bookTitle+' '+parsed.c+':'+parsed.v+(parsed.v2>parsed.v?'-'+parsed.v2:'');
     for(const entry of selected){
       const label=document.createElement('label'),check=document.createElement('input'),span=document.createElement('span');
       check.type='checkbox';check.checked=true;check.value=String(entry.verse);span.textContent=entry.verse+' '+entry.text;label.append(check,span);verseResults.append(label);
     }
     loadedBible={title:heading,bookTitle,chapter:parsed.c,verses:selected,edition,language:language.value,request:ref.value.trim()};
     title.value=heading;notice.textContent=selected.length+' verses loaded. Select the verses to insert.';
   }catch(e){if(revision===lookupRevision)notice.textContent='Unable to load verses: '+e.message;}
 };
 const selectedBible=()=>{
   if(!loadedBible||loadedBible.language!==language.value||loadedBible.title!==title.value||ref.value.trim()!==loadedBible.request)return null;
   const checked=new Set([...verseResults.querySelectorAll('input:checked')].map(x=>Number(x.value)));
   const verses=loadedBible.verses.filter(x=>checked.has(x.verse));if(!verses.length)return null;
   return {type:'bible',language:loadedBible.language,title:loadedBible.title,ref:loadedBible.title,body:verses.map(x=>x.verse+' '+x.text).join('\n')};
 };
 language.onchange=()=>{++lookupRevision;loadedBible=null;verseResults.replaceChildren();if(active==='lesson'&&language.value!=='en'){loadedLesson=null;selected=null;renderPreview();notice.textContent='Available source lessons are English only; select English or enter your own translated content.';}if(active==='bible')notice.textContent='Language changed. Reload verses before inserting.';};
 ref.oninput=()=>{++lookupRevision;loadedBible=null;verseResults.replaceChildren();};
 const pick=()=>{
   try{if(active==='lesson'){if(!loadedLesson||language.value!=='en'||title.value!==loadedLesson[1])throw Error('Select an English lesson from the results.');return selected;}
   if(active==='bible'&&!selectedBible())throw Error('Load and select Bible verses first.');return FOTServiceSchedule.item(active==='bible'?selectedBible():draft());}catch(e){notice.textContent=e.message;return null;}
 };
 add.onclick=()=>{const item=pick();if(!item)return;entries=FOTServiceSchedule.insert(entries,item);selected=item;renderSchedule();renderPreview();notice.textContent='Inserted into schedule in '+item.language+'.';};
 previewButton.onclick=()=>{const item=pick();if(item){selected=item;renderPreview();}};
 addStandby.onclick=()=>{
   try{const s=FOTServiceSchedule.standby(standby.value,custom.value);const item={type:'standby',language:language.value,title:s.kind==='custom'?s.message:standby.options[standby.selectedIndex].text,body:s.message};entries=FOTServiceSchedule.insert(entries,item);renderSchedule();notice.textContent='Standby added.';}catch(e){notice.textContent=e.message;}
 };
 const receiveLive=event=>{
   if(event.origin!==location.origin||event.source!==liveWindow||event.data?.channel!=='fot-live-v1')return;
   if(event.data.action==='ready'){liveReady=true;live.disabled=false;liveNotice.textContent='Live window ready. Select an item, then Go Live.';}
 };
 window.addEventListener('message',receiveLive);
 reconnect.onclick=()=>{
   if(!liveWindow||liveWindow.closed){liveReady=false;live.disabled=true;liveNotice.textContent='Live window is closed. Open a new Live window.';return;}
   liveReady=false;live.disabled=true;
   liveWindow.postMessage({channel:'fot-live-v1',action:'pair'},location.origin);
   liveNotice.textContent='Reconnecting Live window…';
 };
 openLive.onclick=async()=>{
   if(location.protocol==='file:'){liveNotice.textContent='For secure Live window messaging, open the app through HTTPS or localhost.';return;}
   // Popup must be created synchronously inside the operator click.
   liveWindow=window.open('fot-live.html','fot-live','width=1280,height=720');
   liveReady=false;live.disabled=true;
   if(!liveWindow){liveNotice.textContent='Popup blocked. Allow popups for this app and try again.';return;}
   const pair=()=>{if(!liveWindow||liveWindow.closed)return;liveWindow.postMessage({channel:'fot-live-v1',action:'pair'},location.origin);};
   liveWindow.addEventListener('load',pair,{once:true});
   setTimeout(pair,500);
   if(mode.value!=='single'&&'getScreenDetails' in window){
     try{
       const details=await window.getScreenDetails();
       const other=details.screens.find(s=>!s.isCurrentScreen);
       if(other&&liveWindow&&!liveWindow.closed){liveWindow.moveTo(other.availLeft,other.availTop);liveWindow.resizeTo(other.availWidth,other.availHeight);}
       else if(mode.value==='second')liveNotice.textContent='No secondary display found. Move the Live window manually.';
     }catch{liveNotice.textContent='Screen placement permission unavailable. Move the Live window manually.';}
   }
   if(!liveReady)liveNotice.textContent='Live window opened. Waiting for connection.';
 };
 live.onclick=()=>{
   if(!liveReady||!liveWindow||liveWindow.closed){live.disabled=true;liveReady=false;liveNotice.textContent='Open the Live window again.';return;}
   if(!selected){liveNotice.textContent='Select a schedule item before going live.';return;}
   liveWindow.postMessage({channel:'fot-live-v1',action:'show',item:{title:selected.title,body:selected.body,ref:selected.ref,language:selected.language}},location.origin);
   liveNotice.textContent='Sent to Live: '+selected.title;
 };
 clearLive.onclick=()=>{if(liveReady&&liveWindow&&!liveWindow.closed)liveWindow.postMessage({channel:'fot-live-v1',action:'clear'},location.origin);};
 setTab('manual-hymn');renderPreview();
 return ()=>{window.removeEventListener('message',receiveLive);page.remove();};
}
