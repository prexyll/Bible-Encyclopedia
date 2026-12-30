// The review page: gallery, themes, ink saving, full screen. Each picture is drawn only when it comes near the screen.
(() => {
  const ORDER = [15, 58, 50, 69, 9, 20, 5, 18, 3, 14, 6, 61, 33, 10], TABLES = [3, 14], $ = s => document.querySelector(s);
  const KIND = { art: 'Illustration', scene: 'Illustration', flow: 'Flowchart', line: 'Chronological chart', tree: 'Family tree', table: 'Table', cards: 'Chart' };
  const of = id => FOT_VISUALS.find(v => v.id === id), draw = id => TABLES.includes(id) ? FOTTableSamples.html(of(id)).replace('class="bt', 'class="bt full') : FOTDrawingSamples.svg(id);
  const seen = new IntersectionObserver(list => { for (const x of list) if (x.isIntersecting) { seen.unobserve(x.target); x.target.innerHTML = x.target.make(); } }, { rootMargin: '400px' });
  const later = (el, make) => { el.make = make; seen.observe(el); };
  const phone = matchMedia('(max-width:560px)').matches;
  for (const id of ORDER) {
    const v = of(id), a = document.createElement('a'), s = document.createElement('section');
    a.className = 'tc'; a.href = '#d' + id; a.innerHTML = `<span class="tc-p${id === 18 ? ' keep' : ''}"></span><span class="tc-n">${v.title}<small>${KIND[v.type]}</small></span>`; $('#tg').append(a);
    later(a.firstChild, () => TABLES.includes(id) ? FOTTableSamples.thumb(v) : id === 18 ? FOTDrawingSamples.svg(18).replace(/viewBox="[^"]*"/, 'viewBox="336 60 292 164"') : FOTDrawingSamples.thumb(id));
    s.className = 'one'; s.id = 'd' + id; s.innerHTML = `<div class="t"><b>${id}. ${v.title}</b><button type="button">Full screen</button></div><div class="${TABLES.includes(id) ? 'tab' : 'pic'}" style="min-height:${phone ? 200 : 300}px"></div>`; $('#all').append(s);
    later(s.lastChild, () => { s.lastChild.style.minHeight = ''; return phone && TABLES.includes(id) ? draw(id).replace(' full', '') : draw(id); });
    s.querySelector('button').onclick = () => s.requestFullscreen?.();
  }
  addEventListener('beforeprint', () => document.querySelectorAll('.one>div:last-child').forEach(el => { if (!el.firstChild) { seen.unobserve(el); el.style.minHeight = ''; el.innerHTML = el.make(); } }));
  const bar = $('#bar');
  for (const [id, t] of Object.entries(THEMES)) { const b = document.createElement('button'); b.type = 'button'; b.dataset.themeChoice = id; b.textContent = t.name; b.onclick = () => applyTheme(id); bar.append(b); }
  const ink = document.createElement('button'); ink.type = 'button'; ink.textContent = 'Ink saving'; ink.setAttribute('aria-pressed', 'false');
  ink.onclick = () => { const on = ink.getAttribute('aria-pressed') !== 'true'; ink.setAttribute('aria-pressed', on); $('main').style.cssText = on ? FOTDrawingSamples.inkStyle + ';background:#fff;color:#111' : ''; };
  bar.append(ink); applyTheme(document.documentElement.dataset.theme || 'classic');
})();
