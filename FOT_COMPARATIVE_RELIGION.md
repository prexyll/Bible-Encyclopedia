# Comparative Religion and Doctrinal Studies (v166 review)

Branch `claude/comparative-religion-studies`, based on main `adbb0c5`. Not merged. Owner review is needed.

## What was added
Study > Comparative Religion and Doctrinal Studies: 14 studies, 9 sections each.

| Category | Studies |
|---|---|
| Religious Organizations | Mormonism; Jehovah's Witnesses; Iglesia ni Cristo; Kingdom of Jesus Christ; MCGI / Ang Dating Daan |
| Christian Movements and Denominations | Seventh-day Adventist; Oneness Pentecostalism; Pentecostal and Charismatic; Born-again and Evangelical |
| Ideologies | Communism and Marxism |
| Fraternal Organizations | Freemasonry; Knights of Columbus |
| World Religions and Worldviews | Islam; Atheism and Agnosticism |

Existing short lessons 78, 83, 84, 85, 87 and 89 keep their IDs and text. Each now has a button to the full study, and each full study links back. No old lesson was replaced.

## SQLite
- Schema: `tools/fot_comparative_schema_v13.sql`. Content: `tools/fot_comparative_v13.sql` (source of record). Tool: `tools/fot_comparative_studies.py`.
- Migration takes a v12 master, makes a backup, writes a new v13 file and proves that every old table is unchanged.
- Shared passages (testing signs, worship music, gospel outline) are stored once and shown in every study.
- Validation refuses: a missing study or section, an official teaching or allegation with no source, a source that is never cited, a comparison with no KJV verse, a verse that does not exist, words in curly quotation marks that are not exact KJV, or a link to a study that does not exist.
- To correct text: change it in a new versioned migration, then export. Do not edit `data/comparative-studies.js`.

    python tools/fot_comparative_studies.py --master work/v12.sqlite --output work/v13.sqlite
    python tools/fot_comparative_studies.py --export --master work/v13.sqlite --output work/comparative-studies.js

The master is not kept in Git. For this review, v12 was rebuilt from commit `4e14fd9` with the existing v1-v12 tools.

## Labels
Each paragraph is marked: documented history, official teaching, common or local practice, historical claim, disputed, allegation or legal proceeding, what the passage says, Fundamental Baptist evaluation, or practical application.

## Limits to know before teaching
- Several sources are reference works or reports by others, mainly for INC, KOJC and MCGI. Their own doctrine books were not read directly. Check these studies first.
- Books and scriptures listed without a link were cited from general knowledge of the work. They were not opened during this task. Check page details before quoting them.
- General descriptions with no single source say so on the page.
- The KOJC legal section is dated August 2026. Check current news before use.
- The new prose is English only. Scripture in the studies is fixed to KJV; Presentation can switch translation.
- The master does not yet hold the Daniel and Gospel Sharing lessons added after v12, so an app folder made only from the master lacks those four files. Test this branch folder itself.

## Tests
- `tests/comparative-studies.test.mjs`, `tests/test_fot_comparative_studies.py`, `tests/comparative-browser.mjs`.
- 11 older JavaScript tests already fail on main `adbb0c5`. The same 11 fail here. They expect older version numbers, an older file list or older text. They were not changed.
