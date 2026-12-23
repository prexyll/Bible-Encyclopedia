// Verse-by-verse lesson studies. data/lesson-studies.js is exported from the SQLite master (db/studies/*.txt).
// Loaded only when a lesson or theology page is opened.
const LessonStudy = (() => {
  const ROLES = { primary: 'Primary evidence', support: 'Supporting evidence', history: 'Historical context', cross: 'Cross-reference', illustration: 'Illustration', disputed: 'Disputed interpretation' };
  const get = key => Object.hasOwn(LESSON_STUDIES, key) ? LESSON_STUDIES[key] : null;
  const block = (title, text, extra = '') => `<section class="lpt ls-block"><h2>${title}</h2><p>${linkify(text)}</p>${extra}</section>`;
  const quote = (r, note) => `<div class="quote">${refLink(r)}<div data-verse="${refData(r)}" data-max="200"></div>${note ? `<p class="ls-note"><b>${ROLES[note[0]]}.</b> ${linkify(note[1])}</p>` : ''}</div>`;
  const intro = s => block('The question', s.q) + block('Biblical foundation', s.f[1], quote(parseRef(s.f[0])));
  const outro = s => block('Biblical synthesis', s.s) + block('Conclusion', s.c);
  const notes = (s, index) => refs => refs.map((r, i) => quote(r, s.p[index][i])).join('');
  const lessonPoints = (s, l) => l[8].map((p, i) => LessonView.point({ title: p[0], text: p[1], refs: p[2], rows: p[3] || [], number: i + 1 }, notes(s, i))).join('');
  // Gospel Sharing pages: notes are kept by section heading.
  const passages = (s, heading, refs) => refs.map((ref, i) => quote(parseRef(ref), s && s.p[heading] && s.p[heading][i])).join('');
  // Plain sections for the Control Center catalogue, in the same order as the page.
  function sections(s, l) {
    return [{ heading: 'The question', text: s.q, refs: [] }, { heading: 'Biblical foundation', text: s.f[1], refs: [s.f[0]] },
      ...l[8].map((p, i) => ({ heading: p[0], text: [p[1], ...(p[3] || []).map(row => row.filter(Boolean).join(' — ')), ...p[2].map((ref, k) => `${ref} (${ROLES[s.p[i][k][0]]}): ${s.p[i][k][1]}`)].join('\n'), refs: p[2] })),
      { heading: 'Biblical synthesis', text: s.s, refs: [] }, { heading: 'Conclusion', text: s.c, refs: [] }];
  }
  return Object.freeze({ get, intro, outro, lessonPoints, passages, sections, ROLES });
})();
