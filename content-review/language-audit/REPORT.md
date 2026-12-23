# Language switching audit (EN / TL / CEB)

Date: 2026-12-23. Baseline: `main` at `007e141` (v200). Branch: `claude/fot-language-audit`.
This is an audit only. No application code, lesson data or SQLite master was changed.

## Short answer

**Lesson explanations stay in English because no Tagalog or Cebuano explanations exist.** They are not
failing to load. They were never written or stored.

What the EN / TL / CEB buttons do today:

1. Change the Bible edition on many pages, but not all.
2. Change Bible book names.
3. Change a small set of menu words (34 entries) and the teaching toolbar.
4. Change some titles: 50 prophecy titles (TL and CEB), and timeline, map and history titles (CEB only).

There are also real bugs that keep KJV on the screen, or keep the old edition, after TL or CEB is
chosen. These can be fixed without any translation (section 4).

## How this was checked

- Read the project instructions, the language code, the data files and the schema of the newest SQLite
  master backup (`v28-beings-2026-12-23.sqlite`, opened read-only or as a copy).
- Opened `index.html` through `file://` in headless Chrome or Edge. Loaded **866 pages in all three
  languages** and compared their text with the English page. No script errors.
- Clicked through the Bible reader, verse panel, Teaching Mode, Present Lesson, Presentation Control
  Center and search.
- Ran the existing tests: **205 passed, 0 failed**. First page: **319 KB of 340 KB**.

**Not checked:** phone layouts, hosted offline mode (service worker), the browser's "Translate page"
command, the projector window, a private imported Cebuano hymnal, and the *quality* of the existing
Tagalog and Cebuano wording.

## 1. Current language architecture

| Piece | Where | What it does |
|---|---|---|
| Current language | `js/core.js` `LANG` | Saved in `localStorage` `be-lang`. First visit follows the browser language. |
| Language to edition | `js/core.js` `LANG_ED` | `en` KJV, `tl` Ang Dating Biblia, `ceb` Bugna. |
| Menu words | `js/core.js` `UI` | 34 entries per language. |
| Cebuano titles | `js/ceb.js` | 367 English to Cebuano lines. No Tagalog equivalent. On the first page. |
| Prophecy titles | `db/prophecies.txt` | `en`, `tl`, `ceb` for all 50. |
| Map event titles | `data/places.js`, `map-study.js`, `map-wild.js` | Extra Cebuano field `c`. |
| Teaching toolbar | `js/teaching.js` | Own lists for the three languages. |
| Switching | `js/main.js` | A button saves the language, redraws the menu and redraws the page. |
| Verses | `data-verse` blocks | Use the current edition, unless the page fixes one (`data-ed`). |
| Presentation Control Center | `js/fot-translate.js` | Stored words first, then the operator's typed translation, then the browser's own on-device translator if it has one. |

The app does **not** depend on browser translation for its pages. Only the Control Center can use the
browser's translator. Menu language stays the same when you move between pages and after a reload.

The three Bible editions are complete: 31,102 verses each, no empty verses. `PLAN.md` records them as
public domain. The master still marks their rights as "not reverified".

## 2. What is translated now

"Text that changes" is the share of page text that differs from English. It includes book names and
menu words, so a small figure does **not** mean that any explanation is translated.

| Area | Count in app | Titles | Explanations | Verses follow TL/CEB? | Text that changes TL / CEB |
|---|---|---|---|---|---|
| Bible lessons | 129 | English | English | Yes | 6% / 7% |
| Theology | 285 | English | English | Yes | 0% / 0% |
| Comparative Religion | 14 | English | English | **No, always KJV** | 0% / 0% |
| Bible Study Notes | **232** (the request said 70) | English | English | **No, always KJV** | 20% / 20% |
| Gospel Sharing (with Five Things) | 7 roads + 2 studies | English | English | **No, always KJV** | 0% / 0% |
| Prophecy | 50 | TL, CEB | English | No verses on the page; verse panel follows | 23% / 23% |
| Daniel 9 study | 1 | English | English | **No, always KJV** | |
| Church, Missionary, Philippine, Bible, BC/AD history | about 70 pages | English | English | **No, always KJV** | 0% / 0% |
| History stories | 15 | CEB only | English | None on the page | 2% / 26% |
| Terms, Strong's, Webster | | English | English | Terms follow; Strong's has its own edition buttons | |
| Calendar lessons and reading plan | 19 lessons | English | English | **No, always KJV** | under 1% |
| Bible survey | 66 books | CEB labels | English | No verses on the page | |
| Timeline, maps | | Mostly CEB; TL menu words only | English | Panel follows | 7% / 30% |
| Bible drawings | 78 | English | English | | |
| Hymnal | | Original | Never translated (correct) | | |

## 3. What is missing

Stored translations exist for **none** of the explanations.

English words on the pages that were loaded (repeated sentences counted once):

| Area | About this many words |
|---|---|
| Theology | 102,000 |
| Bible lessons | 29,000 |
| Comparative Religion | 23,000 |
| Church and Bible history | 18,000 |
| Bible Study Notes | 14,000 |
| Prophecy | 7,500 |
| Calendar | 2,000 |
| Gospel Sharing | 1,000 |
| Other pages | 30,000 |
| **All pages loaded, counted once** | **about 211,000** |

This is a low figure. It leaves out most of the 66-book survey, timeline and map pop-ups, and the full
dictionaries.

Missing interface labels include: Present Lesson, Practical application, Definition, Main Scripture,
Main passage, Related passages, Back to ..., Previous, Next, the theology level names, More page text,
Hymnal, Presentation, search section headings and most error messages.

A notice that says "explanations are still in English" appears on only some pages (terms, stories,
prophecy, survey, notes and a few others). It is missing on lessons, theology, comparative studies,
Gospel Sharing, history and calendar pages.

## 4. Bugs (fixable without translation)

| # | Problem | Where | Seen |
|---|---|---|---|
| B1 | After you tap KJV, Tagalog or Cebuano inside the Bible reader, the top buttons **stop changing the reader**. Changing language in Teaching Mode on a Bible page does the same. | `js/bible.js` (`be-ed`), `js/teaching.js` about line 240 | Yes: CEB selected, Tagalog verses |
| B2 | Many pages force KJV, so TL and CEB readers get English verses. | `js/study.js` 86, 93, 105, 118; `bible-notes.js` 85; `comparative-studies.js` 57; `church-history.js` 50; `bc-ad-lessons.js` 12; `bible-history-lessons.js` 19; `calendar-lessons.js` 15; `reading-calendar-view.js` 75 | Yes |
| B3 | Study Notes say "the verses are in Tagalog" (or Cebuano) while showing KJV. | `bible-notes.js` with `langNote()` | Yes |
| B4 | Present Lesson starts in KJV whatever the language. It shows a Cebuano book name over English text: "II Kang Timoteo 3:16-17 · KJV". | `js/presentation.js` line 70 | Yes |
| B5 | The Control Center keeps its own content language after the top buttons change. This may be intended. | `js/fot-control-center.js` line 83 | Yes |
| B6 | No "still in English" notice on most lesson pages. | section 3 | Yes |
| B7 | With TL or CEB, the page tells the browser that English text is Tagalog or Cebuano. Screen readers and browser translation can then behave wrongly. | `js/main.js` line 102 | Code |
| B8 | Verses on normal pages are not marked "do not translate". The browser's "Translate page" could rewrite Scripture. Presentation and Control Center already protect it. | `js/core.js` `verseHtml`, `js/bible.js` | Code |

Two places use KJV on purpose and should probably stay: **Two lines of Bible text** (it is about KJV
wording) and possibly the testimony about the KJV on the About page.

![Tagalog verses while CEB is selected](bible-reader-ceb-button-tagalog-verses.png)
![Study note: notice says Tagalog, verses are KJV](study-note-tl.png)
![Present Lesson with CEB selected](presentation-ceb.png)
![Theology in Tagalog: verses change, explanation does not](theology-tl.png)

## Search

- The **Bible part** searches the selected edition. Tagalog and Cebuano words work (biyaya 209 verses,
  kaligtasan 99, kaluwasan 180). If nothing matches, it searches KJV and says so.
- Words follow each edition: Bugna says *gracia*, so *grasya* finds nothing.
- Lessons, theology, comparative studies, terms, history and Strong's search **English only**. A
  Tagalog word such as *biyaya* finds verses but no lessons.
- The filter boxes on the lesson, theology, comparative and notes lists are English only.
- **Smart Bible Search** (Control Center) already searches all three editions. Keep it as it is.
- When translations exist, search both the translated text and the English text, and label an English
  result as English.

## 5. SQLite and data export

- The master has a language only for Bible editions and hymns. **No lesson content has a language
  field.**
- Translations can be added **without touching the English rows**, in one new table:

```
content_translation(
  content_type, record_id, field_path, language,   -- primary key
  text,
  source_sha256,     -- hash of the English it was made from
  status,            -- draft | reviewed | approved
  translator, reviewer, doctrine_approved_on)
```

- Many lessons store their points by position. `field_path` (for example `points[2].text`) plus the
  English hash marks a translation as out of date when the English changes.
- Export only `approved` rows, as one script per language and area: `data/i18n/tl/theology-05.js`.
- The exporter and validators accept only a known list of files. The new files must be added there.
- **Fix first:** a test export of the newest backup matches v200 in meaning except
  **`data/timeline.js`**. The v197 change is in `main` but not in that master. Bring the master level
  before any migration, or an export would undo it.

## 6. Recommended translation workflow

1. Export the English text with its ID and hash from SQLite to spreadsheets, one per area.
2. Agree a word list first for each language (grace, justification, rapture, church and so on), using
   the words of Ang Dating Biblia and Bugna.
3. A person who speaks the language translates. A machine draft is acceptable only as a marked draft.
4. A second speaker reviews. The owner approves the doctrine.
5. Import into SQLite. A check rejects changed verse references, numbers, Strong's numbers or unknown
   record IDs.
6. Export and test. Show English with a clear "not yet translated" label where nothing is approved.

Rules:

- Never translate Scripture. Where a sentence quotes the Bible, use the ADB or Bugna wording of that
  verse. A verse quoted inside a paragraph needs a person to check it.
- Notes such as "translated *doctrine*" describe the KJV word. They need rewording, not plain
  translation.
- Never translate hymn lyrics, source titles, author names or quotations from historical documents.

**One technical requirement:** automatic verse links do not work for most Tagalog and Cebuano book
names. In a test, "Romans 4:3" and "Juan 3:16" became links. "Mga Romano 4:3", "Mga Awit 12:6",
"Mga Gawa 17:11", "II Kang Timoteo 2:15" and "Apocalipsis 1:1" did not. `linkify()` in `js/core.js`
must understand the edition book names before translated text ships, or links will be lost.

Rough effort: 211,000 words in two languages is about 420,000 words. At an assumed 2,000 words per
translator per day, that is about 200 translator-days, before review. Titles and labels alone are a
small first step (roughly 1,000 short strings).

## 7. Performance impact

- Do not put translations on the first page. It has 21 KB of room left.
- Load by language and area only when a page needs it, with script tags, so `file://` still works.
  English users download nothing extra.
- Estimate, assuming translations run about 20% longer than English: about 2.4 MB per language
  (about 0.7 MB compressed). Theology is the largest part, so split it by its 16 categories.
  For comparison, one Bible edition is about 5 MB.
- `js/ceb.js` (8.5 KB compressed) is on the first page for everyone. Loading it only for CEB would free
  room for more labels.
- `sw.js` saves every listed data file at install. Translation files should be saved when the language
  is first chosen instead. The trade-off: hosted offline use then covers only languages already used.
- No translation library or online service is needed.

## 8. Risks of machine translation

- Doctrine can change: a lost "not", or "justification", "salvation" and "sanctification" mixed up,
  could teach the opposite.
- Cebuano and Tagalog machine output is less reliable than major-language output.
- It may paraphrase quoted Scripture, which the project forbids.
- Book and person names may not match ADB or Bugna spelling, and verse links may break.
- **Today:** the Control Center can send a machine translation to the projector. It is labelled
  "Machine translation: read it before Go Live", but Go Live is not blocked. It is then remembered on
  that computer. Consider requiring the operator to accept it first.

## 9. Suggested phases

| Phase | Work | Translation needed |
|---|---|---|
| 0 | Bring the SQLite master level with v200. Re-check edition rights. | No |
| 1 | Fix B1 to B8. Show an "English only" notice. | No |
| 2 | Translate menu words and titles. Move language files off the first page. | Small |
| 3 | Build the table, export, loader, fallback label, verse links and two-language search. | No |
| 4 | Pilot: Gospel Sharing in both languages (about 1,000 words each). Owner tests. | Small |
| 5 | Bible lessons, then study notes. | Large |
| 6 | Theology, one category at a time. | Very large |
| 7 | Comparative, history, prophecy, calendar, survey, maps, drawings. | Large |

## 10. Tests required before release

1. Pressing each button changes the verses on every route, including the Bible reader after an edition
   was chosen there.
2. TL and CEB pages contain no KJV block, except the listed deliberate places.
3. Verse text on screen equals the stored edition text, character for character.
4. English SQLite rows and English exports are byte-for-byte unchanged by translation work.
5. Only approved translations are exported; a changed English source is flagged.
6. References in a translated field match the English ones, and every one becomes a working link.
7. Missing translation shows English with a label, never a blank.
8. Language stays through navigation, Back, reload, Teaching Mode and Present Lesson.
9. Hymn words are identical in all three languages; private Cebuano import is unchanged.
10. Search finds results in each language and keeps Smart Bible Search behaviour.
11. All pages open through `file://`; an English session loads no translation file.
12. First page stays at or under 340 KB; hosted offline works after choosing a language.
13. Phone portrait, phone landscape and computer layouts (Tagalog and Cebuano words are longer).
14. All existing tests pass.

## Questions for the owner

1. Should TL and CEB show ADB and Bugna on the pages that now force KJV, including Comparative
   Religion? Recommended: yes, except the deliberate KJV places.
2. Should pressing EN / TL / CEB also reset the Bible reader's edition? Recommended: yes. The reader
   buttons can still change it until the next press.
3. Who will translate and who will review each language?
4. Should the Control Center block Go Live until a machine translation is accepted?
