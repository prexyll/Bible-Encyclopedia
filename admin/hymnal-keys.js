// The administrator's side of the Cebuano hymnal: its keys, the locked file, and the activation passwords.
// This runs only in the Administrator panel on the administrator's own computer (tools/fot_admin.py). The keys made here
// are kept there, encrypted with the administrator password, and are never part of the app or of GitHub.
const HymnalKeys = (() => {
  const A = typeof FOTActivation !== 'undefined' ? FOTActivation : require('../js/fot-activation.js');
  const { write32, read32, join, same, hex, sha, utf8, wrapping, machineTag, renewalName, lockedWith, day, dateOf, ID, CODE, P256, SIGN } = A.parts;
  const subtle = crypto.subtle, random = n => crypto.getRandomValues(new Uint8Array(n));
  const base64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(s); };
  const unbase64 = A.parts.base64;

  // ---------- Machine ID → public key ----------
  const P = 2n ** 256n - 2n ** 224n + 2n ** 192n + 2n ** 96n - 1n, B = 0x5ac635d8aa3a93e7b3ebbd55769886bc651d06b0cc53b0f63bce3c3e27d2604bn;
  const power = (base, by) => { let out = 1n; for (base %= P; by; by >>= 1n, base = base * base % P) if (by & 1n) out = out * base % P; return out; };
  const number = bytes => BigInt('0x' + hex(bytes)), fill = n => Uint8Array.from(n.toString(16).padStart(64, '0').match(/../g), x => parseInt(x, 16));
  // The Machine ID alone, when a whole message with a name and a church was pasted.
  const onlyId = text => A.parts.within(text, 7, 8).replace(/[^0-9a-z]/gi, '').toUpperCase();
  async function readMachineId(text) {
    text = onlyId(text);
    const typed = text.replace(/[^0-9a-z]/gi, '').length;
    if (typed !== 56) throw Error(`A Machine ID has 56 letters and numbers; this one has ${typed}. Copy all of it and paste it again.`);
    const b = read32(text), key = b.subarray(0, 33), x = number(key.subarray(1));
    if (!same((await sha(join(ID, key))).subarray(0, 2), b.subarray(33)) || ![2, 3].includes(key[0]) || x >= P) throw Error('This Machine ID has a wrong letter. Ask for a fresh copy.');
    const square = (power(x, 3n) - 3n * x + B + 3n * P) % P;
    let y = power(square, (P + 1n) / 4n);
    if (y * y % P !== square) throw Error('This is not a Machine ID of Foundation of Truth.');
    if (Number(y & 1n) !== key[0] - 2) y = P - y;
    return join(Uint8Array.of(4), fill(x), fill(y));
  }

  // ---------- the keys ----------
  const newHymnalKey = () => ({ id: hex(random(4)), key: base64(random(32)) });
  async function create() {
    const sign = await subtle.generateKey(SIGN, true, ['sign', 'verify']), agree = await subtle.generateKey(P256, true, ['deriveBits']);
    const raw = async key => base64(new Uint8Array(await subtle.exportKey('raw', key)));
    return {
      sign: await subtle.exportKey('jwk', sign.privateKey), signer: await raw(sign.publicKey),
      agree: await subtle.exportKey('jwk', agree.privateKey), agreePublic: await raw(agree.publicKey), hymnal: newHymnalKey(),
    };
  }
  async function deflate(bytes) {
    const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
  // The hymns, locked with the hymnal key. Only this leaves the computer.
  async function lock(keys, hymns, { revoked = [], renewals = {} } = {}) {
    const plain = utf8(JSON.stringify(hymns)), nonce = random(12);
    const pack = { format: 'fot-ceb-hymns', version: 2, count: hymns.length, size: plain.length, keyId: keys.hymnal.id, signer: keys.signer, agree: keys.agreePublic, revoked, renewals, nonce: base64(nonce) };
    const key = await subtle.importKey('raw', unbase64(keys.hymnal.key), 'AES-GCM', false, ['encrypt']);
    pack.data = base64(new Uint8Array(await subtle.encrypt(lockedWith(pack), key, await deflate(plain))));
    return pack;
  }
  const ASSET = 'data/fot-cebuano-locked.js';
  const file = pack => `// The Cebuano hymnal, locked. Made by the Administrator panel; it cannot be read without an activation password.\nconst FOT_CEBUANO_LOCKED=${JSON.stringify(pack)};\n`;

  // ---------- an activation password for one installation ----------
  // expires: '' (permanent) or '2027-12-31', the last day it works.
  async function issue(keys, id, { expires = '', today = day() } = {}) {
    const machine = await readMachineId(id), serial = random(4), until = expires ? day(new Date(expires + 'T00:00:00Z')) : 0;
    if (expires && !(until >= today && until < 65536)) throw Error('Choose an end date that is still to come.');
    const pair = n => [n >> 8, n & 255];
    const header = join(Uint8Array.of(1), serial, Uint8Array.from(keys.hymnal.id.match(/../g), x => parseInt(x, 16)), Uint8Array.from([...pair(today), ...pair(until)]), await machineTag(machine));
    const [key, how] = await wrapping(await subtle.importKey('jwk', keys.agree, P256, false, ['deriveBits']), machine, machine, header);
    const body = join(header, new Uint8Array(await subtle.encrypt(how, key, unbase64(keys.hymnal.key))));
    const signature = new Uint8Array(await subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, await subtle.importKey('jwk', keys.sign, SIGN, false, ['sign']), join(CODE, machine, body)));
    const whole = join(body, signature);
    return { password: A.groups(write32(join(whole, (await sha(join(CODE, whole))).subarray(0, 2))), 8), serial: hex(serial), issued: dateOf(today), expires, name: await A.machineName(machine) };
  }
  // A new hymnal key. Every installation still authorized gets its new password inside the locked file, so nobody types again.
  async function rotate(keys, active) {
    const next = { ...keys, hymnal: newHymnalKey() }, renewals = {}, issued = [];
    for (const { id, expires = '' } of active) {
      const made = await issue(next, id, { expires });
      renewals[await renewalName(await readMachineId(id), next.hymnal.id)] = made.password.replace(/-/g, '');
      issued.push({ id, ...made });
    }
    return { keys: next, renewals, issued };
  }

  // ---------- the vault: everything secret, encrypted with the administrator password before it is saved ----------
  const ROUNDS = 600000;
  async function vaultKey(password, salt) {
    const material = await subtle.importKey('raw', utf8(password), 'PBKDF2', false, ['deriveKey']);
    return subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ROUNDS }, material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  const VAULT = { format: 'fot-admin-vault', version: 1 }, bound = utf8('fot-admin-vault|1');
  async function newVault(password) { const salt = random(16); return { salt, key: await vaultKey(password, salt) }; }
  async function seal({ salt, key }, secret) {
    const nonce = random(12), body = await subtle.encrypt({ name: 'AES-GCM', iv: nonce, additionalData: bound }, key, utf8(JSON.stringify(secret)));
    return { ...VAULT, kdf: 'PBKDF2-SHA256', iterations: ROUNDS, salt: base64(salt), nonce: base64(nonce), data: base64(new Uint8Array(body)) };
  }
  async function unseal(password, box) {
    if (box?.format !== VAULT.format || box.version !== 1 || box.iterations !== ROUNDS) throw Error('This is not a key vault of Foundation of Truth.');
    const salt = unbase64(box.salt), key = await vaultKey(password, salt);
    try { return { salt, key, secret: JSON.parse(new TextDecoder().decode(await subtle.decrypt({ name: 'AES-GCM', iv: unbase64(box.nonce), additionalData: bound }, key, unbase64(box.data)))) }; }
    catch { throw Error('The password does not open the key vault.'); }
  }
  return Object.freeze({ ASSET, create, lock, file, issue, rotate, readMachineId, onlyId, newVault, seal, unseal });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = HymnalKeys;
