// Verse-by-verse lesson studies. data/lesson-studies.js is exported from the SQLite master (db/studies/*.txt).
// Loaded only when a lesson or theology page is opened.
const LessonStudy = (() => {
  const ROLES = { primary: 'Primary evidence', support: 'Supporting evidence', history: 'Historical context', cross: 'Cross-reference', illustration: 'Illustration', disputed: 'Disputed interpretation' };
  const get = key => Object.hasOwn(LESSON_STUDIES, key) ? LESSON_STUDIES[key] : null;
  // A note is optional. Only disputed readings and illustrations carry a visible label.
  const LABELS = { disputed: 'Disputed reading.', illustration: 'Illustration.' };
  const text = note => (LABELS[note[0]] ? LABELS[note[0]] + ' ' : '') + note[1];
  const quote = (r, note) => `<div class="quote">${refLink(r)}<div data-verse="${refData(r)}" data-max="200"></div>${note ? `<p class="ls-note">${LABELS[note[0]] ? `<b>${LABELS[note[0]]}</b> ` : ''}${linkify(note[1])}</p>` : ''}</div>`;
  const notes = (s, index) => refs => refs.map((r, i) => quote(r, s.p[index][i])).join('');
  const lessonPoints = (s, l) => l[8].map((p, i) => LessonView.point({ title: p[0], text: p[1], refs: p[2], rows: p[3] || [], number: i + 1 }, notes(s, i))).join('');
  // Gospel Sharing pages: notes are kept by section heading.
  const passages = (s, heading, refs) => refs.map((ref, i) => quote(parseRef(ref), s && s.p[heading] && s.p[heading][i])).join('');
  // Plain sections for the Control Center catalogue, in the same order as the page.
  const sections = (s, l) => l[8].map((p, i) => ({ heading: p[0], text: [p[1], ...(p[3] || []).map(row => row.filter(Boolean).join(' — ')), ...p[2].map((ref, k) => s.p[i][k] ? `${ref}: ${text(s.p[i][k])}` : ref)].join('\n'), refs: p[2] }));
  return Object.freeze({ get, lessonPoints, passages, sections, LABELS });
})();
