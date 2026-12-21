// FOT Presentation Control Center: operator-only candidate.
// Manual hymns are stored locally only; protected JSON import remains in the Hymnal route.
function viewFOTControlCenter(target){
 const page=document.createElement('div');page.className='page fot-control-center';
 const h=document.createElement('h1');h.textContent='Presentation Control Center';
 const description=document.createElement('p');description.textContent='Build a service schedule, preview content privately, then send it to Live.';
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
 const sampleNote=document.createElement('p');sampleNote.textContent='Type or paste lyrics you have permission to use.';
 const title=document.createElement('input');title.placeholder='Title';title.setAttribute('aria-label','Content title');
 const body=document.createElement('textarea');body.rows=6;body.placeholder='Type or paste text here';body.setAttribute('aria-label','Manual content text');
 const ref=document.createElement('input');ref.placeholder='Bible reference (e.g. John 3:16)';ref.setAttribute('aria-label','Bible reference');
 const findVerses=document.createElement('button');findVerses.type='button';findVerses.textContent='Load Bible verses';
 const verseResults=document.createElement('div');verseResults.setAttribute('aria-label','Bible verse results');
 const lessonResults=document.createElement('div');lessonResults.setAttribute('aria-label','Lesson search results');
 const add=document.createElement('button');add.type='button';add.textContent='Insert into schedule';
 const notice=document.createElement('p');notice.setAttribute('role','status');
 const fields=document.createElement('div');fields.className='fot-operator-fields';
 const hymnEditor=document.createElement('div');hymnEditor.className='fot-hymn-editor';
 const savedSelect=document.createElement('select');savedSelect.setAttribute('aria-label','Saved manual hymns');
 const hymnTitle=document.createElement('input');hymnTitle.placeholder='Song title';hymnTitle.setAttribute('aria-label','Song title');
 const hymnNumber=document.createElement('input');hymnNumber.placeholder='Hymn number (optional)';hymnNumber.setAttribute('aria-label','Hymn number');
 const hymnAuthor=document.createElement('input');hymnAuthor.placeholder='Author (optional)';hymnAuthor.setAttribute('aria-label','Hymn author');
 const sectionList=document.createElement('div');sectionList.className='fot-hymn-sections';
 const actions=document.createElement('div');actions.className='fot-hymn-actions';
 const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b;};
 const saveHymn=button('Save song',()=>persistHymn());
 const newHymn=button('New song',()=>resetEditor());
 const deleteHymn=button('Delete saved song',()=>removeHymn());
 const addVerse=button('+ Verse',()=>appendSection('verse'));
 const addChorus=button('+ Chorus',()=>appendSection('chorus'));
 const addBridge=button('+ Bridge',()=>appendSection('bridge'));
 const hymnNote=document.createElement('p');hymnNote.textContent='Saved songs stay in this browser on this computer, unencrypted. Protected JSON imports remain separate in Hymnal.';
 actions.append(addVerse,addChorus,addBridge);
 const importLink=document.createElement('a');importLink.href='#/hymnal';importLink.textContent='Protected JSON import';
 hymnEditor.append(savedSelect,newHymn,hymnTitle,hymnNumber,hymnAuthor,sectionList,actions,saveHymn,deleteHymn,importLink,hymnNote);
 fields.append(search,language,samples,sampleNote,title,hymnEditor,ref,findVerses,verseResults,lessonResults,body,add,notice);
 samples.onchange=()=>{if(samples.value){resetEditor();hymnTitle.value=samples.value;}};
 const hymnsKey='fot-manual-hymns-v1';
 let savedHymns=[],editIndex=-1,storageProblem='';
 try{
   const raw=localStorage.getItem(hymnsKey);
   if(raw){const values=JSON.parse(raw);if(!Array.isArray(values))throw Error('Invalid saved song library');savedHymns=values.map(x=>FOTServiceSchedule.manualHymn(x));}
 }catch(e){storageProblem='Saved song storage is unavailable or unreadable. Drafts can still be presented. Existing storage will not be overwritten.';}
 function refreshSaved(){
   savedSelect.replaceChildren();
   const placeholder=document.createElement('option');placeholder.value='';placeholder.textContent='Choose saved song';savedSelect.append(placeholder);
   const query=search.value.trim().toLowerCase();
   savedHymns.forEach((h,i)=>{
     if(i!==editIndex&&(h.language!==language.value||![h.title,h.number,h.author].join(' ').toLowerCase().includes(query)))return;
     const opt=document.createElement('option');opt.value=String(i);opt.textContent=(h.number?h.number+' · ':'')+h.title;savedSelect.append(opt);
   });
   savedSelect.value=editIndex<0?'':String(editIndex);
   deleteHymn.disabled=editIndex<0||!!storageProblem;saveHymn.disabled=!!storageProblem;
 }
 function renumberSections(){
   let verse=0,chorus=0;
   for(const row of sectionList.children){
     const kind=row.querySelector('select').value;
     const label=kind==='verse'?'Verse '+(++verse):kind==='chorus'?'Chorus'+(++chorus>1?' '+chorus:''):kind==='bridge'?'Bridge':'Other';
     row.querySelector('textarea').setAttribute('aria-label',label+' lyrics');
     row.querySelector('textarea').placeholder=label+' lyrics';
   }
 }
 function appendSection(kind,text=''){
   const row=document.createElement('div');row.className='fot-hymn-section';
   const toolbar=document.createElement('div');toolbar.className='fot-hymn-section-toolbar';
   const type=document.createElement('select');type.setAttribute('aria-label','Section type');
   for(const [v,l] of [['verse','Verse'],['chorus','Chorus'],['bridge','Bridge'],['other','Other']]){const opt=document.createElement('option');opt.value=v;opt.textContent=l;type.append(opt);}
   type.value=kind;type.onchange=renumberSections;
   const textarea=document.createElement('textarea');textarea.rows=3;textarea.value=text;
   const up=button('↑',()=>{if(row.previousElementSibling)sectionList.insertBefore(row,row.previousElementSibling);renumberSections();});up.setAttribute('aria-label','Move section up');
   const down=button('↓',()=>{if(row.nextElementSibling)sectionList.insertBefore(row.nextElementSibling,row);renumberSections();});down.setAttribute('aria-label','Move section down');
   const remove=button('Remove',()=>{row.remove();renumberSections();});
   toolbar.append(type,up,down,remove);row.append(toolbar,textarea);sectionList.append(row);renumberSections();
 }
 function resetEditor(){
   editIndex=-1;hymnTitle.value='';hymnNumber.value='';hymnAuthor.value='';sectionList.replaceChildren();appendSection('verse');refreshSaved();
 }
 function readHymn(){
   return FOTServiceSchedule.manualHymn({title:hymnTitle.value,number:hymnNumber.value,author:hymnAuthor.value,language:language.value,parts:[...sectionList.children].map(row=>({kind:row.querySelector('select').value,text:row.querySelector('textarea').value}))});
 }
 function storeSongs(next){
   if(storageProblem)throw Error(storageProblem);
   try{localStorage.setItem(hymnsKey,JSON.stringify(next));}
   catch{throw Error('Could not save songs in this browser. Your draft is still available.');}
   savedHymns=next;
 }
 function persistHymn(){
   try{const song=readHymn(),next=[...savedHymns];const i=editIndex<0?next.length:editIndex;next[i]=song;storeSongs(next);editIndex=i;refreshSaved();notice.textContent='Song saved locally.';}catch(e){notice.textContent=e.message;}
 }
 function removeHymn(){
   if(editIndex<0||!window.confirm('Delete this saved song? Scheduled copies will remain.'))return;
   try{storeSongs(savedHymns.filter((_,i)=>i!==editIndex));resetEditor();notice.textContent='Saved song removed.';}catch(e){notice.textContent=e.message;}
 }
 savedSelect.onchange=()=>{
   if(savedSelect.value===''){return;}
   editIndex=Number(savedSelect.value);const song=savedHymns[editIndex];if(!song)return;
   hymnTitle.value=song.title;language.value=song.language;hymnNumber.value=song.number;hymnAuthor.value=song.author;
   sectionList.replaceChildren();song.parts.forEach(p=>appendSection(p.kind,p.text));refreshSaved();
 };
 appendSection('verse');refreshSaved();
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
 const partControls=document.createElement('div');partControls.className='fot-hymn-parts';
 selection.append(selectionHeading,partControls,previewText,previewButton);
 preview.remove();
 const controls=[mode,openLive,reconnect,live,clearLive,liveNotice];
 controls.forEach(el=>livePanel.append(el));
 top.append(scheduleBox,livePanel);
 bottom.append(library,selection);
 layout.append(top,bottom);page.append(h,description,layout);target.replaceChildren(page);
 let hymnLanguage='en',active='manual-hymn',entries=[],selected=null,selectedPart=0,wholePreview=false,lookupRevision=0,loadedBible=null,loadedLesson=null,lessonDraft=null,liveWindow=null,liveReady=false;
 const labels=[['bible','Bible'],['manual-hymn','Hymnal'],['lesson','Lessons'],['media','Media']];
 const renderPreview=()=>{
   partControls.replaceChildren();
   const parts=selected?.parts;
   if(parts){
     selectedPart=Math.max(0,Math.min(selectedPart,parts.length-1));
     parts.forEach((part,i)=>{const b=button(part.label,()=>{selectedPart=i;wholePreview=false;renderPreview();});b.setAttribute('aria-pressed',String(!wholePreview&&selectedPart===i));partControls.append(b);});
     const all=button('All sections',()=>{wholePreview=true;renderPreview();});all.setAttribute('aria-pressed',String(wholePreview));partControls.append(all);
   }
   const content=parts&&!wholePreview?parts[selectedPart].label+'\n'+parts[selectedPart].text:(selected?.body||selected?.ref);
   previewText.textContent=selected?selected.title+' — '+selected.language+'\n'+content:'Select or enter content to preview.';
 };
 const selectItem=item=>{selected=item;selectedPart=0;wholePreview=false;renderPreview();};
 const renderSchedule=()=>{
   scheduleList.replaceChildren();
   entries.forEach((entry,i)=>{
     const li=document.createElement('li'),name=document.createElement('button'),up=document.createElement('button'),down=document.createElement('button'),del=document.createElement('button');
     name.type='button';name.textContent=entry.title+' ('+entry.language+')';name.onclick=()=>selectItem(entry);
     up.type='button';up.textContent='↑';up.disabled=i===0;up.onclick=()=>{entries=FOTServiceSchedule.move(entries,i,i-1);renderSchedule();};
     down.type='button';down.textContent='↓';down.disabled=i===entries.length-1;down.onclick=()=>{entries=FOTServiceSchedule.move(entries,i,i+1);renderSchedule();};
     del.type='button';del.textContent='Remove';del.onclick=()=>{entries=FOTServiceSchedule.remove(entries,i);if(selected===entry)selected=null;renderSchedule();renderPreview();};
     li.append(name,up,down,del);scheduleList.append(li);
   });
 };
 const setTab=type=>{
   if(active==='manual-hymn')hymnLanguage=language.value;
   active=type;if(type==='manual-hymn')language.value=hymnLanguage;
   for(const b of tabs.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.type===type));
   ++lookupRevision;loadedBible=null;loadedLesson=null;lessonDraft=null;verseResults.replaceChildren();lessonResults.replaceChildren();
   ref.hidden=type!=='bible';findVerses.hidden=type!=='bible';verseResults.hidden=type!=='bible';lessonResults.hidden=type!=='lesson';title.hidden=type==='manual-hymn';hymnEditor.hidden=type!=='manual-hymn';body.hidden=type==='bible'||type==='lesson'||type==='manual-hymn';samples.hidden=type!=='manual-hymn';sampleNote.hidden=type!=='manual-hymn';
   if(type==='lesson')renderLessons();if(type==='manual-hymn')refreshSaved();
   notice.textContent=type==='manual-hymn'?'Create or choose a locally saved hymn. '+(storageProblem||''):type==='bible'?'Enter a Bible reference. Verse retrieval and range selection are coming next.':type==='lesson'?'Choose a lesson below. Source lessons are English; no automatic translation is provided.':'Media catalog browsing is not connected yet; you may enter a draft item.';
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
       title.value=lesson[1];lessonDraft=FOTServiceSchedule.item({type:'lesson',language:'en',title:lesson[1],body:[lesson[7],...lesson[8].map(p=>p[0]+'\n'+p[1]+'\n'+p[2].join('; '))].join('\n\n')});
       selectItem(lessonDraft);notice.textContent='English lesson selected. Insert into schedule or Preview.';
     };
     lessonResults.append(button);
   }
 };
 search.addEventListener('input',()=>{if(active==='lesson')renderLessons();if(active==='manual-hymn')refreshSaved();});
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
 language.onchange=()=>{if(active==='manual-hymn'){hymnLanguage=language.value;refreshSaved();}++lookupRevision;loadedBible=null;verseResults.replaceChildren();if(active==='lesson'&&language.value!=='en'){loadedLesson=null;lessonDraft=null;selected=null;renderPreview();notice.textContent='Available source lessons are English only; select English or enter your own translated content.';}if(active==='bible')notice.textContent='Language changed. Reload verses before inserting.';};
 ref.oninput=()=>{++lookupRevision;loadedBible=null;verseResults.replaceChildren();};
 const pick=()=>{
   try{if(active==='manual-hymn')return FOTServiceSchedule.hymnItem(readHymn());if(active==='lesson'){if(!loadedLesson||language.value!=='en'||title.value!==loadedLesson[1])throw Error('Select an English lesson from the results.');return lessonDraft;}
   if(active==='bible'&&!selectedBible())throw Error('Load and select Bible verses first.');return FOTServiceSchedule.item(active==='bible'?selectedBible():draft());}catch(e){notice.textContent=e.message;return null;}
 };
 add.onclick=()=>{const item=pick();if(!item)return;entries=FOTServiceSchedule.insert(entries,item);renderSchedule();selectItem(entries[entries.length-1]);notice.textContent='Inserted into schedule in '+item.language+'.';};
 previewButton.onclick=()=>{const item=pick();if(item){selectItem(item);}};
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
   if(selected.parts&&wholePreview){liveNotice.textContent='Choose a verse or chorus before going live.';return;}
   const part=selected.parts?.[selectedPart];
   liveWindow.postMessage({channel:'fot-live-v1',action:'show',item:{title:selected.title,body:part?part.text:selected.body,ref:selected.ref,language:selected.language}},location.origin);
   liveNotice.textContent='Sent to Live: '+selected.title;
 };
 clearLive.onclick=()=>{if(liveReady&&liveWindow&&!liveWindow.closed)liveWindow.postMessage({channel:'fot-live-v1',action:'clear'},location.origin);};
 setTab('manual-hymn');renderPreview();
 return ()=>{window.removeEventListener('message',receiveLive);page.remove();};
}
