// What every part of the Print Studio shares: church details, the logo, the controls and the way sheets go to the printer.
// js/print-layout.js has the geometry, js/print-qr.js the codes, css/print-studio.css the five designs.
const PrintBase = (() => {
  const LANG_NAMES = { en: 'English — King James Version', tl: 'Tagalog — Ang Dating Biblia', ceb: 'Bisaya (Cebuano) — Bugna' };
  const DESIGNS = [['olive', 'Olive and Parchment'], ['illustrated', 'Illustrated Gospel'], ['storybook', 'Biblical Storybook'], ['modern', 'Modern Minimalist'], ['ink', 'Black-and-white Ink Saving']];
  const CHURCH_FIELDS = [['name', 'Church name'], ['pastor', 'Pastor’s name'], ['address', 'Address'], ['contact', 'Contact number'], ['website', 'Website'], ['qr', 'QR code (web address or short message)'], ['services', 'Service schedule'], ['invite', 'Personal invitation']];
  const CHURCH = 'fot-print-church', LOGO = /^data:image\/png;base64,/;
  const church = () => store.get(CHURCH, {}) || {};
  const saveChurch = info => store.set(CHURCH, info);
  const clearChurch = () => { try { localStorage.removeItem(CHURCH); } catch {} };

  const FACES = ['400 16px "FOT Print Serif"', '700 16px "FOT Print Serif"', 'italic 500 16px "FOT Print Verse"', '400 16px "FOT Sans"', '700 16px "FOT Sans"'];
  async function stylesReady() {
    loadStyle('print-studio');
    const link = document.querySelector('link[href^="css/print-studio.css"]');
    if (!link.sheet) await new Promise((ok, bad) => { link.addEventListener('load', ok, { once: true }); link.addEventListener('error', () => { link.remove(); bad(new Error('styles')); }, { once: true }); });
    if (document.fonts) await Promise.all(FACES.map(f => document.fonts.load(f).catch(() => {})));
  }

  // ---------- Controls ----------
  const options = (list, chosen) => list.map(([v, n]) => `<option value="${esc(v)}"${String(v) === String(chosen) ? ' selected' : ''}>${esc(n)}</option>`).join('');
  const group = (title, html, open = true) => `<details class="ps-group"${open ? ' open' : ''}><summary>${title}</summary><div>${html}</div></details>`;
  const churchControls = info => `<p class="hint">All fields are optional. They are saved on this device only.</p>
        ${CHURCH_FIELDS.map(([k, n]) => k === 'services' || k === 'invite' || k === 'address' ? `<label>${n}<textarea rows="2" data-church="${k}" maxlength="240">${esc(info[k] || '')}</textarea></label>` : `<label>${n}<input type="text" data-church="${k}" maxlength="${k === 'qr' ? 200 : 100}" value="${esc(info[k] || '')}"></label>`).join('')}
        <label>Church logo<input type="file" data-logo accept="image/png,image/jpeg,image/webp,image/svg+xml"></label>
        <p class="ps-logo"></p><button type="button" class="btn" data-act="clear-church">Clear these details</button>`;
  function logoView(el) {
    const info = church();
    $('.ps-logo', el).innerHTML = LOGO.test(info.logo || '') ? `<img src="${info.logo}" alt="Church logo"> <button type="button" class="btn" data-act="drop-logo">Remove logo</button>` : '';
  }
  // A picture from the device is made small and kept as a PNG or JPEG on this device. It is never sent anywhere.
  function readPicture(file, most = 500, limit = 300000, type = 'image/png') {
    return new Promise((ok, bad) => {
      if (file.size > 8e6) return bad(new Error('large'));
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        let side = most, data = '';
        do {
          const w = img.naturalWidth || side, h = img.naturalHeight || side, k = Math.min(1, side / Math.max(w, h));
          const canvas = document.createElement('canvas'); canvas.width = Math.max(1, Math.round(w * k)); canvas.height = Math.max(1, Math.round(h * k));
          const pen = canvas.getContext('2d');
          if (type === 'image/jpeg') { pen.fillStyle = '#fff'; pen.fillRect(0, 0, canvas.width, canvas.height); }
          pen.drawImage(img, 0, 0, canvas.width, canvas.height);
          data = canvas.toDataURL(type, .86); side *= .7;
        } while (data.length > limit && side > 100);
        URL.revokeObjectURL(url); ok(data);
      };
      img.onerror = () => { URL.revokeObjectURL(url); bad(new Error('image')); };
      img.src = url;
    });
  }

  // ---------- Paper ----------
  const linesSVG = (W, H, lines, cls) => lines.length ? `<svg class="marks ${cls}" viewBox="0 0 ${W} ${H}" style="width:${W}mm;height:${H}mm" aria-hidden="true">${lines.map(([x1, y1, x2, y2]) => `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}"/>`).join('')}</svg>` : '';
  // Names inside a picture must differ on every sheet: the browser takes the first one, even when that one is hidden.
  let copies = 0;
  const fresh = html => { const k = `z${++copies}-`; return html.replace(/\bid="([^"]+)"/g, `id="${k}$1"`).replace(/url\((["']|&quot;)?[^"'()#]*#([^"')&]+)(?:["']|&quot;)?\)/g, `url(#${k}$2)`).replace(/href="#([^"]+)"/g, `href="#${k}$1"`); };
  function placeSheets(sheets, W, H) {
    let root = document.getElementById('ps-print');
    if (!root) { root = document.createElement('div'); root.id = 'ps-print'; document.body.append(root); }
    let page = document.getElementById('ps-page');
    if (!page) { page = document.createElement('style'); page.id = 'ps-page'; document.head.append(page); }
    page.textContent = `@page{size:${W}mm ${H}mm;margin:0}`;
    root.innerHTML = sheets.map(fresh).join(''); // the hidden preview has the same pictures
    document.body.classList.add('ps-printing');
    return root;
  }
  const clearSheets = () => { document.getElementById('ps-print')?.remove(); document.getElementById('ps-page')?.remove(); document.body.classList.remove('ps-printing'); };
  function print(sheets, W, H) {
    placeSheets(sheets, W, H);
    return Promise.all([...document.querySelectorAll('#ps-print img')].map(i => i.decode().catch(() => {}))).then(() => window.print());
  }
  // Pages are measured here, out of sight.
  let bench = null;
  function benchEl() {
    if (!bench?.isConnected) { bench = document.createElement('div'); bench.id = 'ps-bench'; bench.setAttribute('aria-hidden', 'true'); document.body.append(bench); }
    return bench;
  }
  return Object.freeze({ LANG_NAMES, DESIGNS, CHURCH_FIELDS, church, saveChurch, clearChurch, stylesReady, options, group, churchControls, logoView, readPicture, linesSVG, placeSheets, fresh, clearSheets, print, benchEl });
})();
