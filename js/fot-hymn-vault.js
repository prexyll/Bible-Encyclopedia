// The one holder of the Cebuano hymns, shared by Hymnal and Presentation. The app brings them along locked; an
// activated installation opens them by itself (js/fot-activation.js). The opened words are in memory only: nothing here
// writes them to storage, the address bar or a log.
const FOTHymnVault = (() => {
  let records = [], opened = null, problem = null, opening = null;
  const listeners = new Set();
  const tell = reason => listeners.forEach(fn => fn(reason));
  // Asked for only on an installation that has a password, or when one is entered.
  const locked = async () => { await loadLater(['cebuano']); return FOT_CEBUANO_LOCKED; };
  function take(result) { records = result.hymns; opened = { expires: result.expires, serial: result.serial }; problem = null; tell('unlock'); return true; }

  // Called when Hymnal or Presentation opens. Never asks anything; says false when this installation is not activated.
  const open = () => records.length ? Promise.resolve(true) : opening ||= (async () => {
    try {
      if (!await FOTActivation.activation()) return false;
      const result = await FOTActivation.reopen(await locked());
      return result ? take(result) : false;
    } catch (error) { problem = error; tell('problem'); return false; }
  })().finally(() => { opening = null; });

  async function activate(password) { await FOTActivation.parse(password); return take(await FOTActivation.activate(password, await locked())); }
  // Takes the words off the screen and out of memory. reason 'user': this installation gives its activation up.
  function lock(reason = 'user') { const had = records.length > 0; records = []; opened = null; if (had || reason === 'user') tell(reason); }
  async function forget() { await FOTActivation.forget(); problem = null; lock('user'); }

  return Object.freeze({
    open, activate, forget, lock,
    get unlocked() { return records.length > 0; },
    get problem() { return problem; }, // why an activated installation did not open
    included: async () => Boolean(await locked()), // false until the administrator has published the locked hymnal
    get expires() { return opened?.expires || ''; },
    records: () => records,
    find: number => records.find(x => String(x.number) === String(number)) || null,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = FOTHymnVault;
