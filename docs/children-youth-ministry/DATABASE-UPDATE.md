# Updating the real SQLite master safely

**The owner's master has not been touched or seen.** This is the way to do it later. One command does everything on copies and says
READY or NOT READY. Putting the new file in place is always done by the owner.

## Before
1. Wait until the owner has approved the combined version (v251). Use the app folder of that version. The master is then updated once: v52 (lessons and Bible
   A rehearsal copy that was made with v250 is out of date: step v53 now holds the last approved pictures. Delete that copy and rehearse again.
   corrections) and v53 (pictures).
2. Close every program that uses the master.
3. Copy the master to a USB drive or another disk, and leave that copy there.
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
Expected from v47: three new tables (`children_course` 1 row, `children_lesson` 1,005, `children_bank` 233), 14 changed verses
(13 KJV, 1 Cebuano), and changes in `verse_text` and `schema_migration` only. Fewer verses is right when some were corrected before.
Anything else: stop and ask.

## Put it in place (only the owner, only after READY)
1. Rename the old master, for example to `master-before-v53.sqlite`. Do not delete it.
2. Copy `rehearsal\work\master-v53.sqlite` to its place, under the old name.
3. Open the programs that use it and look at a lesson and at Acts 4:20.
4. Keep the old master and the backup until the next release has worked for a while.

**Going back:** close the programs, and give the old file its name again. Work done in the new file after the change is lost in that case.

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
