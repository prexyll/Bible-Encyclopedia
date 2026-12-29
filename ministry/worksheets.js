// The printed activity sheet of a lesson and its separate teacher page. Not connected to the app yet: samples for approval.
// Everything comes from the lesson's own words; the memory verse stays exactly as it is in the King James Version.
var FOTWorksheets = globalThis.FOTWorksheets || (() => {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', number = c => A.indexOf(c.toUpperCase()) + 1;
  // Puzzle words for ages 3-6 are chosen by hand for each lesson; every one must stand in the memory verse.
  const short = w => w.extra.words.filter(x => new RegExp(`\\b${x}\\b`, 'i').test(w.verse.text));
  // One part of the verse for ages 7-18, between two marks: about eight words.
  const part = text => text.split(/[,;:.?!]+/).map(x => x.trim()).filter(x => x.split(' ').length > 2).sort((a, b) => Math.abs(a.split(' ').length - 8) - Math.abs(b.split(' ').length - 8))[0] || text;
  const boxes = (word, solved) => `<span class="word">${[...word].map(c => number(c) ? `<span class="cell"><b>${solved ? c.toUpperCase() : ''}</b><i>${number(c)}</i></span>` : `<span class="mark">${esc(c)}</span>`).join('')}</span>`;
  const guide = `<table class="guide">${[0, 13].map(from => `<tr>${[...A].slice(from, from + 13).map((c, i) => `<td><b>${c}</b><br>${from + i + 1}</td>`).join('')}</tr>`).join('')}</table>`;
  const STYLE = `<style>@page{size:A4;margin:12mm}.ws{font-family:Arial,Helvetica,sans-serif;color:#000;line-height:1.4}.ws.LE{font-size:16pt}.ws.BA{font-size:13.5pt}.ws.RT{font-size:12.5pt}.ws.teach{font-size:10.5pt}
    .ws section{break-after:page}.ws section:last-child{break-after:auto}.ws h1{font-size:1.7em;margin:0;line-height:1.15}.ws .sub{margin:2pt 0 8pt;font-size:11pt}.ws .why{border:2px solid #000;border-radius:10pt;padding:6pt 10pt;margin:0 0 10pt}
    .ws .job{border-top:2.5px solid #000;padding-top:7pt;margin-top:12pt;break-inside:avoid}.ws h2{font-size:1.2em;margin:0 0 3pt}.ws h2 span{display:inline-block;min-width:1.5em;height:1.5em;line-height:1.5em;border-radius:50%;background:#000;color:#fff;text-align:center;margin-right:6pt;print-color-adjust:exact;-webkit-print-color-adjust:exact}
    .ws p{margin:3pt 0}.ws ul{margin:3pt 0}.ws .long{break-inside:auto}.ws ol{margin:3pt 0;padding-left:1.4em}.ws .guide{border-collapse:collapse;width:100%;margin:6pt 0;table-layout:fixed}.ws .guide td{border:1px solid #000;text-align:center;padding:2pt 0;font-size:13pt;line-height:1.15}
    .ws .word{display:inline-flex;margin:4pt 14pt 4pt 0;vertical-align:top;break-inside:avoid}.ws .cell{display:inline-flex;flex-direction:column;align-items:center;margin-right:3pt}.ws .cell b{border:1.5px solid #000;width:1.75em;height:1.85em;line-height:1.85em;text-align:center}.ws .cell i{font-style:normal;font-size:.8em}.ws .mark{align-self:flex-start;line-height:1.9em}
    .ws.LE .cell b{width:2.4em;height:2.5em;line-height:2.5em}.ws .trace{font:700 66pt/1.15 Arial,sans-serif;letter-spacing:10pt;color:transparent;-webkit-text-stroke:1.4px #000}.ws .line{border-bottom:1.3px solid #000;height:26pt}.ws .draw{border:2px solid #000;border-radius:10pt;height:72mm}
    .ws .pick{display:inline-block;margin:2pt 22pt 6pt 0}.ws .pick b{display:inline-block;width:1.1em;height:1.1em;border:2px solid #000;border-radius:50%;margin-right:7pt;vertical-align:-3pt}.ws .safe{border:2px dashed #000;border-radius:8pt;padding:5pt 9pt;margin:6pt 0}</style>`;
  const top = w => `<h1>${w.title}</h1><p class="sub">${esc(w.group)}, ages ${w.range} · Lesson ${esc(w.code)} · ${esc(w.reading)}</p>`;
  const why = (w, text) => `<div class="why"><strong>What this teaches:</strong> ${text}</div>`;
  const job = (n, name, html, cls = '') => `<div class="job ${cls}"><h2><span>${n}</span>${name}</h2>${html}</div>`;
  const quiz = w => w.lesson.quiz.map((q, i) => `<p style="break-inside:avoid"><strong>${i + 1}. ${w.rich(q.q)}</strong><br>${q.choices.map(c => `<span class="pick"><b></b>${esc(c.replace(/[[\]]/g, ''))}</span>`).join('')}</p>`).join('');
  const lines = n => '<div class="line"></div>'.repeat(n);
  // The verse with a gap where a puzzle word belongs.
  const gaps = (text, words) => words.reduce((t, x) => t.replace(new RegExp(`\\b${x}\\b`), '_'.repeat(x.length + 4)), esc(text));

  function student(w) {
    const { age, lesson, verse, rich, extra } = w, does = lesson.doctrine.map(rich)[0];
    const EXAMPLE = `<p><strong>Look, this one is done:</strong> ${boxes('GOD', true)}</p><p>7 is G. 15 is O. 4 is D. The word is <strong>GOD</strong>.</p>`;
    if (age === 'LE') {
      const words = short(w);
      return `<div class="ws LE"><section>${top(w)}${why(w, does)}
        ${job(1, 'Trace the word', `<p>Go over the big letters with your pencil or crayon.</p><div class="trace">${words.at(-1).toUpperCase()}</div>`)}
        ${job(2, `Secret word${words.length > 1 ? 's' : ''}`, `<p>1. Look at the number under each box. 2. Find that number in the guide. 3. Write its letter in the box.</p>${guide}${EXAMPLE}
          <p><strong>Now you:</strong></p><p>${words.map(x => boxes(x)).join('')}</p><p>Listen to the verse and say your words:</p><p>“${gaps(verse.text, words)}” (${esc(verse.name)})</p>`)}</section>
        <section>${top(w)}${job(3, 'Which is right?', `<p>A grown-up reads. Color the circle of the right answer.</p>${quiz(w)}`)}
        ${job(4, 'Do it together', `<p>${extra.do}</p><div class="safe"><strong>With a grown-up.</strong> ${extra.safe}</div>`)}
        ${job(5, 'Draw', `<p>${extra.draw}</p><div class="draw"></div>`)}</section></div>`;
    }
    const message = part(verse.text), ba = age === 'BA';
    return `<div class="ws ${age}"><section>${top(w)}${why(w, does)}
      ${job(1, 'Secret message', `<p>Every number stands for a letter. Find the number in the guide and write its letter in the box above it. The message is part of the memory verse, ${esc(verse.name)}.</p>${guide}<p><strong>Example:</strong> ${boxes('GOD', true)} 7 is G, 15 is O, 4 is D: GOD.</p><p>${message.split(' ').map(x => boxes(x)).join('')}</p>
        <p>${ba ? 'Write the whole message here. Then check it in your Bible:' : `Now write the whole verse from memory. Then check it in your Bible. ${extra.ask}`}</p>${lines(ba ? 2 : 6)}`)}</section>
      <section>${top(w)}${job(2, 'Check what you learned', `<p>Fill in the circle of the right answer.</p>${quiz(w)}`)}
      ${job(3, 'Think and write', `<p>Read ${esc(w.reading)} first. Then answer in your own words.</p>${lesson.discussion.map(([q]) => `<div style="break-inside:avoid"><p><strong>${rich(q)}</strong></p>${lines(ba ? 2 : 3)}</div>`).join('')}`, 'long')}
      ${job(4, 'Live it this week', `<p>Choose one. Tick it when you have done it.</p>${lesson.application.map(x => `<p>☐ ${rich(x)}</p>`).join('')}`)}</section></div>`;
  }
  function teacher(w) {
    const { age, lesson, verse, rich, extra } = w, words = age === 'LE' ? short(w) : [part(verse.text)];
    return `<div class="ws teach"><section><p class="sub"><strong>TEACHER PAGE: ANSWERS. Do not give this page to the students.</strong></p>${top(w)}
      <h2>Why we do this</h2><p>${rich(lesson.doctrine[0])}</p>${lesson.explanation.filter(([k]) => k === 'view').map(([, x]) => `<p>${rich(x)}</p>`).join('')}
      <h2>Bring</h2><p>${extra.bring}</p>
      <h2>Answers</h2><p><strong>Secret ${age === 'LE' ? 'words' : 'message'}:</strong> ${words.map(x => esc(x.toUpperCase())).join(', ')}</p><p><strong>Memory verse:</strong> “${esc(verse.text)}” (${esc(verse.name)})</p>
      <ol>${lesson.quiz.map(q => `<li>${rich(q.q)} <strong>${esc(q.choices[q.correct].replace(/[[\]]/g, ''))}</strong> ${rich(q.why)}</li>`).join('')}</ol>
      <h2>Talk about it</h2><ol>${lesson.discussion.map(([q, a]) => `<li>${rich(q)}<br><em>${rich(a)}</em></li>`).join('')}</ol>
      <h2>How to help</h2><ul>${extra.help.map(x => `<li>${x}</li>`).join('')}</ul><div class="safe"><strong>Safety:</strong> ${extra.safe}</div>${w.cards || ''}</section></div>`;
  }
  return { student, teacher, STYLE };
})();
