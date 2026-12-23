// Verse-by-verse lesson studies. data/lesson-studies.js is exported from the SQLite master (db/studies/*.txt).
// Loaded only when a lesson or theology page is opened.
const LessonStudy = (() => {
  const ROLES = { primary: 'Primary evidence', support: 'Supporting evidence', history: 'Historical context', cross: 'Cross-reference', illustration: 'Illustration', disputed: 'Disputed interpretation' };
  const get = key => Object.hasOwn(LESSON_STUDIES, key) ? LESSON_STUDIES[key] : null;
  // A note is optional. Only disputed readings and illustrations carry a visible label.
  const LABELS = { disputed: 'Disputed reading.', illustration: 'Illustration.' };
  const text = note => (LABELS[note[0]] ? LABELS[note[0]] + ' ' : '') + note[1];
  // The original renderer draws every passage; a note is only added inside the end of its box.
  const annotate = (html, note) => note ? html.replace(/<\/div>$/, () => `<p class="ls-note">${LABELS[note[0]] ? `<b>${LABELS[note[0]]}</b> ` : ''}${linkify(note[1])}</p></div>`) : html;
  const lessonPoints = (s, l, quotes) => l[8].map((p, i) => LessonView.point({ title: p[0], text: p[1], refs: p[2], rows: p[3] || [], number: i + 1 },
    (refs, options) => refs.map((r, k) => annotate(quotes([r], options), s.p[i][k])).join(''))).join('');
  // Gospel Sharing pages: notes are kept by section heading. These pages always quote the whole passage from the KJV.
  const passages = (s, heading, refs) => refs.map((ref, i) => { const r = parseRef(ref); return r ? annotate(LessonView.passages([r], { max: null, edition: 'KJV' }), s.p[heading] && s.p[heading][i]) : ''; }).join('');
  // Control Center catalogue: the original section, with any notes added after its text.
  const sections = (s, i, section) => {
    const added = section.refs.map((ref, k) => s.p[i][k] ? `\n${ref}: ${text(s.p[i][k])}` : '').join('');
    return { ...section, text: section.text + added, ...(section.intro === undefined ? {} : { intro: section.intro + added }) };
  };
  return Object.freeze({ get, lessonPoints, passages, sections, LABELS });
})();
