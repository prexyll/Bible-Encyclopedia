// Shared lesson markup. Domain adapters choose existing semantic variants; no per-lesson layout.
// Text is escaped or linkified here; Scripture text still comes from core.fillVerses afterwards.
const LessonView = (() => {
  function passages(refs, {layout = 'quote', max = 4, edition = null} = {}) {
    return refs.map(r => {
      const link = refLink(r), holder = `<div data-verse="${refData(r)}"${max == null ? '' : ` data-max="${max}"`}${edition == null ? '' : ` data-ed="${esc(edition)}"`}></div>`;
      return layout === 'parallel' ? `<section class="gospel-passage"><h3>${link}</h3>${holder}</section>` : `<div class="quote">${link}${holder}</div>`;
    }).join('');
  }
  // References written in English inside a translated text are shown with the book names of that language.
  const local = html => LANG === 'en' ? html : html.replace(/(<a class="ref" data-ref="([\d.]+)"[^>]*>)[^<]*/g, (_, tag, r) => tag + esc(refName(refFromData(r), LANG === 'tl' ? 'ADB' : 'BUGNA')));
  function table(rows = []) {
    return rows.length ? `<div class="tblw"><table class="ltbl"><thead><tr>${rows[0].map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(r => `<tr>${r.map((c, i) => i ? `<td>${esc(c)}</td>` : `<th>${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>` : '';
  }
  function point({title, text, refs, rows = [], number, variant = 'lesson'}, quoteRenderer = passages) {
    const theology = variant === 'theology', tag = theology ? 'div' : 'section', heading = theology ? 'h3' : 'h2';
    const label = (number == null ? '' : number + '. ') + esc(title);
    return `<${tag} class="lpt"><${heading}>${label}</${heading}>${text || theology ? `<p>${linkify(text)}</p>` : ''}${table(rows)}${quoteRenderer(refs.map(parseRef).filter(Boolean))}</${tag}>`;
  }
  // There is one Back, in the header. The page above is offered here only when Back would not open it.
  const cameFrom = href => typeof VISITED !== 'undefined' && VISITED.at(-2) === href;
  const crumb = (href, label) => cameFrom(href) ? '' : `<p class="crumbs lesson-back"><a class="btn" href="${esc(href)}">Go to ${esc(label)}</a></p>`;
  const heading = (number, title, meta) => `<h1>${number}. ${esc(title)}</h1><p class="meta">${esc(meta)}</p>`;
  function navigation(previous, next) {
    const link = x => `<a class="btn" href="${esc(x.href)}">${esc(x.label)}</a>`;
    return `<div class="row between">${previous ? link(previous) : '<span></span>'}${next ? link(next) : ''}</div>`;
  }
  // Section navigation uses the same row links as the established lesson lists.
  function linkRow({href,label,description}) {
    return `<a class="rowb section-link" href="${esc(href)}"><span class="section-link-copy"><b>${esc(label)}</b>${description ? `<small>${esc(description)}</small>` : ''}</span><span class="section-link-arrow" aria-hidden="true">›</span></a>`;
  }
  function linkPanel(title, entries) {
    return `<section class="section-panel"><h2>${esc(title)}</h2><div class="section-links">${entries.map(linkRow).join('')}</div></section>`;
  }
  function mount(el, html, prefix = '') {
    el.innerHTML = `<div class="page">${prefix}${html}</div>`;
    fillVerses(el);
  }
  return Object.freeze({passages, local, point, table, crumb, heading, navigation, linkRow, linkPanel, mount});
})();
