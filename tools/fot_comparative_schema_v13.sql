-- Schema v13: Comparative Religion and Doctrinal Studies. Additive; no existing table is altered.
CREATE TABLE comparative_category(
  id TEXT PRIMARY KEY, ordinal INTEGER NOT NULL UNIQUE, title TEXT NOT NULL UNIQUE, description TEXT NOT NULL);
CREATE TABLE comparative_section(
  number INTEGER PRIMARY KEY CHECK(number BETWEEN 1 AND 9), title TEXT NOT NULL UNIQUE);
CREATE TABLE comparative_basis(
  id TEXT PRIMARY KEY, ordinal INTEGER NOT NULL UNIQUE, label TEXT NOT NULL UNIQUE,
  is_evaluation INTEGER NOT NULL CHECK(is_evaluation IN (0,1)));
CREATE TABLE comparative_study(
  id INTEGER PRIMARY KEY, slug TEXT NOT NULL UNIQUE CHECK(slug GLOB '[a-z]*'),
  category_id TEXT NOT NULL REFERENCES comparative_category(id), title TEXT NOT NULL UNIQUE,
  classification TEXT NOT NULL, names TEXT NOT NULL, founder TEXT NOT NULL, origin TEXT NOT NULL, summary TEXT NOT NULL);
CREATE TABLE comparative_source(
  study_id INTEGER NOT NULL REFERENCES comparative_study(id), ordinal INTEGER NOT NULL CHECK(ordinal>0),
  kind TEXT NOT NULL CHECK(kind IN ('primary','official','independent','reference','news','critical')),
  title TEXT NOT NULL, publisher TEXT NOT NULL, published TEXT NOT NULL,
  url TEXT CHECK(url IS NULL OR url LIKE 'https://%'), rights TEXT NOT NULL, PRIMARY KEY(study_id,ordinal));
-- study_id NULL = one shared passage shown in every study, stored once.
CREATE TABLE comparative_point(
  id INTEGER PRIMARY KEY, study_id INTEGER REFERENCES comparative_study(id),
  section INTEGER NOT NULL REFERENCES comparative_section(number), ordinal INTEGER NOT NULL CHECK(ordinal>0),
  heading TEXT NOT NULL, body TEXT NOT NULL, basis_id TEXT NOT NULL REFERENCES comparative_basis(id),
  UNIQUE(study_id,section,ordinal));
CREATE TABLE comparative_point_source(
  point_id INTEGER NOT NULL REFERENCES comparative_point(id), study_id INTEGER NOT NULL, source_ordinal INTEGER NOT NULL,
  PRIMARY KEY(point_id,source_ordinal), FOREIGN KEY(study_id,source_ordinal) REFERENCES comparative_source(study_id,ordinal));
CREATE TABLE comparative_point_reference(
  point_id INTEGER NOT NULL REFERENCES comparative_point(id), ordinal INTEGER NOT NULL CHECK(ordinal>0),
  book_id INTEGER NOT NULL, chapter INTEGER NOT NULL, first_verse INTEGER NOT NULL,
  last_verse INTEGER NOT NULL CHECK(last_verse>=first_verse), PRIMARY KEY(point_id,ordinal),
  FOREIGN KEY(book_id,chapter,first_verse) REFERENCES canonical_verse(book_id,chapter,verse),
  FOREIGN KEY(book_id,chapter,last_verse) REFERENCES canonical_verse(book_id,chapter,verse));
CREATE TABLE comparative_comparison(
  id INTEGER PRIMARY KEY, study_id INTEGER NOT NULL REFERENCES comparative_study(id), ordinal INTEGER NOT NULL CHECK(ordinal>0),
  teaching TEXT NOT NULL, basis_id TEXT NOT NULL REFERENCES comparative_basis(id), position TEXT NOT NULL,
  UNIQUE(study_id,ordinal));
CREATE TABLE comparative_comparison_source(
  comparison_id INTEGER NOT NULL REFERENCES comparative_comparison(id), study_id INTEGER NOT NULL, source_ordinal INTEGER NOT NULL,
  PRIMARY KEY(comparison_id,source_ordinal), FOREIGN KEY(study_id,source_ordinal) REFERENCES comparative_source(study_id,ordinal));
CREATE TABLE comparative_comparison_reference(
  comparison_id INTEGER NOT NULL REFERENCES comparative_comparison(id), ordinal INTEGER NOT NULL CHECK(ordinal>0),
  book_id INTEGER NOT NULL, chapter INTEGER NOT NULL, first_verse INTEGER NOT NULL,
  last_verse INTEGER NOT NULL CHECK(last_verse>=first_verse), PRIMARY KEY(comparison_id,ordinal),
  FOREIGN KEY(book_id,chapter,first_verse) REFERENCES canonical_verse(book_id,chapter,verse),
  FOREIGN KEY(book_id,chapter,last_verse) REFERENCES canonical_verse(book_id,chapter,verse));
CREATE TABLE comparative_link(
  study_id INTEGER NOT NULL REFERENCES comparative_study(id), ordinal INTEGER NOT NULL CHECK(ordinal>0),
  kind TEXT NOT NULL CHECK(kind IN ('lesson','theology','story','term','church-history','missionary-history','philippine-history')),
  target TEXT NOT NULL, label TEXT NOT NULL, PRIMARY KEY(study_id,ordinal), UNIQUE(study_id,kind,target));
