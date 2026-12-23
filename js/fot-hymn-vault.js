// The one holder of unlocked Cebuano hymns, shared by Hymnal and Presentation. Decrypted records live in memory only:
// nothing here writes to storage, the address bar or a log. They last until the app is closed or reloaded, or until
// Lock / Clear Imported Hymns (owner, 2026-12-23: moving between pages or hiding the window keeps them).
const FOTHymnVault = (() => {
  // records: the unlocked package (Cebuano). added: hymns imported from Excel, either language, kept the same way.
  let records = [], added = [], revision = 0;
  const cebuano = () => [...records, ...added.filter(x => x.language === 'ceb')];
  const listeners = new Set();
  const tell = reason => listeners.forEach(fn => fn(reason));

  async function payloadFrom(file) {
    if (file) {
      if (file.size > 10 * 1024 * 1024) throw Error('Encrypted file exceeds 10 MB.');
      return file.text();
    }
    // Optional encrypted-only static asset. A missing file is not an error until unlock is requested.
    const response = await fetch('data/private/fot-cebuano-encrypted.json', { cache: 'no-store' }).catch(() => null);
    if (!response?.ok) throw Error('No hosted encrypted package yet. Choose your encrypted file instead.');
    if (Number(response.headers.get('content-length') || 0) > 10 * 1024 * 1024) throw Error('Hosted encrypted package is too large.');
    const text = await response.text();
    if (text.length > 10 * 1024 * 1024) throw Error('Hosted encrypted package is too large.');
    return text;
  }
  async function unlock(file, password) {
    if (!password) throw Error('Enter your password.');
    const attempt = ++revision;
    const envelope = JSON.parse(await payloadFrom(file));
    if (!envelope || envelope.format !== 'fot-ceb-hymns') throw Error('An encrypted hymnal package is required.');
    const found = await FOTHymnCrypto.decrypt(envelope, password);
    if (attempt !== revision) return false;
    if (found.some(x => !x.title || !x.raw_body || !x.number) || new Set(found.map(x => String(x.number))).size !== 254)
      throw Error('Incomplete private hymnal.');
    records = found;
    // The original protected hymn wins over an imported one with the same number.
    const numbers = new Set(found.map(x => String(x.number)));
    added = added.filter(x => x.language !== 'ceb' || !numbers.has(x.number));
    tell('unlock');
    return true;
  }
  function add(hymns) {
    if (!hymns.length) return;
    added = [...added, ...hymns];
    tell('add');
  }
  // reason: 'user' | 'leave'. Subscribers also hear 'unlock' and 'add'.
  function lock(reason = 'user') {
    ++revision;
    const had = records.length > 0 || added.length > 0;
    records = []; added = [];
    if (had) tell(reason);
  }
  if (typeof window !== 'undefined') window.addEventListener('pagehide', () => lock('leave'));
  return Object.freeze({
    unlock, lock, add,
    get unlocked() { return records.length > 0; }, // the password package is open
    get holding() { return records.length > 0 || added.length > 0; },
    records: cebuano,
    added: language => added.filter(x => x.language === language),
    find: number => cebuano().find(x => String(x.number) === String(number)) || null,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = FOTHymnVault;
