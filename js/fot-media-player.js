// FOT v132: on-demand media viewer. Requires FOTMedia from fot-media.js.
// No startup side effects; callers explicitly create and mount a viewer.
const FOTMediaPlayer = (() => {
  function create(item, doc = document) {
    if (typeof FOTMedia === 'undefined') throw new Error('Media catalog is not loaded');
    const check = FOTMedia.validate(item);
    if (!check.ok) throw new Error(check.error);
    const frame = doc.createElement('section');
    frame.className = 'fot-media-viewer';
    frame.setAttribute('aria-label', item.title);
    const heading = doc.createElement('h2');
    heading.textContent = item.title;
    frame.appendChild(heading);
    let element;
    if (item.type === 'youtube') {
      element = doc.createElement('iframe');
      element.title = item.title;
      element.src = FOTMedia.embedUrl(item);
      element.setAttribute('allow', 'accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen');
      element.setAttribute('allowfullscreen', '');
      element.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      element.setAttribute('loading', 'lazy');
      const notice = doc.createElement('p');
      notice.textContent = 'YouTube requires an internet connection and may restrict playback.';
      frame.appendChild(notice);
    } else {
      element = doc.createElement(item.type === 'image' ? 'img' : item.type);
      element.src = item.source;
      if (item.type === 'image') element.alt = item.title;
      else {
        element.controls = true;
        element.preload = 'none';
        element.setAttribute('playsinline', '');
      }
    }
    element.className = 'fot-media-content';
    frame.appendChild(element);
    return {element: frame, media: element, dispose() {
      if (item.type === 'video' || item.type === 'audio') {
        element.pause();
        element.removeAttribute('src');
        element.load();
      } else if (item.type === 'youtube') element.removeAttribute('src');
      frame.remove();
    }};
  }
  return Object.freeze({create});
})();
if (typeof module !== 'undefined' && module.exports) module.exports = FOTMediaPlayer;
