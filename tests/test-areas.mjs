// Which tests belong to which part of the app. Used by tests/run.mjs, and checked by tests/run.test.mjs.
// When you add a browser test, list it in an area here. When in doubt, a change runs everything.

// Speed measurements: never run beside another test, or their timings mean nothing.
export const SPEED = ['performance', 'teaching-performance'];
// Run one at a time: the speed measurements, and the update tests, which are so long that running beside others took
// them past the runner's time limit (Windows, 2026-12-27), and timeline-books, because under a heavy load Chromium
// itself can stop drawing a page: it waits for ever to finish a new picture of the Timeline (docs/v263/README.md).
// admin-clipboard uses the one clipboard of the computer, and its windows must stay in front.
export const ALONE = [...SPEED, 'update-browser', 'update-history-browser', 'timeline-books-browser', 'admin-clipboard-browser'];

// A change here can affect any page, so it runs the Full Regression.
export const EVERYTHING = [
  /^index\.html$/, /^sw\.js$/, /^js\/(core|main|themes|offline)\.js$/, /^css\/(app|themes|offline|fonts)\.css$/, /^css\/fonts\/(?!print-)/,
  /^data\/books\.js$/, /^tests\/(browser-support|cdp-support|error-guard|capture-on-failure)\.mjs$/, /^tests\/(run|test-areas)\.mjs$/,
];

export const AREAS = {
  home: {
    about: 'Front page',
    files: [/^js\/home\.js$/],
    tests: ['home-browser', 'first-use-browser', 'startup-browser', 'offline-browser'],
  },
  navigation: {
    about: 'The six menus and the header',
    files: [/^js\/menus\.js$/, /^css\/menus\.css$/],
    tests: ['navigation-browser', 'back-state-browser', 'menu-layout-browser', 'home-browser', 'fot-control-editor-browser', 'public-release-browser'],
  },
  admin: {
    about: 'Administrator panel: lesson editor, hymnal, activations and publishing',
    files: [/^admin\//, /^tools\/fot_(admin|lesson_editor|lessons_v60)/, /^tests\/admin[-_]/],
    tests: ['admin-lessons-browser', 'admin-kinds-browser', 'admin-hymnal-browser', 'admin-clipboard-browser', 'admin-security-browser'],
  },
  security: {
    about: 'Hostile words in every text box, file and saved setting; the Content Security Policy',
    files: [/^js\/(?:fot-(?:office|media|show|service-schedule|slides|live|hymn-(?:editor|sheet)|my-songs)|core)\.js/, /^(?:index|fot-live)\.html/, /^tests\/security/],
    tests: ['security-browser', 'admin-security-browser'],
  },
  children: {
    about: 'Children and Youth Ministry',
    files: [/^ministry\//, /^content-review\/children-youth\//, /^tools\/(fot_children|fot_art|public_release)/],
    tests: ['children-browser', 'children-more-browser', 'children-games-browser', 'children-slides-browser', 'children-pack-browser', 'ministry-pictures-browser', 'ministry-slides-browser', 'ministry-print-browser', 'ministry-print-lessons-browser', 'ministry-lesson-sheets-browser', 'ministry-guide-browser', 'ministry-design-browser', 'ministry-games-browser', 'ministry-content-browser', 'ministry-leave-browser', 'public-release-browser', 'menu-layout-browser', 'static-art-browser', 'art-batch02-browser'],
  },
  print: {
    about: 'Print Studio and Gospel tracts',
    files: [/^js\/print-/, /^css\/print-studio\.css$/, /^css\/fonts\/print-/, /^data\/print-(tracts|sets)\.js$/, /^content-review\/(gospel-tracts|print-sets)\//, /^tools\/fot_print/],
    tests: ['print-studio-browser', 'print-sections-browser', 'startup-browser', 'offline-browser'],
  },
  hymnal: {
    about: 'Hymnal',
    files: [/^js\/fot-(hymn|hymnal|private-hymn|activation|my-songs)/, /^css\/fot-hymnal\.css$/, /^data\/fot-(english-hymns|cebuano-locked)\.js$/, /^admin\/hymnal-keys\.js$/],
    tests: ['admin-clipboard-browser', 'fot-my-songs-browser', 'fot-hymnal-browser', 'fot-hymnal-hosted-browser', 'fot-hymn-sheet-browser', 'fot-hymn-verify-browser', 'fot-session-import-browser',
      'fot-control-editor-browser', 'fot-presentation-browser'],
  },
  presentation: {
    about: 'Presentation and projector',
    files: [/^fot-live\.html$/, /^(js|css)\/phone-show\./, /^js\/fot-(control-center|content|show|slides|media|office|translate|library|service-schedule|bible-search)/,
      /^js\/presentation\.js$/, /^css\/(fot-control|fot-stage|presentation)\.css$/, /^data\/(teaching-library|related-studies)\.js$/],
    tests: ['phone-show-browser', 'fot-control-editor-browser', 'fot-control-live-browser', 'fot-display-verify-browser', 'fot-library-browser', 'fot-presentation-browser',
      'fot-session-import-browser', 'presentation-browser', 'projector-text-browser', 'related-study-browser'],
  },
  timeline: {
    about: 'Timeline and prophecy charts',
    files: [/^js\/(timeline|timeline-people|timeline-books|timeline-words\.(tl|ceb)|lines|prophecy|scenes|stories|art|dispensations|biblestory|trail)\.js$/, /^data\/(timeline|timeline-(people|books)(\.(tl|ceb))?|history)\.js$/, /^tests\/chart-v259\//, /^db\/(history\.csv|prophecies\.txt)$/, /^tests\/timeline-end-support\.mjs$/],
    tests: ['browser', 'mobile-compat', 'prophecy-lines-browser', 'teaching-browser', 'timeline-end-wide-browser', 'timeline-end-narrow-browser',
      'timeline-end-taps-browser', 'timeline-end-walk-browser', 'timeline-leave-browser', 'timeline-people-browser', 'timeline-books-browser', 'timeline-usability-browser', 'timeline-v259-browser', 'translations-browser', 'chronology-browser', 'first-use-browser', 'loading-browser', 'language-browser', 'performance'],
  },
  bible: {
    about: 'Bible reading, links and dictionary',
    files: [/^js\/(bible|bible-notes|words|word-verses|ceb)\.js$/, /^css\/(links-map|word-verses)\.css$/, /^data\/(bible|plus|strongs|tsk|webster)\//,
      /^data\/(strongs|xrefs|passage-notes|terms)\.js$/],
    tests: ['reading-browser', 'bible-first-browser', 'strongs-verses-browser', 'dictionary-browser', 'connection-map-browser', 'bible-notes-browser', 'pdf-note-browser', 'search-leave-browser', 'search-results-browser', 'reader-leave-browser', 'mobile-compat'],
  },
  lessons: {
    about: 'Lessons, theology, history and survey',
    files: [/^js\/(study|lesson-view|lesson-figures|curriculum|discipleship|theology|topic-lessons|comparative-studies|survey|church-history|bible-history-lessons|encyclopedia|jesus-lessons|visuals|visual-art)\.js$/,
      /^css\/jesus\.css$/, /^data\/(lessons|curriculum-lessons|discipleship|theology|topic-lessons|topic-lessons\.(tl|ceb)|comparative-studies|historical-studies|survey|church-history|bible-history-lessons|jesus-lessons|visuals|places|encyclopedia-[a-z]+|fot-daniel-lesson|fot-gospel-[a-z-]+)\.js$/,
      /^db\/lessons\.txt$/],
    tests: ['lesson-renderer-browser', 'three-requirements-browser', 'drawings-browser', 'baptism-browser', 'prayer-lesson-browser', 'translations-browser', 'comparative-browser', 'jesus-lessons-browser',
      'jesus-menu-browser', 'related-study-browser', 'history-browser', 'survey-writer-browser', 'pdf-note-browser', 'presentation-browser',
      'language-switch-browser', 'parallel-events-browser', 'fot-library-browser'],
  },
  map: {
    about: 'Gospel chronology and Bible maps',
    files: [/^js\/(gospel-harmony|map|atlas|tribes|tribulation)\.js$/, /^data\/(tribes|tribulation)\.js$/, /^css\/gospel-harmony\.css$/, /^data\/(gospel-chronology|gospel-harmony|atlas|atlas-hills|atlas-holy|map-study|map-wild)\.js$/],
    tests: ['gospel-chronology-browser', 'jesus-lessons-browser', 'jesus-menu-browser', 'parallel-events-browser', 'tribes-map-browser', 'tribulation-chart-browser', 'prophecy-lit-browser'],
  },
  calendar: {
    about: 'Calendar and reading plan',
    files: [/^js\/(calendar|calendar-tools|calendar-lessons|reading-calendar|reading-calendar-view|reading-progress|reading-schedule|bc-ad-lessons)\.js$/, /^css\/reading-calendar\.css$/,
      /^data\/(calendar-lessons|bc-ad-lessons|reading-plan)\.js$/],
    tests: ['calendar-tools-browser', 'reading-calendar-browser', 'reading-progress-browser'],
  },
  testing: {
    about: 'The test system itself',
    files: [],
    tests: ['error-guard-browser'],
  },
  updates: {
    about: 'Automatic updates and offline use',
    // js/offline.js, js/main.js and sw.js run everything (see above); this names the update tests for "targeted updates".
    files: [/^tools\/build-offline\.mjs$/],
    tests: ['offline-browser', 'update-browser'],
  },
  history: {
    about: 'Updates from older releases (also part of Full Regression)',
    files: [],
    tests: ['update-history-browser'],
  },
  teaching: {
    about: 'Teaching Mode',
    files: [/^js\/teaching/, /^css\/teaching\.css$/],
    tests: ['teaching-browser', 'mobile-compat', 'teaching-performance'],
  },
};

// Changed files that no browser test needs: the unit and database tests still run.
export const NO_BROWSER = [/\.md$/, /^offline-manifest\.json$/, /^tools\//, /^content-review\//, /^tests\/.*\.(test\.mjs|py|json)$/, /^tests\/approved-/,
  /^tests\/.*-(lowend|stress)\.mjs$/, /^tests\/slow-network-support\.mjs$/, /^\.gitignore$/, /^\.nojekyll$/, /^\.github\//];
