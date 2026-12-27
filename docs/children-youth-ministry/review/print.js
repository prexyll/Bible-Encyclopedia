const main = document.querySelector('main');
const set = document.querySelector('#set');
const edition = document.querySelector('#edition');
const ink = document.querySelector('#ink');
const [requested, language] = location.hash.slice(1).split('/');
if ([...set.options].some(option => option.value === requested)) set.value = requested;
if ([...edition.options].some(option => option.value === language)) edition.value = language;

function verse(key) {
  const [ref,quote] = scripture[key][edition.value].memory;
  return '<blockquote>' + quote + '</blockquote><p class="verse">' + ref + ' · ' +
    edition.selectedOptions[0].textContent + '</p>';
}
function img(p, css = 'cover') {
  return '<img class="' + css + '" src="art/' + p.art + '.webp" alt="' + p.alt + '">';
}
function sheet(label,title,content) {
  return '<article class="sheet"><p class="tag">' + label + '</p><h2>' + title + '</h2>' + content + '</article>';
}
function line(count) {
  return '<div class="lines"></div>'.repeat(count);
}
function student(key) {
  const p = pilots[key];
  if (key === 'le') return sheet('Little Explorers · Coloring and take-home',p.title,
    '<p>Color the hare, river and birds. Point to two things God made.</p><img class="lineart" src="art/coloring.webp" alt="A hare and two birds beside a river">' +
    '<p>Draw something you saw outside. With a grown-up, thank God for it.</p><div class="draw"></div>' + verse(key));
  if (key === 'ba') return sheet('Bible Adventurers · Activity worksheet and puzzle',p.title,
    img(p) + '<p>Read 1 Samuel 17:37, 40, 47 and 50. Draw a line from each clue to its verse.</p>' +
    '<div class="grid"><div><p>A. David comes in the LORD’s name and tells whose battle it is.</p><p>B. David recalls God’s earlier help.</p><p>C. David goes to the brook.</p></div><div><p>Verse 40</p><p>Verse 47</p><p>Verse 37</p></div></div>' +
    '<h3>Find TRUST, LORD, BROOK and DAVID</h3><pre class="puzzle">T R U S T Q\nA X M R H V\nL O R D L M\nA Y A F R U\nB R O O K M\nN D A V I D</pre>' +
    '<p>Write a wise action you could take when someone pressures you to lie.</p>' + line(2));
  return sheet('Rooted in Truth · Study workbook',p.title,
    img(p) + '<p>Read 1 John 5:9–13. In verse 11, what does God give? Where is it found?</p>' + line(2) +
    '<p>Read John 10:27–30. Write one thing Jesus gives and one thing He promises.</p>' + line(2) +
    '<p>Sam trusts Christ but feels unsettled after a hard week. Write a two-sentence response which includes a verse and explains why you chose it.</p>' +
    line(3) + '<p>Optional take-home: read the memory verse again tomorrow. Keep this page private if you prefer.</p>');
}
function quiz(key) {
  const p = pilots[key];
  return sheet(p.track + ' · Student quiz',p.title,
    '<p>Circle one answer, point to it, or tell the teacher. Then name one detail from the passage.</p>' +
    p.quiz.map(([q, choices], i) => '<h3>' + (i + 1) + '. ' + q + '</h3><ul>' + choices.map(c => '<li>◯ ' + c + '</li>').join('') + '</ul>').join('') +
    '<p>One detail from the passage</p>' + line(2));
}
function teacher(key){
  const p = pilots[key];
  return sheet(p.track + ' · Teacher guide',p.title,
    '<p><strong>Read:</strong> ' + p.ref + '</p><p><strong>Objective:</strong> ' + p.aim + '</p><p><strong>Time:</strong> ' + p.time + '</p>' +
    p.guide.map(([title,text]) => '<h3>' + title + '</h3><p>' + text + '</p>').join('') + verse(key));
}
function tract(key) {
  const p = pilots[key];
  const words = {
    le: ['God made us and loves us.', 'We have done wrong. The Bible calls that sin. Jesus died for our sins and rose again. You can trust Jesus to save you. Ask a trusted grown-up to read about Jesus with you.', 'Genesis 1:1 · Romans 3:23 · 1 Corinthians 15:3–4'],
    ba: ['What is the Gospel?', 'We all have sinned. Jesus Christ died for our sins, was buried and rose again on the third day. God gives salvation by grace through faith in Jesus Christ. Talk with a trusted Bible teacher about what it means to believe on Him.', 'Romans 3:23 · 1 Corinthians 15:1–4 · Ephesians 2:8–10'],
    rt: ['What can I trust?', 'Our sin makes us guilty before God. Christ died for our sins and rose bodily. Turn to Christ and rely on Him to save you. Salvation is God’s gift received by faith. Read John’s testimony about the life in God’s Son and consider discussing it with a trusted Bible teacher.', 'Romans 3:23 · 1 Corinthians 15:1–4 · Ephesians 2:8–10 · 1 John 5:11–13']
  };
  const [title,body,refs] = words[key];
  return sheet(p.track + ' · Take-home Gospel handout',title,
    '<div class="grid">' + [1,2,3,4].map(() => '<section class="card">' + img(p, 'spot') + '<h3>' + title + '</h3><p>' + body + '</p><small>' + refs + '</small></section>').join('') + '</div>');
}
function cards() {
  const titles = ['Creation memory card','David character card','David story card','Assurance memory card'];
  const pics = [pilots.le,pilots.ba,pilots.ba,pilots.rt];
  const backs = [verse('le'), '<p>David was a shepherd. See 1 Samuel 17:34–37. What did David say God had done for him?</p>',
    '<p>David went to the brook. Find the detail about the stones in 1 Samuel 17:40. What happened next?</p>' + verse('ba'),verse('rt')];
  function side(positions, isBack) {
    return '<div class="grid cards">' + positions.map(i => '<section class="card"><h3>' + titles[i] + '</h3>' +
      (isBack ? backs[i] : img(pics[i],'spot') + '<p>' + pics[i].title + '</p>') + '</section>').join('') + '</div>';
  }
  return sheet('Duplex cards · sheet 1','Illustrated fronts',side([0,1,2,3],false)) +
    sheet('Duplex cards · sheet 2','Mirrored backs',side([1,0,3,2],true));
}
function storyCards() {
  return sheet('Bible Adventurers · Cut-apart story cards','Tell David’s story in order',
    '<p>Cut along the lines, mix the cards and put them in the order of 1 Samuel 17:32–50. The pictures show setting or pose details to help you remember.</p><div class="grid cards">' +
    [2,0,3,1].map((i,position) => {
      const p = pilots.ba;
      const image = position % 2 === 0
        ? '<img src="art/poses.webp" alt="David in three poses">'
        : img(p,'spot');
      return '<section class="card">' + image + '<h3>' + p.sequence[i][0] + '</h3></section>';
    }).join('') + '</div>');
}
function keys() {
  return sheet('Teacher copy · keep separate','Quiz and puzzle answer sheet',
    Object.keys(pilots).map(key => {
      const p = pilots[key];
      return '<h3>' + p.title + '</h3><ol>' + p.quiz.map(([,choices,answer,reason]) => '<li><strong>' + choices[answer] +
        '.</strong> ' + reason + '</li>').join('') + '</ol>';
    }).join('') + '<h3>David activity</h3><p>A → 47, B → 37, C → 40. Word search: TRUST in row 1, LORD in row 3, BROOK in row 5, DAVID in row 6, all left to right.</p><p>Story card order: remembers the LORD’s help (37), goes to the brook (40), speaks about the battle (47), prevails (50).</p>');
}
function booklet() {
  const p = pilots.le;
  return '<article class="sheet booklet"><section class="panel"><p class="tag">Page 4 · Back</p><h2>Thank God</h2><p>Find something outside that God made. Tell a grown-up about it, and thank God together.</p>' + verse('le') +
    '</section><section class="panel"><p class="tag">Page 1 · Cover</p><h2>God Made Everything</h2>' + img(p) + '<p>Genesis 1</p></section></article>' +
    '<article class="sheet booklet"><section class="panel"><p class="tag">Page 2</p><h2>God made the world</h2><p>Look at the river, the plants and the sky. Genesis tells us that God made the heaven and the earth.</p><p>What can you point to in the picture?</p></section>' +
    '<section class="panel"><p class="tag">Page 3</p><h2>God made living things</h2><p>Find the hare and the birds. God made living creatures. God made people too. Genesis 1:31 says God saw that all He made was very good.</p></section></article>';
}
function render() {
  const key = set.value;
  document.body.dataset.ink = ink.value;
  const builds = ['le','ba','rt'];
  if (key === 'booklet') {
    main.innerHTML = '<p class="no-print">The panels are in outside/inside order. Print duplex on A4 landscape using short-edge flip, then fold once in the center.</p>' + booklet();
  } else if (key === 'cards') {
    main.innerHTML = cards();
  } else if (key === 'key') {
    main.innerHTML = keys();
  } else {
    const selected = builds.includes(key) ? [key] : builds;
    main.innerHTML = selected.map(id => student(id) + quiz(id) + teacher(id) + tract(id) +
      (id === 'ba' ? storyCards() : '')).join('') + (key === 'all' ? keys() + cards() : '');
  }
}
[set,edition,ink].forEach(control => control.addEventListener('change',render));
document.querySelector('#print').addEventListener('click',() => window.print());
render();
