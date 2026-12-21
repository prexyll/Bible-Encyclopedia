// FOT hymnal route. Private hymn JSON stays on the owner's device.
function viewFOTHymnal(el) {
  const page=document.createElement('div');page.className='page';
  const heading=document.createElement('h1');heading.textContent='Hymnal · English / Bisaya';
  const note=document.createElement('p');note.textContent='English starter titles are included. Load your private Bisaya hymn JSON to add its titles on this device. Lyrics remain unavailable until publication rights are reviewed.';
  const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.setAttribute('aria-label','Choose private hymn JSON');
  const status=document.createElement('p');status.setAttribute('role','status');
  const stage=document.createElement('div');
  const privateSection=document.createElement('section');
  const privateTitle=document.createElement('h2');privateTitle.textContent='Private Cebuano hymn presentation';
  const privateSelect=document.createElement('select');privateSelect.setAttribute('aria-label','Choose private hymn');
  const privatePresent=document.createElement('button');privatePresent.type='button';privatePresent.textContent='Present selected private hymn';privatePresent.disabled=true;
  privateSection.append(privateTitle,privateSelect,privatePresent);privateSection.hidden=true;
  let privateRecords=[];
  privatePresent.onclick=()=>{
    const record=privateRecords[Number(privateSelect.value)];
    const deck=FOTPrivateHymnSlides.build(record);
    if(!deck){status.textContent='This hymn has no valid text.';return;}
    if(typeof Presentation==='undefined'){status.textContent='Presentation engine is unavailable on this device.';return;}
    Presentation.presentDeck(deck).then(ok=>{if(!ok)status.textContent='Presentation requires a supported desktop browser.';});
  };
  page.append(heading,note,input,status,stage,privateSection);el.append(page);
  let mounted=null,token=0;
  const english=typeof FOT_ENGLISH_HYMNS!=='undefined'?FOT_ENGLISH_HYMNS:[];
  const show=records=>{mounted?.dispose();mounted=FOTHymnalView.mount(stage,records);};
  show(english);
  status.textContent=english.length+' English hymn titles ready. Load your private Bisaya collection to browse both languages.';
  input.onchange=async()=>{
    const current=++token;
    mounted?.dispose();mounted=null;stage.replaceChildren();privateSection.hidden=true;privatePresent.disabled=true;privateRecords=[];
    const file=input.files?.[0];if(!file)return;
    if(file.size>10*1024*1024){status.textContent='File is too large.';return;}
    try{
      const raw=JSON.parse(await file.text());
      if(current!==token)return;
      if(!Array.isArray(raw))throw new Error('Expected a hymn array');
      const records=raw.map(x=>({
        language:x.language||'ceb',number:String(x.number),title:x.title,
        rights:'unreviewed'
      }));
      // Unreviewed lyrics must not be rendered in the public app.
      show([...english,...records.filter(x=>x.language!=='en')]);
      privateRecords=raw.filter(x=>x.language==='ceb'&&typeof x.raw_body==='string'&&x.raw_body.trim());
      privateSelect.replaceChildren();
      for(let i=0;i<privateRecords.length;i++){
        const opt=document.createElement('option');opt.value=String(i);opt.textContent=String(privateRecords[i].number)+' · '+privateRecords[i].title;privateSelect.append(opt);
      }
      privateSection.hidden=!privateRecords.length;privatePresent.disabled=!privateRecords.length;
      status.textContent=english.length+' English and '+records.filter(x=>x.language!=='en').length+' additional hymn titles loaded. Lyrics are withheld pending rights review.';
    }catch(e){status.textContent='Cannot read hymnal: '+e.message;}
  };
  return ()=>{++token;mounted?.dispose();};
}
