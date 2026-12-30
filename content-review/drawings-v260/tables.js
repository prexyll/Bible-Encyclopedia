// v260 review sample: Bible Drawings tables as real HTML tables. The words come from data/visuals.js, unchanged.
const FOTTableSamples = (() => {
  const e = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const parts = s => String(s).split(';').map(x => x.trim()).filter(Boolean);
  const isRef = (v, c) => c !== '' && parts(c).every(q => v.all.includes(q));
  const cell = (v, c) => isRef(v, c) ? parts(c).map(q => `<span class="bt-ref">${e(q)}</span>`).join(' ') : e(c);
  // compare: the first column names the point, the others are set side by side (Israel and the Church).
  const compares = v => v.cols[0] === '' || v.cols[0] === 'Point';
  function html(v) {
    const num = v.cols.map((_, i) => v.items.every(row => /^\d+$/.test(row[i]))), ref = v.cols.map((_, i) => v.items.every(row => isRef(v, row[i])));
    const cls = i => [num[i] && 'n', ref[i] && 'r'].filter(Boolean).join(' '), attr = i => cls(i) ? ` class="${cls(i)}"` : '';
    return `<figure class="bt${compares(v) ? ' cmp' : ''}" data-rows="${v.items.length}" data-cols="${v.cols.length}"><div class="bt-in"><h3>${e(v.title)}</h3><table><thead><tr>${v.cols.map((c, i) => `<th scope="col"${attr(i)}>${e(c)}</th>`).join('')}</tr></thead><tbody>${v.items.map(row => `<tr>${row.map((c, i) => i ? `<td${attr(i)}>${cell(v, c)}</td>` : `<th scope="row">${cell(v, c)}</th>`).join('')}</tr>`).join('')}</tbody></table><figcaption><b>${e(v.label)}</b><span>${e(v.note)}</span></figcaption></div></figure>`;
  }
  // The thumbnail shows the real headings and the first rows, large enough to read.
  const thumb = v => `<div class="tt" style="--n:${Math.min(3, v.cols.length)}">${v.cols.slice(0, 3).map(c => `<b>${e(c)}</b>`).join('')}${v.items.slice(0, 4).map(row => row.slice(0, 3).map((c, i) => `<span${i ? '' : ' class="h"'}>${e(c)}</span>`).join('')).join('')}</div>`;
  return { html, thumb };
})();
if (typeof module !== 'undefined') module.exports = FOTTableSamples;
