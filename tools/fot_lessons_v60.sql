-- Schema v60: the administrator's lesson editor (owner request, 2027-01-02). New tables only; no lesson changes.
-- Every saved change keeps the earlier text here. A row is never changed or removed.
CREATE TABLE lesson_revision (id INTEGER PRIMARY KEY, kind TEXT NOT NULL CHECK(length(kind)>0), item TEXT NOT NULL CHECK(length(item)>0),
  language TEXT NOT NULL CHECK(language IN ('en','tl','ceb')), saved_at TEXT NOT NULL, action TEXT NOT NULL CHECK(action IN ('edit','add','delete','restore')),
  note TEXT NOT NULL DEFAULT '', before_payload TEXT CHECK(before_payload IS NULL OR json_valid(before_payload)),
  after_payload TEXT CHECK(after_payload IS NULL OR json_valid(after_payload)), CHECK(before_payload IS NOT NULL OR after_payload IS NOT NULL));
CREATE INDEX lesson_revision_item ON lesson_revision(kind,item,language,id);
CREATE TRIGGER lesson_revision_kept BEFORE DELETE ON lesson_revision BEGIN SELECT RAISE(ABORT,'A revision is never removed'); END;
CREATE TRIGGER lesson_revision_fixed BEFORE UPDATE ON lesson_revision BEGIN SELECT RAISE(ABORT,'A revision is never changed'); END;
-- Tagalog and Cebuano words of a lesson. english is the fingerprint of the English they were written from: when the English
-- changes, they are shown again only after the administrator has checked them. Topic lessons keep their own tables (v54).
CREATE TABLE lesson_translation (kind TEXT NOT NULL CHECK(length(kind)>0), item TEXT NOT NULL CHECK(length(item)>0), language TEXT NOT NULL CHECK(language IN ('tl','ceb')),
  status TEXT NOT NULL CHECK(status IN ('draft','reviewed')), english TEXT NOT NULL CHECK(length(english)=16), payload TEXT NOT NULL CHECK(json_valid(payload)),
  PRIMARY KEY(kind,item,language)) WITHOUT ROWID;
