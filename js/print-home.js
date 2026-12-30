// Print Studio, first page: #/print. Small, so that it opens at once; each section's own words and tools are loaded when
// that section is opened (SPEED.md).
const PrintHome = (() => {
  const SECTIONS = [['tracts', 'Gospel Tracts', 'Printable tracts in English, Tagalog and Cebuano', 'way'],
    ['', 'Bible Lesson Handouts', 'Lessons on one or two pages', 'light'], ['', 'New Believers Booklets', 'The first steps of a new believer', 'water'],
    ['', 'Scripture Cards', 'Memory verses to carry and give', 'gift'], ['', 'Bible Maps and Charts', 'Large sheets for teaching', 'road'], ['', 'Custom Print Layouts', 'Your own words and pictures', 'ways']];
  function view(el) {
    el.innerHTML = `<div class="page wide ps"><h1>Print Studio</h1><p class="lead">Make your own Bible literature, ready for any printer, without internet.</p><div class="ps-hub">${SECTIONS.map(([to, name, about, art]) =>
      `<${to ? `a href="#/print/${to}"` : 'div'} class="ps-section${to ? '' : ' later'}"><span class="thumb-art t-olive">${PrintArt.own(PrintArt.scene(art))}</span><b>${name}</b><small>${about}</small>${to ? '' : '<em>Later phase</em>'}</${to ? 'a' : 'div'}>`).join('')}</div></div>`;
    loadStyle('print-studio');
    return null;
  }
  return Object.freeze({ view });
})();
function viewPrintStudio(el, p) { return p[0] ? PrintStudio.view(el, p) : PrintHome.view(el); }
