// FOT v131 media metadata foundation. Classic script; no network, storage or DOM side effects.
// This is a catalog adapter, not an active player or a database migration.
const FOTMedia = (() => {
  const types = new Set(['video','audio','image','youtube']);
  const localExtensions = {
    video: /\.(mp4|webm|ogv)$/i,
    audio: /\.(mp3|m4a|ogg|wav)$/i,
    image: /\.(png|jpe?g|webp|gif|svg)$/i
  };
  function youtubeId(value) {
    try {
      const url = new URL(value);
      if (url.protocol !== 'https:') return null;
      const host = url.hostname.toLowerCase();
      let id = null;
      if (host === 'youtu.be') id = url.pathname.slice(1).split('/')[0];
      else if (host === 'youtube.com' || host === 'www.youtube.com' || host === 'm.youtube.com' || host === 'www.youtube-nocookie.com') {
        if (url.pathname === '/watch') id = url.searchParams.get('v');
        else if (/^\/(embed|shorts)\//.test(url.pathname)) id = url.pathname.split('/')[2];
      }
      return /^[a-zA-Z0-9_-]{11}$/.test(id || '') ? id : null;
    } catch { return null; }
  }
  function localPath(value, type) {
    if (typeof value !== 'string' || !value || value.includes('\\') || value.startsWith('/') || value.startsWith('//')) return false;
    if (/[?#%\x00-\x1f]/.test(value) || /(^|\/)\.\.?($|\/)/.test(value) || /^[a-z][a-z0-9+.-]*:/i.test(value)) return false;
    return value.startsWith('media/') && localExtensions[type].test(value);
  }
  function validate(item) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return {ok:false,error:'Invalid media record'};
    if (typeof item.id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(item.id)) return {ok:false,error:'Invalid media ID'};
    if (!types.has(item.type)) return {ok:false,error:'Unsupported media type'};
    if (typeof item.title !== 'string' || !item.title.trim() || item.title.length > 240) return {ok:false,error:'Invalid media title'};
    if (item.type === 'youtube') {
      const id = youtubeId(item.source);
      return id ? {ok:true,providerId:id,online:true} : {ok:false,error:'Invalid YouTube URL'};
    }
    return localPath(item.source,item.type) ? {ok:true,online:false} : {ok:false,error:'Unsafe or unsupported local media path'};
  }
  // The first bytes of the file itself: a name and a type can say anything.
  const marks = { image: /^(?:\x89PNG\r\n\x1a\n|\xff\xd8\xff|GIF8[79]a|RIFF[\s\S]{4}WEBP)/, video: /^(?:[\s\S]{4}ftyp|\x1a\x45\xdf\xa3|OggS)/, audio: /^(?:ID3|\xff[\xe2-\xff]|OggS|RIFF[\s\S]{4}WAVE|[\s\S]{4}ftyp|\x1a\x45\xdf\xa3|fLaC)/ };
  async function real(file, kind) {
    return Object.hasOwn(marks, kind) && marks[kind].test(String.fromCharCode(...new Uint8Array(await file.slice(0, 16).arrayBuffer())));
  }
  function embedUrl(item) {
    const result = validate(item);
    return result.ok && item.type === 'youtube' ? 'https://www.youtube-nocookie.com/embed/' + result.providerId : null;
  }
  return Object.freeze({validate,youtubeId,embedUrl,real});
})();
if (typeof module !== 'undefined' && module.exports) module.exports = FOTMedia;
