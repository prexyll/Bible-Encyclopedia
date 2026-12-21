PRAGMA foreign_keys = ON;
PRAGMA user_version = 2;
CREATE TABLE schema_migration (
  version INTEGER PRIMARY KEY, checksum TEXT NOT NULL, applied_at TEXT NOT NULL
);
CREATE TABLE content_release (
  id INTEGER PRIMARY KEY CHECK (id = 1), baseline_commit TEXT NOT NULL,
  schema_version INTEGER NOT NULL, import_mode TEXT NOT NULL
);
-- Provenance only. Original script and authoring bytes stay in the separate v1 audit DB.
CREATE TABLE source_asset (
  id INTEGER PRIMARY KEY, path TEXT NOT NULL UNIQUE,
  scope TEXT NOT NULL CHECK(scope IN ('browser','authoring')),
  sha256 TEXT NOT NULL CHECK(length(sha256) = 64), byte_count INTEGER NOT NULL,
  rights_review TEXT NOT NULL, comments TEXT NOT NULL DEFAULT ''
);
-- Non-script notice files are real published assets, not generated JavaScript.
CREATE TABLE retained_asset (
  asset_id INTEGER PRIMARY KEY REFERENCES source_asset(id), content BLOB NOT NULL
);
-- The order of the existing Strong's search list is historical presentation metadata.
CREATE TABLE strong_find_order (
  ordinal INTEGER PRIMARY KEY, strong_id TEXT NOT NULL UNIQUE
);
CREATE TABLE edition (
  id TEXT PRIMARY KEY, language TEXT NOT NULL, title TEXT NOT NULL,
  annotated INTEGER NOT NULL CHECK(annotated IN (0,1))
);
CREATE TABLE book (
  id INTEGER PRIMARY KEY CHECK(id BETWEEN 1 AND 66),
  name_kjv TEXT NOT NULL, name_adb TEXT NOT NULL, name_bugna TEXT NOT NULL
);
CREATE TABLE chapter (
  book_id INTEGER NOT NULL REFERENCES book(id), number INTEGER NOT NULL CHECK(number > 0),
  verse_count INTEGER NOT NULL CHECK(verse_count > 0), PRIMARY KEY(book_id,number)
) WITHOUT ROWID;
CREATE TABLE canonical_verse (
  book_id INTEGER NOT NULL, chapter INTEGER NOT NULL, verse INTEGER NOT NULL CHECK(verse > 0),
  PRIMARY KEY(book_id,chapter,verse),
  FOREIGN KEY(book_id,chapter) REFERENCES chapter(book_id,number)
) WITHOUT ROWID;
CREATE TABLE verse_text (
  edition_id TEXT NOT NULL REFERENCES edition(id),
  book_id INTEGER NOT NULL, chapter INTEGER NOT NULL, verse INTEGER NOT NULL,
  text TEXT NOT NULL CHECK(length(trim(text)) > 0), asset_path TEXT NOT NULL REFERENCES source_asset(path),
  PRIMARY KEY(edition_id,book_id,chapter,verse),
  FOREIGN KEY(book_id,chapter,verse) REFERENCES canonical_verse(book_id,chapter,verse)
) WITHOUT ROWID;
CREATE INDEX verse_asset ON verse_text(asset_path);
CREATE TABLE reading_plan (
  id TEXT PRIMARY KEY, source_title TEXT NOT NULL, attribution TEXT NOT NULL,
  reset_rule TEXT NOT NULL, asset_path TEXT NOT NULL REFERENCES source_asset(path)
);
CREATE TABLE reading_alias (
  alias TEXT PRIMARY KEY, book_id INTEGER NOT NULL REFERENCES book(id)
);
CREATE TABLE reading_assignment (
  plan_id TEXT NOT NULL REFERENCES reading_plan(id), week INTEGER NOT NULL CHECK(week BETWEEN 1 AND 52),
  weekday INTEGER NOT NULL CHECK(weekday BETWEEN 0 AND 6), category TEXT NOT NULL,
  original_label TEXT NOT NULL, book_id INTEGER NOT NULL, chapter_from INTEGER NOT NULL,
  chapter_to INTEGER NOT NULL CHECK(chapter_to >= chapter_from),
  PRIMARY KEY(plan_id,week,weekday),
  FOREIGN KEY(book_id,chapter_from) REFERENCES chapter(book_id,number),
  FOREIGN KEY(book_id,chapter_to) REFERENCES chapter(book_id,number)
) WITHOUT ROWID;
-- Transitional lossless structured collections. Each payload is the complete
-- original record, not a title/summary. Field-by-field normalization follows.
CREATE TABLE dataset (
  asset_path TEXT NOT NULL REFERENCES source_asset(path), name TEXT NOT NULL,
  shape TEXT NOT NULL CHECK(shape IN ('array','object','scalar')), record_count INTEGER NOT NULL,
  PRIMARY KEY(asset_path,name)
) WITHOUT ROWID;
CREATE TABLE dataset_record (
  asset_path TEXT NOT NULL, dataset_name TEXT NOT NULL, ordinal INTEGER NOT NULL CHECK(ordinal >= 0),
  record_key TEXT NOT NULL, payload TEXT NOT NULL CHECK(json_valid(payload)),
  PRIMARY KEY(asset_path,dataset_name,ordinal), UNIQUE(asset_path,dataset_name,record_key),
  FOREIGN KEY(asset_path,dataset_name) REFERENCES dataset(asset_path,name)
) WITHOUT ROWID;
CREATE INDEX dataset_lookup ON dataset_record(dataset_name,record_key);
-- Explicit source/target coordinates, including TSK ranges and preserved labels.
CREATE TABLE cross_reference (
  asset_id INTEGER NOT NULL REFERENCES source_asset(id), ordinal INTEGER NOT NULL CHECK(ordinal >= 0),
  group_no INTEGER NOT NULL CHECK(group_no >= 0),
  kind TEXT NOT NULL CHECK(kind IN ('mysword','tsk')), word_label TEXT NOT NULL,
  from_book INTEGER NOT NULL, from_chapter INTEGER NOT NULL, from_verse INTEGER NOT NULL,
  to_book INTEGER NOT NULL, to_chapter INTEGER NOT NULL, to_verse INTEGER NOT NULL,
  end_chapter INTEGER NOT NULL, end_verse INTEGER NOT NULL,
  CHECK(end_chapter > to_chapter OR (end_chapter = to_chapter AND end_verse >= to_verse)),
  PRIMARY KEY(asset_id,ordinal),
  FOREIGN KEY(from_book,from_chapter,from_verse) REFERENCES canonical_verse(book_id,chapter,verse),
  FOREIGN KEY(to_book,to_chapter,to_verse) REFERENCES canonical_verse(book_id,chapter,verse),
  FOREIGN KEY(to_book,end_chapter,end_verse) REFERENCES canonical_verse(book_id,chapter,verse)
) WITHOUT ROWID;
CREATE INDEX cross_from ON cross_reference(from_book,from_chapter,from_verse);
CREATE INDEX cross_to ON cross_reference(to_book,to_chapter,to_verse);
CREATE VIEW lexeme AS
SELECT substr(dataset_name,8,1) || record_key AS strong_id,
       json_extract(payload,'$[0]') AS original, json_extract(payload,'$[1]') AS transliteration,
       json_extract(payload,'$[3]') AS part_of_speech, json_extract(payload,'$[4]') AS definition,
       payload, asset_path
FROM dataset_record WHERE dataset_name GLOB 'strong:[GH][0-9]*';
CREATE VIEW dictionary_entry AS
SELECT asset_path, ordinal, json_extract(payload,'$[0]') AS headword,
       json_extract(payload,'$[1]') AS definition
FROM dataset_record WHERE dataset_name GLOB 'webster:[0-9]*';

