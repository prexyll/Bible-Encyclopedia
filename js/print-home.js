// Print Studio, first page: #/print. Small, so that it opens at once; each section's own words and tools are loaded when
// that section is opened (SPEED.md).
const PrintHome = (() => {
  const SECTIONS = [['tracts', 'Gospel Tracts', 'Printable tracts in English, Tagalog and Cebuano', 'way'],
    ['handouts', 'Bible Lesson Handouts', 'Lessons on one page, two pages or in full', 'light'], ['booklets', 'New Believers Booklets', 'The first steps of a new believer', 'water'],
    ['cards', 'Scripture Cards', 'Memory verses to carry and give', 'gift'], ['charts', 'Bible Maps and Charts', 'Maps, charts and all 78 drawings, up to large posters', 'road'], ['custom', 'Custom Print Layouts', 'Your own words and pictures', 'ways']];
  function view(el) {
    el.innerHTML = `<div class="page wide ps"><h1>Print Studio</h1><p class="lead">Make your own Bible literature, ready for any printer, without internet.</p><div class="ps-hub">${SECTIONS.map(([to, name, about, art]) =>
      `<a href="#/print/${to}" class="ps-section"><span class="thumb-art t-olive">${PrintArt.own(PrintArt.scene(art))}</span><b>${name}</b><small>${about}</small></a>`).join('')}</div></div>`;
    loadStyle('print-studio');
    return null;
  }
  return Object.freeze({ view });
})();
function viewPrintStudio(el, [section, id]) {
  const other = { handouts: () => PrintHandouts, booklets: () => PrintBooklets, cards: () => PrintCards, charts: () => PrintCharts, custom: () => PrintCustom }[section];
  if (!section) return PrintHome.view(el);
  if (!other) return PrintStudio.view(el, [section, id]);
  loadStyle('print-studio');
  let name = id || ''; try { name = decodeURIComponent(name); } catch {}
  return other().view(el, name);
}
