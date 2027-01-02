"""Schemas v14 to v22: one safe, versioned step at a time.

v14 Daniel 9 and Gospel Sharing; v15 comparative study order and corrections; v16 to v21 PDF pages; v22 four owner-approved notes; v23 public-domain English Hymnal; v24 doctrinal label wording; v25 Why Baptist and music lessons; v26 curriculum tables, lessons 103-129; v27 teaching drawings in new tables; v30 the New Believers course in new tables; v31 Gospel chronology; v32 Jesus ministry lessons; v33 the wine study; v34 the Three Requirements of God; v35 a Writer entry for each Bible Survey book; v36 the Four Rights of Baptism in New Believers step 2; v37 the same-event marks of the Jesus lessons; v38 topic lessons, beginning with Biblical prayer; v39 the wise men study in lesson 3, its map background and the Isaiah 60:3 prophecy step; v40 the final Gog and Magog rebellion, kept apart from Ezekiel 38-39; v41 doctrinal comparisons inside the comparative studies; v42 verified claim labels and sources, and the comparisons of the other studies; v43 more doctrinal comparisons; v44 the remaining studies; v45 the glossary, people and place profiles and drawing connections, in new tables; v46 the Print Studio Gospel tracts, in new tables; v54 the lesson on the Seven Feasts, in the topic lesson tables, and the people and kings of the Timeline, in new tables.
Each step backs up the source, writes a new file, and proves that unrelated tables are unchanged.
"""
from contextlib import closing
from datetime import datetime, timezone
from pathlib import Path
import argparse, hashlib, os, shutil, sqlite3, tempfile
from fot_comparative_studies import require, snapshot
import fot_lessons_v14 as lessons

HERE = Path(__file__).resolve().parent
ART_V51 = ('fot_art_batch02.sql', 'fot_art_batch03_svg.sql', 'fot_art_batch03_vectors.sql', 'fot_art_batch03_scenes.sql',
           'fot_art_batch04_diagrams.sql', 'fot_art_batch05_classroom.sql', 'fot_art_batch06_layers.sql', 'fot_art_batch06_scenes.sql',
           'fot_art_batch07_reuse.sql', 'fot_art_batch08_nile.sql', 'fot_art_batch09_samaria.sql', 'fot_art_batch10_classroom.sql',
           'fot_art_v51.sql')
STEPS = {14: lessons.SOURCES, 15: ('fot_comparative_v15.sql',), 16: ('fot_pdf_v16.sql',), 17: ('fot_pdf_v17.sql',), 18: ('fot_pdf_v18.sql',), 19: ('fot_pdf_v19.sql',), 20: ('fot_pdf_v20.sql',), 21: ('fot_pdf_v21.sql',), 22: ('fot_owner_notes_v22.sql',), 23: ('fot_english_hymnal_v23.sql',), 24: ('fot_labels_v24.sql',), 25: ('fot_lessons_v25.sql',), 26: ('fot_curriculum_v26.sql',), 27: ('fot_visuals_v27.sql', 'fot_map_v27.sql', 'fot_atlas_v27.sql'), 28: ('fot_map_v28.sql', 'fot_angels_v28.sql', 'fot_visuals_v28.sql'), 29: ('fot_timeline_v29.sql',), 30: ('fot_discipleship_v30.sql',), 31: ('fot_jesus_chronology_v31.sql',), 32: ('fot_jesus_lessons_v32.sql',), 33: ('fot_wine_study_v33.sql',), 34: ('fot_gospel_requirements_v34.sql',), 35: ('fot_survey_writer_v35.sql',), 36: ('fot_baptism_v36.sql',), 37: ('fot_jesus_events_v37.sql',), 38: ('fot_prayer_v38.sql',), 39: ('fot_wise_men_v39.sql',), 40: ('fot_revelation_order_v40.sql',), 41: ('fot_comparative_v41.sql',), 42: ('fot_comparative_v42.sql',), 43: ('fot_comparative_v43.sql',), 44: ('fot_comparative_v44.sql',), 45: ('fot_encyclopedia_v45.sql',), 46: ('fot_print_v46.sql',), 47: ('fot_print_v47.sql',), 48: ('fot_kjv_v48.sql',), 49: ('fot_children_v49.sql',), 50: ('fot_static_art_v50.sql', 'fot_art_v50.sql'), 51: ART_V51,
         52: ('fot_bugna_v52.sql',),
         # The owner's approved ministry artwork (approval of 2026-12-29). Lessons and activities do not change.
         53: ('fot_art_j09_woman_v5.sql', 'fot_art_production.sql', 'fot_art_production_approval.sql', 'fot_art_v53.sql'),
         # The Seven Feasts lesson, and the people and kings of the Timeline (owner request, 2026-12-29).
         54: ('fot_feasts_v54.sql', 'fot_timeline_people_v54.sql', 'fot_translations_v54.sql'),
         # The ministry artwork expansion (owner, 2026-12-30). Lessons and activities do not change.
         55: ('fot_art_v55.sql', 'fot_art_v55_approval.sql'),
         # The Timeline's chronology (owner decisions, 2026-12-30): the years of the 66 books, Isaiah and Jeremiah, and the prophecies.
         56: ('fot_timeline_books_v56.sql', 'fot_timeline_v56.sql'),
         # The approved corrections of the Bible Drawings (owner, 2026-12-30). No drawing is added, renamed or linked anew.
         # With them the booklets, verse groups and labels of the Print Studio, in new tables.
         57: ('fot_visuals_v57.sql', 'fot_print_sets_v57.sql'),
         # The twelve tribes map, Joshua 13-21 (owner request, 2026-12-31). New tables only.
         58: ('fot_tribes_v58.sql',),
         # The Tribulation chart: seals, trumpets, vials and the records that follow it (owner approved, 2027-01-01).
         59: ('fot_tribulation_v59.sql',),
         # The administrator's lesson editor: kept revisions and translated lessons (owner request, 2027-01-02). New tables only.
         # From here on the administrator may change the words of a lesson, so the checks no longer pin its titles and counts.
         60: ('fot_lessons_v60.sql',)}
PDF_TABLES = ('pdf_page_review', 'pdf_page_assessment', 'pdf_review_batch', 'pdf_note_enrichment', 'pdf_enrichment_source', 'dataset_record')
LATEST = max(STEPS)
# The only existing tables that a step may change.
MAY_CHANGE = {14: (), 15: ('comparative_',), 16: PDF_TABLES, 17: PDF_TABLES, 18: PDF_TABLES, 19: PDF_TABLES, 20: PDF_TABLES, 21: PDF_TABLES, 22: ('dataset', 'dataset_record'), 23: (),
              24: ('source_asset', 'dataset_record', 'calendar_lesson', 'bible_history_lesson', 'church_event', 'historical_', 'pdf_note_enrichment', 'comparative_', 'daniel_seventy_weeks_lesson'), 25: ('dataset', 'dataset_record'), 26: ('dataset', 'dataset_record'), 27: ('dataset', 'dataset_record'), 28: ('dataset_record', 'visual', 'visual_link'), 29: ('dataset_record',), 30: (), 31: ('source_asset', 'dataset', 'dataset_record'), 32: (), 33: (), 34: ('visual', 'visual_link'), 35: ('dataset_record',), 36: ('discipleship_step',), 37: (), 38: (), 39: ('dataset_record', 'map_study', 'jesus_lesson_block', 'jesus_lesson_reference', 'jesus_lesson_event'), 40: ('visual', 'dataset_record'), 41: ('comparative_source',), 42: ('comparative_',), 43: ('comparative_',), 44: ('comparative_',), 45: (), 46: (), 47: ('print_',), 48: ('verse_text',), 49: (), 50: ('children_course',), 51: ('children_course',), 52: ('verse_text',), 53: ('children_course',),
              54: ('topic_lesson',), 55: ('children_course',), 56: ('dataset_record',), 57: ('visual',), 58: (), 59: ('dataset_record', 'visual'), 60: ()}


def notes_untouched(before, after):
    """A PDF step may change only the explanation and sources of the approved passage notes."""
    # From v22 a step may also add new notes; the 228 earlier records and every other dataset stay the same.
    query = ("SELECT * FROM dataset_record WHERE NOT (dataset_name='PASSAGE_NOTES' AND ordinal>=228) AND NOT (dataset_name='PASSAGE_NOTES' AND ordinal IN "
             "(SELECT target_ordinal FROM changed)) ORDER BY asset_path,dataset_name,ordinal")
    old = set(before.execute('SELECT note_id FROM pdf_note_enrichment'))  # already approved notes must not change again
    ordinals = [(n,) for i, n in after.execute('SELECT note_id,target_ordinal FROM pdf_note_enrichment').fetchall() if (i,) not in old]
    results = []
    for db in (before, after):
        db.execute('CREATE TEMP TABLE changed(target_ordinal INTEGER)')
        db.executemany('INSERT INTO changed VALUES(?)', ordinals)
        digest = hashlib.sha256()
        for row in db.execute(query):
            digest.update(repr(row).encode('utf-8'))
        results.append(digest.hexdigest())
        db.execute('DROP TABLE changed')
    return results[0] == results[1]


def steps_for(db, version):
    """Two branches defined v50. Codex's applied the art structure only, without the owner's approval of the three
    pictures. A master in exactly that state gets the approval script before v51; any other state without the approval
    stops here, so nothing is overwritten."""
    if version != 51:
        return STEPS[version]
    status = """SELECT json_extract(payload,'$.art.scenes."SCN-F%s".status') FROM children_course"""
    approved = [db.execute(status % key).fetchone()[0] == 'approved' for key in ('08-LE-01', '10-RT-01', '12-BA-01')]
    if all(approved):
        return STEPS[version]
    codex_only = db.execute("""SELECT json_type(payload,'$.art.scenes."SCN-F10-RT-01".layers') IS NOT NULL
        AND json_type(payload,'$.art.scenes."SCN-F10-RT-03"') IS NULL
        AND json_type(payload,'$.art.assets."SCN-F08-LE-01"') IS NULL
        AND json_type(payload,'$.art.assets."SCN-F12-BA-01"') IS NULL FROM children_course""").fetchone()[0]
    require(not any(approved) and codex_only, 'The approved pictures are missing and this is not a known v50 state')
    return STEPS[50][1:] + STEPS[version]


def migrate(source, destination):
    from fot_master import validate as validate_master
    source, destination = Path(source).resolve(), Path(destination).resolve()
    require(source.is_file() and not destination.exists() and source != destination and destination.name != 'encyclopedia.sqlite',
            'Source must exist and destination must be new')
    with closing(sqlite3.connect(source.as_uri() + '?mode=ro', uri=True)) as original:
        version = original.execute('PRAGMA user_version').fetchone()[0] + 1
        require(version in STEPS, f'No update step starts from schema v{version - 1}')
        destination.parent.mkdir(parents=True, exist_ok=True)
        with source.open('rb') as src, destination.with_suffix('.source-backup.sqlite').open('xb') as dst:
            shutil.copyfileobj(src, dst)
        fd, name = tempfile.mkstemp(prefix='.fot-update-', suffix='.sqlite', dir=destination.parent)
        os.close(fd)
        temporary = Path(name)
        try:
            with closing(sqlite3.connect(temporary)) as target:
                validate_master(original)
                before = snapshot(original)
                original.backup(target)
                target.execute('PRAGMA foreign_keys=ON')
                scripts = steps_for(target, version)
                for script in scripts:
                    target.executescript((HERE / script).read_text(encoding='utf-8'))
                target.execute(f'PRAGMA user_version={version}')
                after = snapshot(target)
                changed = [t for t, digest in before.items() if after.get(t) != digest]
                allowed = MAY_CHANGE[version]
                require(all(t.startswith(allowed) if allowed else False for t in changed), f'An unrelated table changed: {changed}')
                require(version < 16 or version >= 24 or notes_untouched(original, target), 'A note outside the approved list changed')
                checksum = hashlib.sha256(b''.join((HERE / s).read_bytes() for s in scripts)).hexdigest()
                target.execute('INSERT INTO schema_migration VALUES(?,?,?)', (version, checksum, datetime.now(timezone.utc).isoformat()))
                target.commit()
                validate_master(target)
            if os.name == 'nt':
                os.rename(temporary, destination)
            else:
                os.link(temporary, destination)
        finally:
            temporary.unlink(missing_ok=True)
    print(f'Schema v{version}: {destination}. Changed: {", ".join(changed) or "none"}; unchanged tables: {len(before) - len(changed)}; new tables: {len(after) - len(before)}')
    return destination


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--master', type=Path, required=True)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    migrate(args.master, args.output)
