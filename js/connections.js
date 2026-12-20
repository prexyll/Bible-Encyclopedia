// Collision-free horizontal labels. Coordinates are recomputed at every zoom.
function connectionLabels(items, left, right, base, selected) {
  const boxes = [], out = [], gap = 6, room = right - left;
  for (const item of [...items].sort((a, b) => (b.id === selected) - (a.id === selected) || Math.abs(a.b - a.a) - Math.abs(b.b - b.a))) {
    if (Math.max(item.a, item.b) < left || Math.min(item.a, item.b) > right || room < 60) continue;
    const maxChars = Math.floor((room - 16) / 8);
    const text = item.name.length > maxChars ? item.name.slice(0, maxChars - 1) + '…' : item.name;
    const w = text.length * 8 + 12, a = Math.max(left, Math.min(right, item.a)), b = Math.max(left, Math.min(right, item.b));
    if (item.id !== selected && Math.abs(b - a) < w + 12) continue;
    const x = Math.max(left + w / 2, Math.min(right - w / 2, (a + b) / 2));
    const y = Math.max(16, base - Math.min(100, 22 + Math.abs(b - a) * .22) * 1.33 * .75 - 5);
    const box = [x - w / 2, x + w / 2, y - 16, y + 4];
    if (boxes.some(q => box[0] < q[1] + gap && q[0] < box[1] + gap && box[2] < q[3] + gap && q[2] < box[3] + gap)) continue;
    boxes.push(box); out.push({ ...item, x, y, text, box });
  }
  return out;
}
function prophecyConnectionPanel(p) {
  const quote = refs => refList(refs).map(r => refLink(r) + '<div data-verse="' + refData(r) + '" data-ed="KJV" data-max="200"></div>').join('');
  return '<h2>' + esc(pTitle(p)) + '</h2><p class="meta">' + esc(PGROUPS[p.group]) + '</p>' + timesOf(p) +
    '<h3>Original prophecy · KJV</h3>' + quote(givenRef(p)) +
    '<h3>Fulfilment or expected event · KJV</h3>' + quote(doneRef(p)) +
    '<h3>Biblical significance</h3><p>' + esc(p.sum) + '</p>' +
    '<h3>Teaching view · Fundamental Baptist</h3><p>' + esc(p.view) + '</p>' +
    '<h3>Connected events and supporting passages</h3>' +
    p.steps.map(s => '<section><h3>' + esc(s.t) + '</h3><p>' + esc(s.w) + '</p><p>' + esc(s.x) + '</p>' +
      s.at.map(a => { const event = a.e && HISTORY.find(e => e.id === a.e); return '<p class="meta">' + esc(LINK_NAME[linkKind(a)]) + ' · ' + esc(linkWhen(a)) + '</p>' + (event ? '<button class="chip" data-act="ev:' + esc(event.id) + '">' + esc(event.title) + '</button><p>' + esc(event.text) + '</p>' : ''); }).join('') +
      quote(s.r) + '</section>').join('') +
    (p.src ? '<h3>Sources</h3><p class="hint">' + esc(p.src) + '</p>' : '') +
    '<a class="btn main" href="#/prophecy/' + esc(p.id) + '">Open the drawing, step by step</a>';
}
