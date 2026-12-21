// FOT private hymnal authenticated encryption, explicit owner invocation only.
// Requires HTTPS secure context or an explicitly verified secure local host.
// Format v1: PBKDF2-SHA-256 (600000 iterations), random 16-byte salt,
// AES-256-GCM with random 12-byte nonce and authenticated JSON payload.
const FOTHymnCrypto = (() => {
  const iterations=600000;
  const enc=new TextEncoder(),dec=new TextDecoder();
  const bytes=b=>Array.from(b);
  const requireCrypto=()=>{
    if(!globalThis.crypto?.subtle||!globalThis.crypto?.getRandomValues)
      throw new Error('Secure cryptography unavailable; use HTTPS or a supported secure local host.');
    return globalThis.crypto;
  };
  async function key(password,salt,usage){
    if(typeof password!=='string'||password.length<12)throw new Error('Passphrase must be at least 12 characters.');
    const crypto=requireCrypto();
    const material=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations,hash:'SHA-256'},material,
      {name:'AES-GCM',length:256},false,[usage]);
  }
  function parse(envelope){
    if(!envelope||envelope.format!=='fot-ceb-hymns'||envelope.version!==1||
       envelope.kdf!=='PBKDF2-SHA256'||envelope.iterations!==iterations||
       !Array.isArray(envelope.salt)||envelope.salt.length!==16||
       !Array.isArray(envelope.nonce)||envelope.nonce.length!==12||
       !Array.isArray(envelope.ciphertext)||envelope.ciphertext.length<17||
       ![...envelope.salt,...envelope.nonce,...envelope.ciphertext].every(x=>Number.isInteger(x)&&x>=0&&x<=255))
      throw new Error('Invalid encrypted hymnal package.');
    return {salt:Uint8Array.from(envelope.salt),nonce:Uint8Array.from(envelope.nonce),ciphertext:Uint8Array.from(envelope.ciphertext)};
  }
  async function encrypt(records,password){
    const crypto=requireCrypto();
    if(!Array.isArray(records)||records.length!==254)throw new Error('Expected 254 private hymn records.');
    const salt=crypto.getRandomValues(new Uint8Array(16));
    const nonce=crypto.getRandomValues(new Uint8Array(12));
    const secret=await key(password,salt,'encrypt');
    const plaintext=enc.encode(JSON.stringify(records));
    const ciphertext=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:nonce},secret,plaintext));
    return {format:'fot-ceb-hymns',version:1,kdf:'PBKDF2-SHA256',iterations,
      salt:bytes(salt),nonce:bytes(nonce),ciphertext:bytes(ciphertext)};
  }
  async function decrypt(envelope,password){
    const {salt,nonce,ciphertext}=parse(envelope);
    try{
      const secret=await key(password,salt,'decrypt');
      const plaintext=await requireCrypto().subtle.decrypt({name:'AES-GCM',iv:nonce},secret,ciphertext);
      const records=JSON.parse(dec.decode(plaintext));
      if(!Array.isArray(records)||records.length!==254||
         records.some(r=>r?.language!=='ceb'||typeof r.raw_body!=='string'))
        throw new Error('Invalid decrypted hymn catalog.');
      return records;
    }catch{
      throw new Error('Unable to unlock hymnal. Check password and encrypted package.');
    }
  }
  return Object.freeze({encrypt,decrypt});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FOTHymnCrypto;
