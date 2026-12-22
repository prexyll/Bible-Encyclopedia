-- Hymnal tables (same shape as the reviewed v3 candidate extension) plus per-hymn detail.
CREATE TABLE hymn (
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
CREATE TABLE hymn_part (
 language TEXT NOT NULL, number TEXT NOT NULL,
 ordinal INTEGER NOT NULL CHECK(ordinal >= 1),
 part_kind TEXT NOT NULL CHECK(part_kind IN ('verse','chorus')),
 lyric TEXT NOT NULL CHECK(length(trim(lyric)) > 0),
 PRIMARY KEY(language,number,ordinal),
 FOREIGN KEY(language,number) REFERENCES hymn(language,number) ON DELETE CASCADE
) WITHOUT ROWID;
CREATE TABLE hymn_detail (
 language TEXT NOT NULL, number TEXT NOT NULL,
 original_year INTEGER NOT NULL CHECK(original_year BETWEEN 1 AND 1930),
 category TEXT NOT NULL CHECK(length(category) > 0),
 kjv_references TEXT NOT NULL CHECK(length(kjv_references) > 0),
 references_by TEXT NOT NULL,
 text_check TEXT NOT NULL,
 PRIMARY KEY(language,number),
 FOREIGN KEY(language,number) REFERENCES hymn(language,number) ON DELETE CASCADE
) WITHOUT ROWID;
CREATE TRIGGER hymn_lyrics_rights_guard
BEFORE INSERT ON hymn_part
WHEN (SELECT rights FROM hymn WHERE language=NEW.language AND number=NEW.number)='unreviewed'
BEGIN SELECT RAISE(ABORT,'Hymn lyrics require rights review'); END;
CREATE TRIGGER hymn_rights_downgrade_guard
BEFORE UPDATE OF rights ON hymn
WHEN NEW.rights='unreviewed' AND EXISTS(
 SELECT 1 FROM hymn_part WHERE language=NEW.language AND number=NEW.number)
BEGIN SELECT RAISE(ABORT,'Remove lyrics before marking rights unreviewed'); END;
