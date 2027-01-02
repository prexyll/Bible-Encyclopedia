// The Cebuano hymnal is published locked (data/fot-cebuano-locked.js). One administrator password opens it on one
// installation of the app, once; after that it opens by itself, also offline and after updates (docs/v267/ACTIVATION.md).
//
// Each installation makes its own key pair. The private key cannot be read out of the browser, not even by this app, and
// the Machine ID is the public key. The password the administrator makes holds the hymnal key, wrapped for that public key,
// and the administrator's signature. Another installation cannot unwrap it, so a copied password opens nothing.
// The keys that make passwords are never here: they stay on the administrator's computer (admin/hymnal-keys.js).
const FOTActivation = (() => {
  const LETTERS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // no I, L, O or U, so that it can be read aloud and typed
  const utf8 = text => new TextEncoder().encode(text);
  const join = (...lists) => { const out = new Uint8Array(lists.reduce((n, x) => n + x.length, 0)); let at = 0; for (const x of lists) { out.set(x, at); at += x.length; } return out; };
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  const hex = bytes => [...bytes].map(x => x.toString(16).padStart(2, '0')).join('');
  const base64 = text => Uint8Array.from(atob(text), x => x.charCodeAt(0));
  const P256 = { name: 'ECDH', namedCurve: 'P-256' }, SIGN = { name: 'ECDSA', namedCurve: 'P-256' };
  // A failure says which kind it is, so that the page can offer the right help.
  const fail = (code, message) => Object.assign(Error(message), { code });
  const subtle = () => {
    const found = globalThis.crypto?.subtle;
    if (!found) throw fail('old', 'This browser cannot protect the Cebuano hymnal. Open Foundation of Truth from its https address, in an up-to-date browser.');
    return found;
  };
  const sha = async bytes => new Uint8Array(await subtle().digest('SHA-256', bytes));

  function write32(bytes) {
    let out = '', held = 0, bits = 0;
    for (const b of bytes) { held = held << 8 | b; bits += 8; while (bits >= 5) { bits -= 5; out += LETTERS[held >> bits & 31]; held &= (1 << bits) - 1; } }
    return bits ? out + LETTERS[held << 5 - bits & 31] : out;
  }
  // Spaces, dashes, line ends and small letters do not matter; O is read as 0, and I and L as 1.
  const tidy = text => String(text ?? '').toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
  // The one code of so many groups inside a whole message, as people copy it from e-mail or chat: between other words, on
  // several lines, with other dashes or signs that cannot be seen. Nothing found: the text as it is. It proves nothing;
  // the checks that come after it are the same for every text.
  function within(text, size, count) {
    const clean = String(text ?? '').replace(/[\u00ad\u200b-\u200f\u2060\ufeff]/g, '').replace(/\s+/g, ' ').replace(/ ?[\u2010-\u2015\u2212-] ?/g, '-');
    const found = clean.match(new RegExp(`(?<![0-9A-Z])(?:[0-9A-Z]{${size}}(?:-[0-9A-Z]{${size}}){${count - 1}}|[0-9A-Z]{${size * count}})(?![0-9A-Z]|-[0-9A-Z]{${size}}(?![0-9A-Z]))`, 'gi')) || [];
    if (new Set(found.map(tidy)).size > 1) throw fail('typing', 'There is more than one code in this text. Paste only the newest one.');
    return found[0] || clean;
  }
  function read32(text) {
    const out = [];
    let held = 0, bits = 0;
    for (const letter of tidy(text)) {
      const at = LETTERS.indexOf(letter);
      if (at < 0) throw fail('typing', `The letter ${letter} is never used in a password.`);
      held = held << 5 | at; bits += 5;
      if (bits >= 8) { bits -= 8; out.push(held >> bits & 255); held &= (1 << bits) - 1; }
    }
    return Uint8Array.from(out);
  }
  const groups = (text, size) => text.match(new RegExp(`.{1,${size}}`, 'g')).join('-');

  // ---------- Machine ID: the public key (33 bytes) and a check against mistyping (2) ----------
  const ID = utf8('FOT-ID1'), CODE = utf8('FOT-AC1'), WRAP = utf8('FOT-HYMNAL-KEY1'), RENEW = utf8('FOT-RN1');
  const short = raw => join(Uint8Array.of(2 + (raw[64] & 1)), raw.subarray(1, 33));
  async function machineId(raw) { const key = short(raw); return groups(write32(join(key, (await sha(join(ID, key))).subarray(0, 2))), 7); }
  // A short name for talking about an installation. It proves nothing and opens nothing.
  const machineName = async raw => groups(write32((await sha(join(ID, short(raw)))).subarray(2, 7)), 4);

  // ---------- the password (130 bytes, 208 letters) ----------
  // version 1 · serial 4 · hymnal key number 4 · made on 2 · ends on 2 (0 = never) · installation 3 · wrapped key 48 · signature 64 · check 2
  const SIZE = 130, LENGTH = SIZE * 8 / 5;
  const day = (date = new Date()) => Math.floor((date - Date.UTC(2020, 0, 1)) / 864e5);
  const dateOf = n => n ? new Date(Date.UTC(2020, 0, 1) + n * 864e5).toISOString().slice(0, 10) : '';
  const two = (b, i) => b[i] << 8 | b[i + 1];
  const only = text => within(text, 8, LENGTH / 8);
  async function parse(text) {
    text = only(text);
    const typed = tidy(text).length;
    if (!typed) throw fail('typing', 'Enter the activation password first.');
    if (typed !== LENGTH) throw fail('typing', `The password has ${LENGTH} letters and numbers; this one has ${typed}. ${typed < LENGTH ? 'A part of it is missing. Copy all of it and paste it again.' : 'Paste only the password, one time.'}`);
    const b = read32(text), check = (await sha(join(CODE, b.subarray(0, 128)))).subarray(0, 2);
    if (!same(check, b.subarray(128))) throw fail('typing', 'A letter of the password is wrong. Copy and paste it again.');
    if (b[0] !== 1) throw fail('typing', 'This password is for a newer version of the app. Let the app update, then try again.');
    return { bytes: b, serial: hex(b.subarray(1, 5)), keyId: hex(b.subarray(5, 9)), issued: two(b, 9), expires: two(b, 11), machine: b.subarray(13, 16) };
  }
  const machineTag = async raw => (await sha(join(CODE, raw))).subarray(0, 3);
  // What both sides compute from their own private key and the other's public key. It is different for every password.
  async function wrapping(privateKey, publicRaw, machineRaw, header) {
    const other = await subtle().importKey('raw', publicRaw, P256, false, []);
    const shared = await subtle().importKey('raw', await subtle().deriveBits({ name: 'ECDH', public: other }, privateKey, 256), 'HKDF', false, ['deriveBits']);
    const bits = new Uint8Array(await subtle().deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: header, info: join(WRAP, machineRaw) }, shared, 352));
    return [await subtle().importKey('raw', bits.subarray(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']), { name: 'AES-GCM', iv: bits.subarray(32, 44), additionalData: join(header, machineRaw) }];
  }

  // ---------- the locked hymnal ----------
  const packed = pack => {
    if (!pack || pack.format !== 'fot-ceb-hymns' || pack.version !== 2 || !pack.data || !pack.signer || !pack.agree) throw fail('missing', 'The Cebuano hymnal is not in this version of the app yet.');
    return pack;
  };
  const lockedWith = pack => ({ name: 'AES-GCM', iv: base64(pack.nonce), additionalData: utf8(`${pack.format}|${pack.version}|${pack.keyId}|${pack.count}`) });
  // Where a device finds its own new password after the hymnal key was changed. Nobody else can tell whose it is.
  const renewalName = async (raw, keyId) => hex((await sha(join(RENEW, raw, utf8(keyId)))).subarray(0, 12));

  // The password, this installation and the locked hymnal → its hymns. Everything is checked every time it opens.
  async function open(text, machine, pack, today = day()) {
    packed(pack);
    let code = await parse(text);
    if (!same(code.machine, await machineTag(machine.raw))) throw fail('other', 'This password was made for another installation. It cannot be used here. Send the Machine ID on this page to the administrator to get your own.');
    const genuine = async c => subtle().verify({ name: 'ECDSA', hash: 'SHA-256' }, await subtle().importKey('raw', base64(pack.signer), SIGN, false, ['verify']), c.bytes.subarray(64, 128), join(CODE, machine.raw, c.bytes.subarray(0, 64)));
    if (!await genuine(code)) throw fail('forged', 'This password was not made by the administrator of Foundation of Truth.');
    if ((pack.revoked || []).includes(code.serial)) throw fail('revoked', 'The administrator has ended the authorization of this installation.');
    let renewed = '';
    if (code.keyId !== pack.keyId) {
      renewed = pack.renewals?.[await renewalName(machine.raw, pack.keyId)] || '';
      if (!renewed) throw fail('renew', 'The hymnal was locked again with a new key. Ask the administrator for a new password.');
      code = await parse(renewed);
      if (!await genuine(code) || code.keyId !== pack.keyId || (pack.revoked || []).includes(code.serial)) throw fail('renew', 'Ask the administrator for a new password.');
    }
    if (code.expires && today > code.expires) throw fail('expired', `The authorization of this installation ended on ${dateOf(code.expires)}. Ask the administrator for a new password.`);
    let bytes;
    try {
      const [key, how] = await wrapping(machine.privateKey, base64(pack.agree), machine.raw, code.bytes.subarray(0, 16));
      const hymnal = await subtle().importKey('raw', await subtle().decrypt(how, key, code.bytes.subarray(16, 64)), 'AES-GCM', false, ['decrypt']);
      bytes = new Uint8Array(await subtle().decrypt(lockedWith(pack), hymnal, base64(pack.data)));
    } catch { throw fail('damaged', 'The Cebuano hymnal could not be opened. Let the app finish updating, then try again.'); }
    const hymns = JSON.parse(new TextDecoder().decode(inflate(bytes, pack.size)));
    if (!Array.isArray(hymns) || hymns.length !== pack.count || hymns.some(h => h?.language !== 'ceb' || !h.number || !h.title || typeof h.raw_body !== 'string')) throw fail('damaged', 'The Cebuano hymnal is incomplete.');
    return { hymns, serial: code.serial, issued: dateOf(code.issued), expires: dateOf(code.expires), renewed };
  }

  // The hymns are compressed before they are locked (raw deflate, RFC 1951): a third of the download. Written out here,
  // because older phones have no DecompressionStream.
  function inflate(input, size) {
    const out = new Uint8Array(size);
    let at = 0, to = 0, held = 0, bits = 0;
    const bad = () => fail('damaged', 'The Cebuano hymnal is damaged.');
    const take = n => { while (bits < n) { if (at >= input.length) throw bad(); held |= input[at++] << bits; bits += 8; } const v = held & (1 << n) - 1; held >>>= n; bits -= n; return v; };
    const table = lengths => { const count = new Uint16Array(16), start = new Uint16Array(16), order = []; for (const l of lengths) count[l]++; count[0] = 0; for (let i = 1; i < 16; i++) start[i] = start[i - 1] + count[i - 1]; lengths.forEach((l, i) => { if (l) order[start[l]++] = i; }); return { count, order }; };
    const symbol = ({ count, order }) => { let code = 0, first = 0, index = 0; for (let l = 1; l < 16; l++) { code |= take(1); const n = count[l]; if (code - n < first) return order[index + code - first]; index += n; first = first + n << 1; code <<= 1; } throw bad(); };
    const LEN = [], DIST = [];
    for (let i = 0, base = 3; i < 28; i++) { const more = i < 8 ? 0 : (i >> 2) - 1; LEN.push([base, more]); base += 1 << more; }
    LEN.push([258, 0]);
    for (let i = 0, base = 1; i < 30; i++) { const more = i < 4 ? 0 : (i >> 1) - 1; DIST.push([base, more]); base += 1 << more; }
    for (let last = 0; !last;) {
      last = take(1);
      const kind = take(2);
      if (kind === 0) {
        held = bits = 0;
        const n = input[at] | input[at + 1] << 8; at += 4;
        if (at + n > input.length || to + n > size) throw bad();
        out.set(input.subarray(at, at + n), to); at += n; to += n; continue;
      }
      let words, far;
      if (kind === 1) { words = table([...Array(288)].map((_, i) => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)); far = table(Array(30).fill(5)); }
      else if (kind === 2) {
        const n = take(5) + 257, d = take(5) + 1, c = take(4) + 4, small = Array(19).fill(0), lengths = [];
        for (let i = 0; i < c; i++) small[[16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15][i]] = take(3);
        const how = table(small);
        while (lengths.length < n + d) {
          const s = symbol(how);
          if (s < 16) lengths.push(s);
          else { const [value, times] = s === 16 ? [lengths.at(-1), 3 + take(2)] : s === 17 ? [0, 3 + take(3)] : [0, 11 + take(7)]; for (let i = 0; i < times; i++) lengths.push(value); }
        }
        words = table(lengths.slice(0, n)); far = table(lengths.slice(n, n + d));
      } else throw bad();
      for (;;) {
        const s = symbol(words);
        if (s === 256) break;
        if (s < 256) { if (to >= size) throw bad(); out[to++] = s; continue; }
        const [length, more] = LEN[s - 257] || [], n = length + take(more), [distance, extra] = DIST[symbol(far)] || [], back = distance + take(extra);
        if (!(n && back <= to && to + n <= size)) throw bad();
        for (let i = 0; i < n; i++, to++) out[to] = out[to - back];
      }
    }
    if (to !== size) throw bad();
    return out;
  }

  // ---------- kept on this installation ----------
  // IndexedDB keeps the private key as a key the browser itself guards; it has no readable form to save or copy.
  let database;
  const db = () => database ||= new Promise((ok, no) => {
    const request = indexedDB.open('fot-device', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('keep');
    request.onsuccess = () => { request.result.onclose = () => { database = null; }; ok(request.result); };
    request.onerror = request.onblocked = () => no(request.error);
  }).catch(() => { database = null; throw fail('storage', 'This browser does not let the app save on this device. Private windows do that. Open the app in an ordinary window.'); });
  async function use(mode, action) {
    const t = (await db()).transaction('keep', mode), request = action(t.objectStore('keep'));
    return new Promise((ok, no) => { t.oncomplete = () => ok(request?.result); t.onerror = t.onabort = () => no(fail('storage', 'This browser could not save on this device. Free some space and try again.')); });
  }
  const kept = key => use('readonly', store => store.get(key));
  const keep = (key, value) => use('readwrite', store => store.put(value, key));

  let mine;
  // This installation's key pair: made once, and the first one wins when two windows open together.
  const installation = () => mine ||= (async () => {
    let found = await kept('installation');
    if (!found?.privateKey) {
      const pair = await subtle().generateKey(P256, false, ['deriveBits']);
      const raw = new Uint8Array(await subtle().exportKey('raw', pair.publicKey));
      await use('readwrite', store => { const ask = store.get('installation'); ask.onsuccess = () => { if (!ask.result?.privateKey) store.put({ privateKey: pair.privateKey, raw, made: new Date().toISOString() }, 'installation'); }; });
      found = await kept('installation');
    }
    return { privateKey: found.privateKey, raw: found.raw, id: await machineId(found.raw), name: await machineName(found.raw) };
  })().catch(error => { mine = null; throw error; });

  const activation = () => kept('activation').then(x => x || null);
  async function activate(text, pack) {
    const machine = await installation(), result = await open(text, machine, pack);
    await keep('activation', { code: tidy(result.renewed || only(text)), since: new Date().toISOString(), day: day(), serial: result.serial, expires: result.expires });
    // Ask the browser not to clear it when space runs low. It may say no; nothing else changes then.
    try { await navigator.storage?.persist?.(); } catch { /* not offered */ }
    return result;
  }
  // Opens it again without a question. null: this installation has no password yet.
  async function reopen(pack) {
    const saved = await activation();
    if (!saved) return null;
    const today = Math.max(day(), saved.day || 0), result = await open(saved.code, await installation(), pack, today); // a clock set back does not lengthen it
    if (result.renewed || (result.expires && today > (saved.day || 0))) await keep('activation', { ...saved, code: result.renewed ? tidy(result.renewed) : saved.code, serial: result.serial, expires: result.expires, day: today });
    return result;
  }
  const forget = () => use('readwrite', store => store.delete('activation'));

  return Object.freeze({
    LENGTH, installation, activation, activate, reopen, forget, parse, open, machineId, machineName, groups,
    // For admin/hymnal-keys.js, so that both sides use the same rules.
    parts: Object.freeze({ write32, read32, within, join, same, hex, base64, sha, utf8, wrapping, machineTag, renewalName, lockedWith, inflate, day, dateOf, ID, CODE, P256, SIGN }),
  });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = FOTActivation;
