# Updating the real SQLite master safely

**The owner's master has not been touched or seen.** This is the way to do it later. One command does everything on copies and says
READY or NOT READY. Putting the new file in place is always done by the owner.

## Before
1. Use the app folder of v260 (download `main` from GitHub, or update your copy). The master is then updated once, from its own version to **v57**.
   Delete a rehearsal copy that was made with an older app folder, and rehearse again.
2. Close every program that uses the master.
3. **Make your own backup.** Copy the master to a USB drive or another disk, and leave that copy there. In PowerShell, with your own paths:
   ```
   Copy-Item "C:\path\to\master.sqlite" "E:\FOT-backup\master-before-v57.sqlite"
   ```
   Then prove that the copy is good. The two long codes must be the same:
   ```
   Get-FileHash "C:\path\to\master.sqlite", "E:\FOT-backup\master-before-v57.sqlite" | Format-List
   ```
4. Free space: about 15 times the size of the master (for a 116 MB master, 1.8 GB). Node.js and Python must be installed.

## Rehearse
In the app's folder. The second path is a new folder that does not exist yet, not the one that holds the master.
```
python tools/fot_migration_rehearsal.py --master "C:\path\to\master.sqlite" --folder "C:\path\to\rehearsal"
```
It takes two to three minutes. The master is only read.

| It checks | It stops, or says NOT READY, when |
| --- | --- |
| The master is whole and closed | SQLite finds damage, a program still has it open, the disk is too full, or the master is newer than the app |
| A backup can really be used | The backup, restored to a new file, differs from the master in any row |
| Every step | It changes a table it may not change, or a broken link appears |
| Old and new master, table by table | A table is gone, has fewer rows, or changed without permission |
| Every changed Bible verse, listed in the report | Anything but spaces changed |
| What the new master gives to the app | It differs from the app in any file |
| The master at the end | One byte is different |

## Read `REPORT.txt`
The last line must begin with **READY**, and near the end it must say "The master itself has the same bytes as at the start." What is expected:

| The master is now at | New tables | Changed tables | Changed verses |
| --- | --- | --- | --- |
| v56 (app v259) | five `print_…` tables of the Print Studio | `visual` (29 of the 78 drawings, the number of rows stays) and `schema_migration` | 0 |
| v55 (app v258) | five `timeline_book…` tables: 66, 41, 73, 82 and 132 rows | `dataset_record` (20 records of the Timeline, the number of rows stays) and `schema_migration` | 0 |
| v47 | the same five; `children_course` 1, `children_lesson` 1,005, `children_bank` 233; four `timeline_person…` tables 127, 426, 373 and 254; two `topic_lesson…_translation` tables 150 and 2 | also `topic_lesson` 1 to 2, `topic_lesson_block` 206 to 308, `topic_lesson_reference` 59 to 115 | up to 14, spaces only (13 KJV, 1 Cebuano); fewer when some were corrected before |

A master older than v56 also shows the changes of the first line. A master between them shows a part of the second line. **Anything else, or NOT READY: stop, change nothing, and send `REPORT.txt` to Claude.** Do not send the
master itself.

## Put it in place (only the owner, only after READY)
1. Rename the old master, for example to `master-before-v57.sqlite`. Do not delete it.
2. Copy `rehearsal\work\master-v57.sqlite` to its place, under the old name.
3. Open the programs that use it and look at a lesson, at Acts 4:20, and at the Cross event: it says that AD 30 is given only for comparison.
4. Keep the old master and the backup until the next release has worked for a while.

**Going back:** close the programs, and give the old file its name again. Work done in the new file after the change is lost in that case.

## Tried on 2026-12-31 for v260
A master rebuilt from v259 (v56) was updated on a copy to v57: READY, 133 of 135 tables unchanged, 5 new, 0 changed verses, 478 of 478 exported
files equal to the app. The owner's own master was not opened.

## Tried on 2026-12-30 for v259
Two masters rebuilt from the app's own data, at v55 and at v47: both READY, the backup the same row by row, 0 changed verses, 477 of 477 exported files equal
to the app, the starting file unchanged.

## Tried on 2026-12-29
A master was rebuilt from the app's own data up to v47 (121 tables, 692,114 rows), and the 14 old verse errors were put back.

| | Curriculum branch, to v52 | Combined version, to v53 |
| --- | --- | --- |
| Result | READY | READY |
| Backup restored and compared | the same | the same |
| Changed verses | the 14, spaces only | the 14, spaces only |
| Exported files that differ from the app | 0 of 469 | 0 |
| The file it started from | unchanged | unchanged |

This stand-in is not the owner's master. The real one may hold older things or notes that the stand-in does not have. That is why
the rehearsal must run on it. `tests/test_fot_migration_rehearsal.py` checks that the tool refuses unsafe files.
