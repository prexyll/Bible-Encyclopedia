-- FOT v3 candidate extension; apply only to a COPY of reviewed v2 master.
-- Existing v2 tables and browser exports are unchanged.
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS media_asset (
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 1 AND 80),
 title TEXT NOT NULL CHECK(length(trim(title)) BETWEEN 1 AND 240),
 media_type TEXT NOT NULL CHECK(media_type IN ('video','audio','image','youtube')),
 source TEXT NOT NULL CHECK(length(trim(source)) > 0),
 description TEXT NOT NULL DEFAULT '',
 rights TEXT NOT NULL DEFAULT 'unreviewed' CHECK(rights IN ('unreviewed','public-domain','licensed','permission')),
 attribution TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS media_asset_type ON media_asset(media_type);
CREATE TABLE IF NOT EXISTS hymn (
 language TEXT NOT NULL CHECK(language IN ('en','ceb','tl')),
 number TEXT NOT NULL CHECK(length(number) BETWEEN 1 AND 24),
 title TEXT NOT NULL CHECK(length(trim(title)) BETWEEN 1 AND 240),
 author TEXT NOT NULL DEFAULT '',
 composer TEXT NOT NULL DEFAULT '',
 source TEXT NOT NULL DEFAULT '',
 rights TEXT NOT NULL DEFAULT 'unreviewed' CHECK(rights IN ('unreviewed','public-domain','licensed','permission')),
 permission_note TEXT NOT NULL DEFAULT '',
 PRIMARY KEY(language,number)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS hymn_part (
 language TEXT NOT NULL, number TEXT NOT NULL,
 ordinal INTEGER NOT NULL CHECK(ordinal >= 1),
 part_kind TEXT NOT NULL CHECK(part_kind IN ('verse','chorus')),
 lyric TEXT NOT NULL CHECK(length(trim(lyric)) > 0),
 PRIMARY KEY(language,number,ordinal),
 FOREIGN KEY(language,number) REFERENCES hymn(language,number) ON DELETE CASCADE
) WITHOUT ROWID;
CREATE TRIGGER IF NOT EXISTS hymn_lyrics_rights_guard
BEFORE INSERT ON hymn_part
WHEN (SELECT rights FROM hymn WHERE language=NEW.language AND number=NEW.number)='unreviewed'
BEGIN SELECT RAISE(ABORT,'Hymn lyrics require rights review'); END;
CREATE TRIGGER IF NOT EXISTS hymn_rights_downgrade_guard
BEFORE UPDATE OF rights ON hymn
WHEN NEW.rights='unreviewed' AND EXISTS(
 SELECT 1 FROM hymn_part WHERE language=NEW.language AND number=NEW.number)
BEGIN SELECT RAISE(ABORT,'Remove lyrics before marking rights unreviewed'); END;
