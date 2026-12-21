// FOT v132 media catalog export contract. No runtime database dependency.
// Records are generated from a reviewed SQLite catalog in a later increment.
const FOTMediaCatalog = (() => {
  function normalize(records) {
    if (!Array.isArray(records)) throw new TypeError('Media catalog must be an array');
    const ids = new Set();
    return Object.freeze(records.map(item => {
      const result = FOTMedia.validate(item);
      if (!result.ok) throw new Error(result.error);
      if (ids.has(item.id)) throw new Error('Duplicate media ID: ' + item.id);
      ids.add(item.id);
      return Object.freeze({
        id:item.id, title:item.title.trim(), type:item.type, source:item.source,
        online:result.online, description:typeof item.description === 'string' ? item.description : '',
        rights:typeof item.rights === 'string' ? item.rights : 'unreviewed'
      });
    }));
  }
  return Object.freeze({normalize});
})();
if (typeof module !== 'undefined' && module.exports) module.exports = FOTMediaCatalog;
