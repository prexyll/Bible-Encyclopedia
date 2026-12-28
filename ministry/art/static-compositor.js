/* FOT original static compositor. Opt-in only; no animation, rigging or engine imports. */
(function (root) {
  'use strict';
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const finite = (n, low, high) => typeof n === 'number' && Number.isFinite(n) && n >= low && n <= high;
  const pair = (v, low, high) => Array.isArray(v) && v.length === 2 && v.every(n => finite(n, low, high));
  const fail = message => { throw new Error('FOT static art: ' + message); };
  function keys(object, allowed, where) {
    if (!object || typeof object !== 'object' || Array.isArray(object)) fail('invalid ' + where);
    for (const k of Object.keys(object)) if (!allowed.includes(k)) fail('unsupported ' + where + '.' + k);
  }
  function plan(scene, catalog, options) {
    options = options || {};
    keys(scene, ['format', 'version', 'id', 'frame', 'lighting', 'alt', 'layers'], 'scene');
    if (scene.format !== 'fot-static-scene' || scene.version !== 1 || typeof scene.id !== 'string') fail('unsupported scene version');
    if (!catalog || catalog.format !== 'fot-static-library' || catalog.version !== 1 || !catalog.assets) fail('unsupported library');
    if (!pair(scene.frame, 1, 4096) || typeof scene.lighting !== 'string') fail('invalid frame or lighting');
    if (!Array.isArray(scene.layers) || !scene.layers.length || scene.layers.length > 12) fail('scene needs 1–12 layers');
    const profile = options.profile || 'lesson';
    if (!['lesson', 'projection'].includes(profile)) fail('invalid profile');
    const base = new URL(options.baseURL || '.', root.document ? root.document.baseURI : 'file:///');
    if (!['file:', 'http:', 'https:'].includes(base.protocol)) fail('invalid asset base');
    if (!base.pathname.endsWith('/')) fail('asset base must end with /');
    const seen = new Set(), ranks = new Set();
    const layers = scene.layers.map(layer => {
      keys(layer, ['id', 'assetId', 'pose', 'expression', 'x', 'y', 'scale', 'z'], 'layer');
      if (typeof layer.id !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(layer.id) || seen.has(layer.id)) fail('invalid or duplicate layer ID');
      seen.add(layer.id);
      if (!finite(layer.x, 0, 1) || !finite(layer.y, 0, 1) || !finite(layer.scale, 0.05, 3) || !Number.isInteger(layer.z) || ranks.has(layer.z)) fail('invalid transform or duplicate layer order');
      ranks.add(layer.z);
      const asset = own(catalog.assets, layer.assetId) && catalog.assets[layer.assetId];
      const pose = asset && asset.poses && own(asset.poses, layer.pose) && asset.poses[layer.pose];
      if (!pose || !pair(pose.size, 1, 4096) || !pair(pose.anchor, 0, 1)) fail('unknown asset/pose or invalid geometry');
      if (pose.lighting !== 'neutral' && pose.lighting !== scene.lighting) fail('lighting mismatch');
      if (layer.expression !== undefined && layer.expression !== pose.expression) fail('expression does not match painted pose');
      const file = pose.profiles && (pose.profiles[profile] || pose.profiles.lesson);
      if (!file || typeof file.src !== 'string' || !/^[A-Za-z0-9_./-]+\.(webp|svg)$/.test(file.src) || file.src.startsWith('/') || file.src.split('/').some(s => s === '..' || s === '.')) fail('invalid local asset path');
      if (!pair([file.width, file.height], 1, 8192)) fail('invalid image dimensions');
      if (Math.abs((file.width / file.height) / (pose.size[0] / pose.size[1]) - 1) > 0.01) fail('image would be stretched');
      const url = new URL(file.src, base);
      if (!url.href.startsWith(base.href)) fail('asset outside base');
      return { id: layer.id, assetId: layer.assetId, pose: layer.pose, z: layer.z, url: url.href,
        left: layer.x * 100, top: layer.y * 100, width: pose.size[0] * layer.scale / scene.frame[0] * 100,
        anchor: pose.anchor.slice(), bytes: file.bytes || 0 };
    }).sort((a, b) => a.z - b.z);
    return { id: scene.id, frame: scene.frame.slice(), layers, urls: [...new Set(layers.map(l => l.url))] };
  }
  function mount(container, scene, catalog, options) {
    options = options || {};
    if (!container || !container.ownerDocument) fail('mount needs a container');
    const layout = plan(scene, catalog, options), doc = container.ownerDocument;
    const lang = options.language || 'en';
    const alt = options.alt || scene.alt && (scene.alt[lang] || scene.alt.en);
    if (typeof alt !== 'string' || !alt.trim()) fail('scene alternative text required');
    let active = true;
    const stage = doc.createElement('div');
    stage.setAttribute('role', 'img'); stage.setAttribute('aria-label', alt);
    stage.dataset.fotStaticScene = layout.id;
    Object.assign(stage.style, { position: 'relative', width: '100%', height: '0', paddingTop: (layout.frame[1] / layout.frame[0] * 100) + '%', overflow: 'hidden', background: '#FFF8E9' });
    const pending = [], images = [];
    let cancel;
    const cancelled = new Promise(resolve => { cancel = resolve; });
    for (const layer of layout.layers) {
      const img = doc.createElement('img');
      img.alt = ''; img.setAttribute('aria-hidden', 'true'); img.decoding = 'async'; img.draggable = false;
      img.dataset.fotLayer = layer.id;
      images.push(img);
      Object.assign(img.style, { position: 'absolute', display: 'block', left: layer.left + '%', top: layer.top + '%', width: layer.width + '%', height: 'auto', maxWidth: 'none', zIndex: String(layer.z), pointerEvents: 'none', transform: 'translate(' + (-layer.anchor[0] * 100) + '%,' + (-layer.anchor[1] * 100) + '%)' });
      pending.push(new Promise((resolve, reject) => {
        img.onload = () => { img.onload = img.onerror = null; resolve(); };
        img.onerror = () => { img.onload = img.onerror = null; reject(new Error('Artwork unavailable: ' + layer.assetId)); };
      }));
      // Canonical URL has no language/age/lesson suffix. Browser and optional-art
      // caches share it across consumers; no duplicate bitmap bank is retained.
      img.src = layer.url;
      stage.appendChild(img);
    }
    container.replaceChildren(stage);
    const loaded = Promise.all(pending).then(() => active, error => {
      if (!active) return false;
      const fallback = doc.createElement('p');
      fallback.setAttribute('role', 'status');
      fallback.textContent = options.fallbackText || 'Illustration unavailable.';
      stage.replaceChildren(fallback);
      stage.removeAttribute('role'); stage.removeAttribute('aria-label');
      Object.assign(stage.style, { height: 'auto', paddingTop: '0' });
      if (typeof options.onError === 'function') options.onError(error);
      return false;
    });
    return { element: stage, ready: Promise.race([loaded, cancelled]), dispose() {
      active = false;
      cancel(false);
      for (const img of images) { img.onload = img.onerror = null; img.removeAttribute('src'); }
      // Own frame only: a late disposal cannot erase a newer scene.
      if (stage.parentNode === container) stage.remove();
    } };
  }
  const api = Object.freeze({ version: 1, plan, mount });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FOTStaticArt = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
