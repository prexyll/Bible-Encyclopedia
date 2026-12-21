-- Phase 11 review: additive SQLite v6 schema, no historical claims seeded.
CREATE TABLE church_era (
 id INTEGER PRIMARY KEY,
 slug TEXT NOT NULL UNIQUE,
 title TEXT NOT NULL,
 start_year INTEGER NOT NULL CHECK(start_year<>0),
 end_year INTEGER,
 CHECK(end_year IS NULL OR (end_year<>0 AND end_year>=start_year))
);
CREATE TABLE church_event (
 id INTEGER PRIMARY KEY,
 era_id INTEGER NOT NULL REFERENCES church_era(id),
 title TEXT NOT NULL,
 start_year INTEGER NOT NULL CHECK(start_year<>0),
 end_year INTEGER CHECK(end_year IS NULL OR (end_year<>0 AND end_year>=start_year)),
 date_note TEXT NOT NULL DEFAULT '',
 place_label TEXT NOT NULL DEFAULT '',
 narrative TEXT NOT NULL,
 evidence_status TEXT NOT NULL CHECK(evidence_status IN ('primary','secondary','disputed')),
 baptist_application TEXT NOT NULL DEFAULT '',
 CHECK(length(trim(narrative))>0)
);
CREATE INDEX church_event_chronology ON church_event(start_year,id);
CREATE TABLE church_event_source (
 event_id INTEGER NOT NULL REFERENCES church_event(id),
 ordinal INTEGER NOT NULL CHECK(ordinal>=1),
 title TEXT NOT NULL,
 url TEXT NOT NULL CHECK(url LIKE 'https://%'),
 source_type TEXT NOT NULL CHECK(source_type IN ('primary','secondary')),
 rights_note TEXT NOT NULL,
 PRIMARY KEY(event_id,ordinal)
);
CREATE TABLE church_event_reference (
 event_id INTEGER NOT NULL REFERENCES church_event(id),
 ordinal INTEGER NOT NULL CHECK(ordinal>=1),
 book_id INTEGER NOT NULL,
 chapter INTEGER NOT NULL,
 first_verse INTEGER NOT NULL,
 last_verse INTEGER NOT NULL CHECK(last_verse>=first_verse),
 PRIMARY KEY(event_id,ordinal),
 FOREIGN KEY(book_id,chapter,first_verse) REFERENCES canonical_verse(book_id,chapter,verse),
 FOREIGN KEY(book_id,chapter,last_verse) REFERENCES canonical_verse(book_id,chapter,verse)
);
