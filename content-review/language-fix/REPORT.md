# Bible language fixes (v203, review branch)

Branch `claude/fot-language-fix`. Not merged and not deployed.

## What works now

| Your item | Result |
|---|---|
| 1. EN / TL / CEB | Pressing a language shows KJV, Ang Dating Biblia or Bugna on every page with passages. Pressing it also ends any earlier choice made in the reader, Presentation or Control Center. |
| 2. Affected pages | Reader, Comparative Religion, Study Notes, Gospel Sharing, history, calendar, lessons, theology, Teaching and Presentation follow the language. |
| 2. Your own choice | A different Bible can still be chosen. The reader, Presentation and Control Center say so and have a button to go back. |
| 3. Labels | A heading says "KJV" only when King James text is under it. Your testimony stays KJV and each passage in TL or CEB says "King James (English)". |
| 4. Browser translation | Bible text and references are marked so the browser's translator leaves them alone. |
| 5. Special pages | Two Lines, the testimony words, hymns, lesson explanations and KJV data are unchanged. |
| 6. Translated links | "Mga Romano 4:3", "Mga Awit 12:6", "II Kang Timoteo 2:15", "Mga Taga-Roma 5:1" and similar now work. English links are unchanged. |
| 7. Database | All saved masters were checked. A new master v29 was saved beside them with the missing v197 timeline change. No earlier master was changed. |
| Added | The color theme menu was cut off on the left on phones 360 pixels wide and narrower. It is now centered. |

## Choices to check

- **Strong's word pages** now start in Tagalog or Cebuano when that language is chosen. Those Bibles have no
  Strong's numbers, so no word is marked until you press KJV+.
- **Two Lines** was left unchanged, so in TL and CEB its references have Tagalog or Cebuano book names above
  King James words.
- **Testimony:** in TL and CEB its reference names are Tagalog or Cebuano, with "King James (English)" under
  each one.

## Not done

- Explanations are still in English. See [the translation proposal](TRANSLATION-WORKFLOW.md).
- Most lesson pages do not say "still in English" in TL or CEB.
- With TL or CEB the page still tells the browser that its main language is Tagalog or Cebuano, although the
  explanations are English.
- Bible words quoted inside an English explanation sentence are not marked against browser translation,
  except the two full Daniel 9 verses.

## Tests

| Test | Result |
|---|---|
| JavaScript | 205 of 205 passed |
| Python | 63 of 63 passed |
| New language browser test (`tests/language-switch-browser.mjs`) | Passed in EN, TL and CEB from `file://` |
| All 866 pages in TL and in CEB | 7,351 passage blocks in each language, none in the wrong Bible |
| First page size | 320 KB of 340 KB |

The other browser tests that passed before this change still pass, including the Strong's words, Teaching,
screen reading, calendar and Presentation tests.

Some older browser tests fail the same way with and without this change: `browser` and `mobile-compat` need
old baseline folders that are not on this computer, `comparative-browser` expects 129 lessons, and the
dictionary, Control Center editor and live, hymnal and prophecy-line tests fail on their own checks.

Two older tests recorded the KJV-only history pages and one the old Strong's link line. They were updated for
this approval. The locked files keep their record in `tests/approved-v203.json`.

`tools/fot_master.py verify` still reports an inventory mismatch for newer asset files and
`data/fot-english-hymns.js`. It did so before this change. The semantic comparison finds no difference.

## Screenshots

- [Reader with your own choice, phone](reader-chosen-bible-phone.png)
- [Presentation with your own choice](presentation-chosen-bible.png)
- [Gospel Sharing in Tagalog](gospel-tagalog-verses.png)
- [Testimony with its King James label](testimony-kjv-label.png)
- [Theme menu on a phone](theme-menu-phone.png)
