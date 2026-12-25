# Three Requirements of God: correction (v211 review)

Branch `claude/three-requirements`, from `main` `a4791d5` (v210). Waiting for owner approval. Not merged, not deployed.

## What was there

| Place | Before |
|---|---|
| Five Things, after Sin | "God's Three Requirements for Heaven": Perfect Righteousness, Perfect Justice, Eternal Life, each explained, then "Jesus Christ Fulfilled All Three" and "Salvation Is Received by Faith" |
| Three Standards of God | Perfect Righteousness, Complete Obedience, Sinless Perfection and God's Answer, one short paragraph each |
| Teaching drawing 22 | A table with the old title "God's Three Requirements for Heaven", shown under Five Things and Theology 102 and 115 |
| Presentation | The requirements came after "How to Respond", not where the page shows them. The complete lesson had no Present Lesson button |

## What it is now

- **Five Things**: "Three Requirements of God" with 1. Be Holy (1 Peter 1:16), 2. Without Shedding of Blood (Hebrews 9:22),
  3. Without Faith It Is Impossible to Please God (Hebrews 11:6). Whole KJV verses, no explanations, then a link to the
  complete lesson. The six original sections, their words, references and order are unchanged.
- **Three Standards of God** (same title and address): the three requirements are its three parts, with four points each.
- **Drawing 22**: now "Righteousness, Justice and Eternal Life in Christ". Off Five Things; still on Theology 102 and 115.
- **Presentation**: the order follows the page, and the complete lesson has a Present Lesson button.

The sentence "These are not three works that a sinner must do" left the short section. The same point is made in the
introduction of the complete lesson.

## Where the earlier references went

Every reference of the earlier Three Standards lesson and of the removed Five Things parts is in the complete lesson.
Romans 3:21-22 and 3:26 are inside Romans 3:21-28. 1 Corinthians 15:3-4 is inside 15:1-4.

## Reading of the text

- 1 Peter 1:16 is written to saved people. The lesson says so, and uses it to show God's own standard.
- "Almost all things" in Hebrews 9:22 is about the law. The lesson says Hebrews 9 is looking back to that law.
- "God is just, so sin cannot simply be passed over" is our explanation, not a quotation.

## SQLite master

The master is not in the repository and no computer of the owner was connected, so **the owner's master was not opened,
checked or changed**. A rehearsal master was rebuilt from the repository: the tree of commit `c7a8915` as the base,
then every step from v3 to v33. Its export matched `main` v210 (463 files, 0 differences). Step v34 then changed
`visual` and `visual_link` only, added four tables, and its export matched this branch (0 differences).

To update the real master (it is only read, and a checked backup is made first):

    python tools/fot_sync_master.py --master <your master file> --folder <a new empty folder>

Use the new v34 file only when the last line starts with `SAFE`.

## Checks

- Node tests 227/227, Python tests 76/76.
- `tests/three-requirements-browser.mjs`: whole verses, links, five themes, Teaching Mode, Present Lesson (71 and 80
  slides), Teaching Library search, Preview and Live, three phone sizes, offline. No errors.
- Not tested: a real phone or projector, and the other browser test files.
