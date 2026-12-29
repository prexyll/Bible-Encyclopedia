# What may go to the public

A draft is not hidden or labelled: its file is **not in the package**. Nothing here publishes, pushes or changes a setting.

```
python3 tools/public_release.py /path/to/new-folder
```
```
python3 tools/public_release.py --check /path/to/folder
```
The first makes the folder and checks it. The second only checks. The folder is what a web server would serve.

## How something is approved
In one place: `APPROVED` in `tools/fot_children.py`. **It is empty now.** Only the owner's approval adds to it.

| Approved | Entry |
| --- | --- |
| A lesson for one age in one language | `('F08', 'LE', 'en')` |
| A translation (its English lesson must be approved first) | `('F08', 'LE', 'tl')` |
| An activity question, a teacher's page | `('RID-01', 'en')` |
| A picture's description in another language | `('SCN-F08-LE-01', 'tl')` |

Then `cd tools && python3 fot_children.py generate`, `node tools/build-offline.mjs`, and raise the version number as for every
release: installed apps update only when it changes.

## Pictures: nothing new to fill in
The tool reads the approval records that exist. A picture, card or coloring sheet goes in only when **all** of these agree:
1. its record in the picture registry says approved;
2. the file has exactly the bytes that were approved (SHA-256 in the registry);
3. `graphics-production/approvals.csv` of the artwork session names the same file with the same SHA-256. Only F08, F10 and F12 are
   older than that list, and stand on 1 and 2;
4. the lesson or activity it belongs to is approved.

A file that was changed by one byte after its approval, or is waiting for approval, stays out. A description in Tagalog or Cebuano
needs its own approval; until then the English one is shown. Review sheets, projector originals, backgrounds, source drawings and
the records themselves are never copied.

## What the package holds
- **Now, with nothing approved:** the public app. No `ministry` folder, no Teach entry, no source, test, document or SQL file.
- **With some approved:** only those lessons, activities and approved pictures. The lists, the quizzes, the activities and the
  offline packs are made again from approved content. A title without an approved translation is in English, and a language
  with no approved lesson is not offered.

## The check
It reads the finished folder and does not trust how it was made. It fails, and the folder is deleted, on: a file that is
not part of the public app; a ministry file or picture that is not approved; anything marked as a draft; a listed lesson or
title that is not approved; a sentence of any draft lesson, activity or picture description, in any file and any of the
three languages. Short sentences the public site already has today (such as "Jesus is the good shepherd." in a tract) are
compared with `origin/main` and allowed.

Tests: `tests/test_fot_public_release.py` puts drafts in the package in seven ways and each is found;
`tests/public-release-browser.mjs` opens every page of the package.

## Limits
- The GitHub repository is public. Someone who looks there can read the drafts on the review branches. Only a private
  repository would prevent that.
- The button words in Tagalog and Cebuano are in the program files. They are used only when a lesson in that language is approved.
- `tools/release_tree.py` still holds the draft lessons. It now stops unless `--with-drafts` is given, and is only for a `main`
  that the public does not see.
