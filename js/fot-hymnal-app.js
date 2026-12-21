// FOT hymnal route. Private hymn JSON stays on the owner's device.
function viewFOTHymnal(el) {
  const page=document.createElement('div');page.className='page';
  const heading=document.createElement('h1');heading.textContent='Hymnal · English / Bisaya';
  const note=document.createElement('p');note.textContent='Load your private hymn JSON to view the collection. The file stays on this device and is not uploaded.';
  const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.setAttribute('aria-label','Choose private hymn JSON');
  const status=document.createElement('p');status.setAttribute('role','status');
  const stage=document.createElement('div');
  page.append(heading,note,input,status,stage);el.append(page);
  let mounted=null,token=0;
  input.onchange=async()=>{
    const current=++token;
    mounted?.dispose();mounted=null;stage.replaceChildren();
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
      mounted=FOTHymnalView.mount(stage,records);
      status.textContent=records.length+' hymn titles loaded. Lyrics are withheld pending rights review.';
    }catch(e){status.textContent='Cannot read hymnal: '+e.message;}
  };
  return ()=>{++token;mounted?.dispose();};
}
