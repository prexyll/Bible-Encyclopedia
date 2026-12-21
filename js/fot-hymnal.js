// FOT hymnal metadata foundation: no lyrics are bundled until rights review.
// Classic script, isolated from initial page loading.
const FOTHymnal = (() => {
  const languages = new Set(['en','ceb','tl']);
  const rights = new Set(['public-domain','licensed','permission','unreviewed']);
  function normalize(records) {
    if (!Array.isArray(records)) throw new TypeError('Hymnal must be an array');
    const seen = new Set();
    return Object.freeze(records.map(item => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) throw new Error('Invalid hymn');
      if (!languages.has(item.language)) throw new Error('Invalid language');
      if (typeof item.number !== 'string' || !/^[A-Za-z0-9-]{1,24}$/.test(item.number)) throw new Error('Invalid hymn number');
      if (typeof item.title !== 'string' || !item.title.trim() || item.title.length > 240) throw new Error('Invalid hymn title');
      if (!rights.has(item.rights)) throw new Error('Invalid rights status');
      const key=item.language+':'+item.number;
      if (seen.has(key)) throw new Error('Duplicate hymn number: '+key);
      seen.add(key);
      if (item.verses !== undefined && (!Array.isArray(item.verses) || item.verses.some(v => typeof v !== 'string'))) throw new Error('Invalid verses');
      if (item.rights === 'unreviewed' && (item.verses?.length || item.chorus)) throw new Error('Lyrics require rights review');
      return Object.freeze({
        language:item.language,number:item.number,title:item.title.trim(),rights:item.rights,
        verses:Object.freeze([...(item.verses || [])]),chorus:typeof item.chorus === 'string'?item.chorus:'',
        author:typeof item.author === 'string'?item.author:'',composer:typeof item.composer === 'string'?item.composer:'',
        source:typeof item.source === 'string'?item.source:'',permissionNote:typeof item.permissionNote === 'string'?item.permissionNote:''
      });
    }));
  }
  return Object.freeze({normalize});
})();
if (typeof module !== 'undefined' && module.exports) module.exports=FOTHymnal;
