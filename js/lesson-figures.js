// Lesson diagrams and tables on slides and Teaching reading screens. Loads with the lesson group, not on the first page.
// Nothing here redraws or rewrites a lesson: it copies the diagram, table rows or list items already on the page.
const LessonFigures = (() => {
  // Comparative comparison rows are not listed: Presentation already shows them as point and Scripture slides.
  const selector = '.tblw:not(:has(.cmp-table)), figure, .satan-timeline ol, ol.daniel-lesson-timeline';

  // Puts as many whole items on each slide as fit. An item too tall by itself gets its own slide (show() then shrinks it).
  function pages(items, wrap, slide, fits) {
    const out = [];
    let batch = [], first = 0;
    const flush = () => { if (batch.length) out.push(slide(wrap(batch, first), out.length)); first += batch.length; batch = []; };
    for (const item of items) {
      if (batch.length && !fits(slide(wrap([...batch, item], first), out.length))) flush();
      batch.push(item);
    }
    flush();
    return out;
  }

  // fits(slide) measures a slide on the real presentation page.
  function slides(el, title, sourceId, fits) {
    const make = kind => (html, chunk) => ({ title, html, kind, sourceId, chunk });
    if (el.localName === 'figure')
      return [make('figure')(`<div class="presentation-figure${el.querySelector('figcaption ol') ? ' with-legend' : ''}">${el.innerHTML}</div>`, 0)];
    if (el.localName === 'ol')
      return pages([...el.children].filter(li => !li.hidden).map(li => li.outerHTML),
        (batch, first) => `<ol class="presentation-steps" start="${first + 1}">${batch.join('')}</ol>`, make('table'), fits);
    const table = el.querySelector('table'), head = table.tHead?.outerHTML || '';
    return pages([...table.tBodies[0].rows].map(r => r.outerHTML),
      batch => `<div class="tblw"><table class="${table.className}">${head}<tbody>${batch.join('')}</tbody></table></div>`, make('table'), fits);
  }

  // Teaching reading screens measure text by character position; these keep every break between two table rows.
  const rows = table => {
    let at = table.tHead?.textContent.length || 0;
    return [...table.tBodies].flatMap(b => [...b.rows]).map(row => ({ row, start: at, end: at += row.textContent.length }));
  };
  const rowEnds = table => rows(table).map(r => r.end);
  function tableRows(table, start, end) {
    const copy = table.cloneNode(false), body = document.createElement('tbody');
    if (table.tHead) copy.append(table.tHead.cloneNode(true)); // the headings repeat on every screen
    body.append(...rows(table).filter(r => r.end > start && r.start < end).map(r => r.row.cloneNode(true)));
    copy.append(body);
    return copy;
  }

  if (typeof document !== 'undefined' && document.head) {
    const style = document.createElement('style');
    style.textContent = `
#presentation-paper[data-kind=figure]{display:flex;flex-direction:column;overflow:hidden;padding-block:clamp(16px,2.5vh,40px)}
#presentation-paper[data-kind=figure] .presentation-lesson-title,#presentation-paper[data-kind=figure] .presentation-topic{margin-bottom:12px;flex:none}
#presentation-paper[data-kind=figure] .presentation-body{flex:1;min-height:0}
#presentation-paper .presentation-figure{display:flex;flex-direction:column;align-items:center;height:100%;gap:12px}
#presentation-paper .presentation-figure.with-legend{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr);align-items:center}
#presentation-paper .presentation-figure svg{flex:1;min-height:0;min-width:0;width:100%!important;height:100%;max-width:none!important;max-height:none!important}
#presentation-paper .presentation-figure figcaption{font-size:max(18px,.55em);line-height:1.35}
#presentation-paper .presentation-figure figcaption ol{margin:0;padding-left:1.4em}
#presentation-paper[data-kind=table] .presentation-body{font-size:calc(var(--teaching-font,42.6667px)*.7)}
#presentation-paper[data-kind=table] .tblw{overflow:visible;margin:0}
#presentation-paper[data-kind=table] .ltbl{font-size:1em}
#presentation-paper .presentation-steps{margin:0;padding-left:1.8em}
#presentation-paper .presentation-steps li{margin:0 0 .45em}
#presentation-paper .presentation-steps li>span,#presentation-paper .presentation-steps li>small{display:block}
#presentation-paper .presentation-body a{color:var(--gold)}`;
    document.head.append(style);
  }
  return Object.freeze({ selector, slides, rowEnds, tableRows });
})();
