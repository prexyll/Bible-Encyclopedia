// Protected Hymnal route. Private text is decrypted only in memory after explicit unlock.
function viewFOTHymnal(el) {
  const page=document.createElement('div');page.className='page';
  const heading=document.createElement('h1');heading.textContent='Hymnal · English / Bisaya';
  const note=document.createElement('p');note.textContent='English titles are public. Cebuano lyrics require your password. The app can read a published encrypted package, or you can select your own encrypted file. No password is uploaded.';
  const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.setAttribute('aria-label','Choose encrypted Cebuano hymnal');
  const password=document.createElement('input');password.type='password';password.autocomplete='off';password.placeholder='Hymnal password';password.setAttribute('aria-label','Cebuano hymnal password');
  const unlock=document.createElement('button');unlock.type='button';unlock.textContent='Unlock Cebuano';
  const lock=document.createElement('button');lock.type='button';lock.textContent='Lock Cebuano';lock.disabled=true;
  const status=document.createElement('p');status.setAttribute('role','status');
  const stage=document.createElement('div'),privateSection=document.createElement('section');
  const privateTitle=document.createElement('h2');privateTitle.textContent='Unlocked Cebuano hymns';
  const privateSelect=document.createElement('select');privateSelect.setAttribute('aria-label','Choose private hymn');
  const privatePresent=document.createElement('button');privatePresent.type='button';privatePresent.textContent='Present selected private hymn';
  privateSection.append(privateTitle,privateSelect,privatePresent);privateSection.hidden=true;
  const manual=document.createElement('a');manual.href='#/control';manual.textContent='Create Hymn Manually / Import hymn JSON in Presentation Control Center';page.append(manual);
  page.append(heading,note,input,password,unlock,lock,status,stage,privateSection);el.replaceChildren(page);
  const english=typeof FOT_ENGLISH_HYMNS!=='undefined'?FOT_ENGLISH_HYMNS:[];
  let mounted=null,privateRecords=[],revision=0,privatePresentation=false,disposed=false,launchRevision=0;
  const show=records=>{mounted?.dispose();mounted=FOTHymnalView.mount(stage,records);};
  const relock=()=>{
    ++revision;++launchRevision;
    if(privatePresentation&&typeof Presentation!=='undefined')Presentation.close();
    privatePresentation=false;privateRecords=[];
    privateSelect.replaceChildren();privateSection.hidden=true;privatePresent.disabled=true;
    password.value='';lock.disabled=true;show(english);
  };
  show(english);
  status.textContent='Cebuano lyrics locked. Enter password for hosted encrypted package, or choose a local encrypted file.';
  unlock.onclick=async()=>{
    const file=input.files?.[0],attempt=++revision;
    if(file&&file.size>10*1024*1024){status.textContent='Encrypted file exceeds 10 MB.';return;}
    const secret=password.value;password.value='';
    if(!secret){status.textContent='Enter your password.';return;}
    unlock.disabled=true;
    try{
      let payload;
      if(file){payload=await file.text();}
      else {
        // Optional encrypted-only static asset. A missing file is not an error until unlock is requested.
        const response=await fetch('data/private/fot-cebuano-encrypted.json',{cache:'no-store'});
        if(!response.ok)throw Error('No hosted encrypted package yet. Choose your encrypted file instead.');
        const size=Number(response.headers.get('content-length')||0);
        if(size>10*1024*1024)throw Error('Hosted encrypted package is too large.');
        payload=await response.text();
        if(payload.length>10*1024*1024)throw Error('Hosted encrypted package is too large.');
      }
      const envelope=JSON.parse(payload);
      if(!envelope||envelope.format!=='fot-ceb-hymns')throw Error('An encrypted hymnal package is required.');
      const records=await FOTHymnCrypto.decrypt(envelope,secret);
      if(disposed||attempt!==revision)return;
      if(records.some(x=>!x.title||!x.raw_body||!x.number)||new Set(records.map(x=>String(x.number))).size!==254)
        throw Error('Incomplete private hymnal.');
      privateRecords=records;
      privateSelect.replaceChildren();
      for(let i=0;i<records.length;i++){
        const opt=document.createElement('option');opt.value=String(i);opt.textContent=records[i].number+' · '+records[i].title;privateSelect.append(opt);
      }
      show([...english,...records.map(x=>({language:'ceb',number:String(x.number),title:x.title,rights:'unreviewed'}))]);
      privateSection.hidden=false;privatePresent.disabled=false;lock.disabled=false;
      status.textContent='254 Cebuano hymns unlocked for this session.';
    }catch(e){if(attempt===revision){relock();status.textContent='Unlock failed: '+e.message;}}
    finally{unlock.disabled=false;}
  };
  privatePresent.onclick=()=>{
    const record=privateRecords[Number(privateSelect.value)];
    const deck=FOTPrivateHymnSlides.build(record);
    if(deck)deck.onLock=()=>{relock();status.textContent='Cebuano hymns locked.';};
    if(!deck){status.textContent='No unlocked hymn text available.';return;}
    if(deck.performanceNotes?.length)status.textContent='Performance instruction(s) in hymn: '+deck.performanceNotes.map(n=>n.instruction).join('; ')+'. Review before presenting.';
    else if(deck.warnings?.length)status.textContent='Presenting hymn with '+deck.warnings.length+' unclassified part(s); original text preserved.';
    if(typeof Presentation==='undefined'){status.textContent='Presentation unavailable.';return;}
    const launch=++launchRevision;
    privatePresentation=true;
    Promise.resolve(Presentation.presentDeck(deck)).then(ok=>{
      if(launch!==launchRevision||disposed){if(ok)Presentation.close();return;}
      if(!ok){privatePresentation=false;status.textContent='Presentation requires a supported desktop browser.';}
    }).catch(()=>{if(launch===launchRevision){privatePresentation=false;status.textContent='Could not start presentation.';}});
  };
  lock.onclick=()=>{relock();status.textContent='Cebuano hymns locked.';};
  // Hide/leave requires a new password. The private package itself is never stored.
  const onVisibility=()=>{if(document.visibilityState==='hidden'&&privateRecords.length){relock();status.textContent='Cebuano hymns locked when this tab was hidden.';}};
  document.addEventListener('visibilitychange',onVisibility);
  const onPageHide=()=>relock();
  window.addEventListener('pagehide',onPageHide);
  input.onchange=()=>{relock();status.textContent='Encrypted file selected. Enter password to unlock.';};
  return ()=>{disposed=true;document.removeEventListener('visibilitychange',onVisibility);window.removeEventListener('pagehide',onPageHide);relock();mounted?.dispose();page.remove();};
}
