# Update in v230 (approved 2026-12-26 and published)

The "Official teaching" labels were checked against the groups' own sources (schema v42), and the five-part comparisons were added to the other studies. Drafts are in `content-review/comparative-doctrine/`; `python tools/fot_doctrine.py generate` writes the SQL. Details and open points are in `FOT_COMPARATIVE_AUDIT.md`, sections 9 and 10.

# Earlier update: the first comparisons (published with v230)

- Doctrinal comparisons in five parts: doctrine taught, Scripture used, Scripture that clarifies, rightly dividing, conclusion. See FOT_COMPARATIVE_AUDIT.md.
- Seventh-day Adventist study: the Sabbath. Roman Catholicism: 21 comparisons, one page each (`#/study/comparative/roman-catholicism`).
- Edit the drafts in `content-review/comparative-doctrine/`, then `python tools/fot_doctrine.py generate` (schema v41, `tools/fot_comparative_v41.sql`). After v41 is applied to the master, write a new schema step instead of regenerating it.

# Update in v175

- Entry: Study > Comparative Religion and Doctrinal Studies (`#/study/comparative`). It replaces the v167 entry inside Lessons below. Content is unchanged.

# Update in v167

- Entry: Study > Lessons > Comparative Religion and Doctrinal Studies, with five groups. The separate Study entry was removed.
- Section order: Founder and History; Salvation; Worship Style; Major Doctrinal Errors (with the comparison table); Miracle Practices; Music and Biblical Worship; Beliefs About God and Jesus Christ; Biblical Evaluation; How to Share the Gospel.
- `tools/fot_comparative_v15.sql` keeps all IDs, 94 comparison rows and 88 original sources, and adds 13 sources.
- Each source shows its check status: 11 opened in full, 68 checked from a published extract only, 22 not opened for this edition. Those 90 still need a full reading by a person.
- KOJC legal information is dated: charges are not proof of guilt, and no verdict was found as of 22 December 2026. Check it again before teaching.
- Sections that do not fit a subject (for example, miracles in Communism) are labelled as not applying.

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
