// Words with bold, italic and underline, edited as they look. They are kept as plain text with the same few marks the app
// reads (marks in js/core.js): **bold**, ~~italic~~, __underlined__; a line that begins with "• " or "1. " is a list line.
const Words = (() => {
  const { h, $, $$, esc } = Panel;
  const MARKED = /(\*\*|~~|__)(?=\S)([^\n]*?\S)\1/g, TAG = { '**': 'b', '~~': 'i', __: 'u' };
  const marks = html => html.replace(/(\*\*|~~|__) \1/g, ' ').replace(MARKED, (_, m, x) => `<${TAG[m]}>${marks(x)}</${TAG[m]}>`);
  const plain = s => { const t = String(s ?? '').replace(MARKED, '$2'); return t === String(s ?? '') ? t : plain(t); };
  const LIST = /^(?:• |\d+\. )/;
  const toHTML = text => String(text ?? '').split('\n').map(line => `<p${LIST.test(line) ? ' class="li"' : ''}>${marks(esc(line)) || '<br>'}</p>`).join('');

  const KEYS = [['b', '**', /^(B|STRONG)$/, s => /^(bold|[6-9]00)$/.test(s.fontWeight)], ['i', '~~', /^(I|EM)$/, s => s.fontStyle === 'italic'], ['u', '__', /^U$/, s => /underline/.test(s.textDecorationLine || s.textDecoration)]];
  const BLOCK = /^(P|DIV|LI|UL|OL|H[1-6]|BLOCKQUOTE|PRE|TR|TABLE|TBODY)$/;
  // What is in the box, line by line, as [{ text, b, i, u }].
  function lines(node) {
    const out = [[]];
    const walk = (n, on) => {
      if (n.nodeType === 3) { const text = n.data.replace(/[\u00a0\t\r\n]/g, ' ').replace(/[\u200b-\u200f\ufeff]/g, ''); if (text) out.at(-1).push({ text, ...on }); return; }
      if (n.nodeType !== 1) return;
      if (n.tagName === 'BR') { if (n.nextSibling || !BLOCK.test(n.parentNode.tagName)) out.push([]); return; }
      const block = BLOCK.test(n.tagName) && n !== node, now = { ...on };
      for (const [k, , tag, style] of KEYS) if (tag.test(n.tagName) || style(n.style)) now[k] = true;
      if (block && (out.at(-1).length || n.previousSibling)) out.push([]);
      n.childNodes.forEach(x => walk(x, now));
      if (block && n.nextSibling && !(n.nextSibling.nodeType === 1 && BLOCK.test(n.nextSibling.tagName))) out.push([]);
    };
    walk(node, {});
    return out;
  }
  function written(runs, keys = KEYS) {
    if (!keys.length) return runs.map(r => r.text).join('');
    const [[k, mark], ...rest] = keys, parts = [];
    for (const r of runs) { if (parts.length && Boolean(parts.at(-1)[0][k]) === Boolean(r[k])) parts.at(-1).push(r); else parts.push([r]); }
    return parts.map(list => {
      const text = written(list, rest);
      if (!list[0][k] || !plain(text).trim()) return text;
      const [, before, words, after] = /^(\s*)([^]*?)(\s*)$/.exec(text);
      return before + mark + words + mark + after;
    }).join('');
  }
  const read = node => lines(node).map(runs => written(runs).replace(/ {2,}/g, ' ').trim()).filter(Boolean).join('\n');

  // A box for words. one: a single paragraph. onchange(text) after every change.
  function box({ value = '', label, one = false, lang = 'en', onchange, path }) {
    const edit = h('div.rt-words', { contentEditable: 'true', role: 'textbox', 'aria-label': label, 'aria-multiline': String(!one), lang: lang === 'tl' ? 'fil' : lang, spellcheck: true, tabIndex: 0, data: { path: path || '' } });
    edit.innerHTML = toHTML(value);
    const changed = () => onchange(read(edit));
    const act = (name, arg) => { edit.focus(); document.execCommand('styleWithCSS', false, false); document.execCommand(name, false, arg); changed(); marked(); };
    const line = () => { const s = getSelection(); let n = s.anchorNode; while (n && n.parentNode !== edit) n = n.parentNode; return n?.nodeType === 1 ? n : null; };
    // List lines carry their own sign, just as the app shows them. The chosen lines get it, or lose it.
    function list(kind) {
      const s = getSelection();
      if (!s.rangeCount || !edit.contains(s.anchorNode)) edit.focus();
      const range = getSelection().getRangeAt(0), all = [...edit.children], chosen = all.filter(p => range.intersectsNode(p));
      const text = read(edit).split('\n'), has = x => kind === '•' ? /^• /.test(x) : /^\d+\. /.test(x);
      // The lines of the text and the paragraphs of the box are the same when no paragraph is empty.
      const rows = all.map(p => read(h('div', p.cloneNode(true)))), picks = chosen.map(p => all.indexOf(p)), off = picks.every(i => has(rows[i]) || !rows[i]);
      let n = 0;
      const next = rows.map((x, i) => { if (!picks.includes(i) || !x) return x; const bare = x.replace(LIST, ''); return off ? bare : kind === '•' ? '• ' + bare : `${++n}. ${bare}`; });
      if (next.join('\n') === text.join('\n')) return;
      edit.innerHTML = toHTML(next.filter((x, i) => x || picks.includes(i)).join('\n'));
      const at = edit.children[Math.min(picks.at(-1) ?? 0, edit.children.length - 1)];
      if (at) { const r = document.createRange(); r.selectNodeContents(at); r.collapse(false); s.removeAllRanges(); s.addRange(r); }
      changed();
    }
    const tool = (text, title, go, key) => h('button', { type: 'button', title, 'aria-label': title, data: key ? { on: key } : {}, onmousedown: e => e.preventDefault(), onclick: go }, text);
    const bar = h('div.rt-bar', { role: 'toolbar', 'aria-label': `${label}: letters` }, tool(h('b', 'B'), 'Bold (Ctrl+B)', () => act('bold'), 'bold'), tool(h('i', 'I'), 'Italic (Ctrl+I)', () => act('italic'), 'italic'),
      tool(h('u', 'U'), 'Underline (Ctrl+U)', () => act('underline'), 'underline'), ...(one ? [] : [tool('• List', 'Bulleted list', () => list('•')), tool('1. List', 'Numbered list', () => list('1'))]),
      tool('+ Verse', 'Put a Bible reference in the words', async () => {
        const s = getSelection(), range = s.rangeCount && edit.contains(s.anchorNode) ? s.getRangeAt(0).cloneRange() : null;
        const ref = await Fields.findVerse(); if (!ref) return;
        edit.focus(); if (range) { s.removeAllRanges(); s.addRange(range); }
        act('insertText', ref);
      }));
    function marked() { for (const b of $$('[data-on]', bar)) b.setAttribute('aria-pressed', String(document.queryCommandState(b.dataset.on))); }
    edit.addEventListener('keyup', marked); edit.addEventListener('mouseup', marked);
    edit.addEventListener('input', () => { if (!edit.firstChild) edit.innerHTML = '<p><br></p>'; for (const p of edit.children) p.className = LIST.test(p.textContent) ? 'li' : ''; changed(); });
    edit.addEventListener('paste', e => { e.preventDefault(); const text = (e.clipboardData.getData('text/plain') || '').replace(/\r\n?/g, '\n').replace(/\n{2,}/g, '\n').trim(); document.execCommand('insertText', false, one ? text.replace(/\n/g, ' ') : text); });
    edit.addEventListener('drop', e => e.preventDefault());
    edit.addEventListener('keydown', e => {
      if (e.key === 'Enter' && one) return e.preventDefault();
      if (e.key !== 'Enter' || e.shiftKey) return;
      const p = line(), m = p && LIST.exec(p.textContent); // a list goes on with the next line; an empty one ends it
      if (!m) return;
      e.preventDefault();
      if (!p.textContent.replace(LIST, '').trim()) { p.replaceChildren(document.createElement('br')); p.className = ''; return changed(); }
      document.execCommand('insertParagraph'); document.execCommand('insertText', false, m[0][0] === '•' ? '• ' : `${parseInt(m[0]) + 1}. `); changed();
    });
    document.execCommand('defaultParagraphSeparator', false, 'p');
    return h('div.rt', bar, edit);
  }
  return { box, read, toHTML, plain, marks };
})();
