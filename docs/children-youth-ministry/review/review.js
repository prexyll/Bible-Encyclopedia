const main = document.querySelector("main");
const editionSelect = document.querySelector("#edition");
const themeSelect = document.querySelector("#theme");
const keys = Object.keys(pilots);
let activeView = "home";

function escapeHTML(value) {
  const span = document.createElement("span");
  span.textContent = value;
  return span.innerHTML;
}
function art(lesson) {
  return '<img src="art/' + lesson.art + '-screen.webp" alt="' + lesson.alt + '" width="960" height="640">';
}
function link(text, target, primary = false) {
  return '<a class="action' + (primary ? ' primary' : '') + '" href="' + target + '">' + text + '</a>';
}
function intro(title, text) {
  return '<div class="intro"><h1>' + title + '</h1>' + (text ? '<p>' + text + '</p>' : '') + '</div>';
}
function pilotCards(button, route) {
  return '<div class="cards">' + keys.map(key => {
    const p = pilots[key];
    return '<article class="card">' + art(p) + '<div class="copy"><div class="label">' + p.age +
      '</div><h3>' + p.track + '</h3><p>' + p.title + '</p>' + link(button, '#' + route + '/' + key) + '</div></article>';
  }).join('') + '</div>';
}
function home() {
  const p = pilots.le;
  main.innerHTML = '<section class="hero"><div class="copy"><div class="label">Illustrated Bible lessons</div><h1>Open the Bible together</h1>' +
    '<p>Read a story, explore what Scripture teaches, and take the lesson into the classroom or home.</p><div class="actions">' +
    link('Choose an age group', '#tracks', true) + link('Try a lesson', '#lesson/le') + '</div></div>' + art(p) + '</section>' +
    '<section class="section"><h2>Choose a starting point</h2>' + pilotCards('Browse curriculum', 'curriculum') + '</section>';
}
function browse(key) {
  const p = pilots[key];
  main.innerHTML = intro(p.track, p.age + ' · 52 weeks') +
    '<div class="selector" aria-label="Age group">' + keys.map(id =>
      '<a class="action" ' + (id === key ? 'aria-current="page" ' : '') + 'href="#curriculum/' + id + '">' + pilots[id].track + '</a>'
    ).join('') + '</div><div class="section"><label for="find">Find a week by title or passage</label><br><input id="find" type="search" style="font:inherit;padding:.45rem;max-width:100%"><p id="filter-count" aria-live="polite"></p><div id="weeks"></div></div>';
  const input = main.querySelector('#find');
  const results = main.querySelector('#weeks');
  function update() {
    const term = input.value.trim().toLowerCase();
    const found = curriculum.map((row, i) => ({...row, week: i + 1})).filter(row =>
      (row.title + ' ' + row.ref + ' ' + row.week).toLowerCase().includes(term));
    main.querySelector('#filter-count').textContent = found.length + (found.length === 1 ? ' week' : ' weeks');
    results.innerHTML = found.map(row => '<div class="week"><span>Week ' + row.week + '</span><div><strong>' +
      row.title + '</strong><br><small>' + row.ref +
      '</small></div>' + (row.week === p.week ? link('Open pilot', '#lesson/' + key, true) : '') + '</div>').join('');
  }
  input.addEventListener('input', update);
  update();
}
function verse(key) {
  const [ref, quote] = scripture[key][editionSelect.value].memory;
  return '<div class="verse"><div class="label">Memory verse</div><blockquote lang="' +
    ({ADB:'tl', BUGNA:'ceb'}[editionSelect.value] || 'en') + '">' + escapeHTML(quote) + '</blockquote><small>' +
    ref + ' · ' + editionSelect.selectedOptions[0].textContent + '</small></div>';
}
function paragraphs(blocks) {
  return blocks.map(([heading, text]) => '<section><h3>' + heading + '</h3><p>' + text + '</p></section>').join('');
}
function lesson(key) {
  const p = pilots[key];
  const lang = {ADB:'tl', BUGNA:'ceb'}[editionSelect.value] || 'en';
  const reading = scripture[key][editionSelect.value].text.map(([ref, text]) => '<p lang="' + lang + '"><strong>' + ref +
    '</strong> ' + text.map(escapeHTML).join(' ') + '</p>').join('');
  main.innerHTML = '<section class="hero"><div class="copy"><div class="label">' + p.track + ' · Week ' + p.week +
    '</div><h1>' + p.title + '</h1><p>' + p.ref + '</p><p>' + p.aim + '</p></div>' + art(p) + '</section><div class="columns section">' +
    '<article class="stack"><details><summary>Read the Bible passage in ' + editionSelect.selectedOptions[0].textContent + '</summary>' +
    reading + '</details>' + paragraphs(p.blocks) + '</article><aside class="stack">' + verse(key) + '<div class="box stack">' +
    '<h2>Lesson activities</h2><div class="actions">' + link('Take the quiz', '#quiz/' + key, true) + link('Play the game', '#game/' + key) +
    '</div><div class="actions">' + link('Teacher guide', '#guide/' + key) + link('Slides', '#slides/' + key) +
    link('Print materials', 'print.html#' + key + '/' + editionSelect.value) + '</div></div></aside></div>';
}
function activity(key, isGame) {
  const p = pilots[key];
  if (isGame && p.sequence) {
    sequencing(key);
    return;
  }
  const items = isGame ? p.game : p.quiz;
  let current = 0;
  let checked = false;
  const title = isGame ? p.gameName : 'Lesson quiz';
  main.innerHTML = intro(title, p.title) + (isGame ? '<p>' + p.gameHelp + '</p>' : '') +
    '<div class="columns"><section class="box" id="activity"></section>' +
    (isGame && key === 'le' ? '<div class="card">' + art(p) + '</div>' : '<aside>' + link('Back to lesson', '#lesson/' + key) + '</aside>') + '</div>';
  const box = document.querySelector('#activity');

  function render(focus) {
    const item = items[current];
    checked = false;
    box.innerHTML = item ? '<div class="label">' + (current + 1) + ' of ' + items.length +
      '</div><h2 tabindex="-1" class="question">' + item[0] + '</h2><div class="choices">' +
      item[1].map((option, index) => '<button data-answer="' + index + '">' + option + '</button>').join('') +
      '</div><p class="feedback" role="status"></p><button class="primary" data-next hidden>Continue</button>' :
      '<h2 tabindex="-1">You reached the end</h2><p>Tell a partner one reason for an answer.</p><div class="actions"><button data-replay>Try again</button>' +
      link('Back to lesson', '#lesson/' + key) + '</div>';
    if (focus) box.querySelector('h2').focus();
  }
  box.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if ('next' in button.dataset) {
      current += 1;
      render(true);
    } else if ('replay' in button.dataset) {
      current = 0;
      render(true);
    } else if ('answer' in button.dataset && !checked) {
      const [, , answer, reason] = items[current];
      const correct = Number(button.dataset.answer) === answer;
      const feedback = box.querySelector('.feedback');
      feedback.textContent = (correct ? 'That fits. ' : 'Look again. ') + reason;
      feedback.classList.toggle('bad', !correct);
      if (correct) {
        checked = true;
        box.querySelectorAll('[data-answer]').forEach(option => option.setAttribute('aria-disabled', 'true'));
        box.querySelector('[data-next]').hidden = false;
      }
    }
  });
  render(false);
}
function sequencing(key) {
  const p = pilots[key];
  let next = 0;
  const order = [2,0,3,1];
  main.innerHTML = intro(p.gameName, p.gameHelp) +
    '<div class="box"><h2>Choose the next event</h2><ol id="ordered"></ol><div class="choices" id="choices"></div>' +
    '<p id="feedback" class="feedback" role="status"></p><div class="actions"><button id="replay">Start over</button>' + link('Back to lesson', '#lesson/' + key) + '</div></div>';
  const choices = main.querySelector('#choices');
  const ordered = main.querySelector('#ordered');
  const status = main.querySelector('#feedback');
  function render(focus) {
    choices.innerHTML = order.filter(index => index >= next).map(index =>
      '<button data-event="' + index + '">' + p.sequence[index][0] + '</button>').join('');
    ordered.innerHTML = p.sequence.slice(0,next).map(([text, ref]) => '<li>' + text + ' <small>' + ref + '</small></li>').join('');
    if (focus) (choices.querySelector('button') || main.querySelector('#replay')).focus();
  }
  choices.addEventListener('click', event => {
    const button = event.target.closest('[data-event]');
    if (!button) return;
    if (Number(button.dataset.event) !== next) {
      status.textContent = 'Look earlier in the passage. Start at ' + p.sequence[next][1].toLowerCase() + '.';
      return;
    }
    next += 1;
    status.textContent = next === p.sequence.length ? 'Story complete. Tell what David said about the battle.' : 'Placed in passage order.';
    render(true);
  });
  main.querySelector('#replay').addEventListener('click', () => {
    next = 0;
    status.textContent = 'Ready to play again.';
    render(true);
  });
  render(false);
}
function slideDeck(key) {
  const p = pilots[key];
  let index = 0;
  const controls = '<div class="actions deck-controls"><button data-slide="prev">Previous</button><button data-slide="next">Next</button>' +
    '<button data-slide="project">Audience view</button><button data-slide="blank">Blank screen</button>' + link('Back to lesson', '#lesson/' + key) + '</div>';
  main.innerHTML = intro('Classroom preview', p.title) + '<div id="frame"></div>' + controls + '<aside class="box section notes" id="notes"></aside>';
  let blank = false;
  const frame = main.querySelector('#frame');
  function render() {
    const [text,note] = p.slides[index];
    const [ref,quote] = scripture[key][editionSelect.value].memory;
    const content = text === 'Memory verse' ? escapeHTML(quote) : text;
    frame.innerHTML = blank ? '<section class="slide single" style="background:#080808" aria-label="Blank screen"></section>' :
      '<section class="slide' + (index ? ' single' : '') + '" aria-live="polite"><div><div class="label">' +
      (text === 'Memory verse' ? ref : p.track) + '</div><h2>' + content + '</h2></div>' + (index ? '' : art(p)) + '</section>';
    main.querySelector('#notes').innerHTML = '<h3>Teacher notes · ' + (index + 1) + ' of ' + p.slides.length + '</h3><p>' + note + '</p>';
    main.querySelector('[data-slide=prev]').disabled = index === 0;
    main.querySelector('[data-slide=next]').disabled = index === p.slides.length - 1;
    main.querySelector('[data-slide=blank]').textContent = blank ? 'Restore slide' : 'Blank screen';
  }
  main.querySelector('.deck-controls').addEventListener('click', event => {
    switch (event.target.dataset.slide) {
      case 'prev': index -= 1; break;
      case 'next': index += 1; break;
      case 'blank': blank = !blank; break;
      case 'project':
        event.target.textContent = document.body.classList.toggle('projecting') ? 'Leave audience view' : 'Audience view';
        break;
    }
    render();
  });
  render();
}
function offline() {
  main.innerHTML = intro('Offline curriculum packs', 'Choose a track and Scripture edition to preview an optional classroom download.') +
    '<div class="box stack"><label>Age group <select id="pack">' + keys.map(key => '<option value="' + key + '">' + pilots[key].track +
    '</option>').join('') + '</select></label><p class="status" id="pack-status" role="status"></p><button id="simulate">Preview download</button></div>';
  const status = main.querySelector('#pack-status');
  const pack = main.querySelector('#pack');
  function preview() {
    status.textContent = pilots[pack.value].track + ' · ' + editionSelect.selectedOptions[0].textContent +
      ' · 52 weeks · Design estimate up to 12 MiB';
  }
  pack.addEventListener('change', preview);
  main.querySelector('#simulate').addEventListener('click', () => {
    status.textContent = 'Download preview only. The three review lessons already open from this local folder.';
  });
  preview();
}
function route(focus = true) {
  document.body.classList.remove('projecting');
  const [view, requested] = location.hash.slice(1).split('/');
  if (view === 'main-content') {
    main.focus();
    return;
  }
  const key = Object.hasOwn(pilots,requested) ? requested : 'le';
  activeView = view || 'home';
  main.dataset.route = activeView + '/' + key;
  const current = {lesson:'curriculum', quiz:'curriculum', game:'games', guide:'teachers', slides:'teachers'}[activeView] || activeView;
  document.querySelectorAll('nav a').forEach(a => {
    if (a.hash.split('/')[0] === '#' + current) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  switch (activeView) {
    case 'tracks': main.innerHTML = intro('Choose an age group') + pilotCards('Browse curriculum','curriculum'); break;
    case 'curriculum': browse(key); break;
    case 'lesson': lesson(key); break;
    case 'quiz': activity(key,false); break;
    case 'game': activity(key,true); break;
    case 'games': main.innerHTML = intro('Games and quizzes') + pilotCards('Play the game','game') + '<div class="actions section">' + keys.map(key => link(pilots[key].track + ' quiz','#quiz/' + key)).join('') + '</div>'; break;
    case 'print': main.innerHTML = intro('Printable materials','Printable activity pages, workbooks, cards and take-home sheets.') + '<div class="actions">' + keys.map(key => link(pilots[key].track, 'print.html#' + key + '/' + editionSelect.value)).join('') + link('All print masters', 'print.html#all/' + editionSelect.value) + '</div>'; break;
    case 'teachers': main.innerHTML = intro('Teacher resources') + pilotCards('Open teacher guide','guide'); break;
    case 'guide': {
      const p = pilots[key];
      main.innerHTML = intro('Teacher guide', p.title + ' · ' + p.time) + '<div class="columns"><div class="box"><p><strong>Objective:</strong> ' +
        p.aim + '</p>' + paragraphs(p.guide) + '</div><aside class="stack">' + verse(key) + '<div class="actions">' +
        link('Classroom slides','#slides/' + key,true) + link('Back to lesson','#lesson/' + key) + '</div></aside></div>';
      break;
    }
    case 'slides': slideDeck(key); break;
    case 'offline': offline(); break;
    default: home();
  }
  if (focus) main.focus({preventScroll:true});
  window.scrollTo(0,0);
}
for (const [id,theme] of Object.entries(themes)) themeSelect.add(new Option(theme.name,id));
function applyTheme() {
  const theme = themes[themeSelect.value];
  document.documentElement.style.colorScheme = theme.scheme;
  for (const [tag,value] of Object.entries(theme)) {
    if (tag !== 'name' && tag !== 'scheme') document.documentElement.style.setProperty('--'+tag,value);
  }
}
themeSelect.addEventListener('change',applyTheme);
editionSelect.addEventListener('change',() => route(false));
window.addEventListener('hashchange',() => route());
applyTheme();
route(false);
