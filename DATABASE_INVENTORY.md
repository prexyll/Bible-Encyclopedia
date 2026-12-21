# Observed SQLite schema and inventory

Read-only inspection of owner-supplied databases; no schema modification or regeneration. Counts are observed existing DB state, not claims about current main.

## C:/Projects/Bible-Encyclopedia/db/encyclopedia.sqlite

Bytes: 34750464; user_version: 0; integrity_check: [['ok']]; foreign_key_check: [].

No foreign keys are declared, so the empty FK check does not establish relational integrity.

### bible_edition — 3 rows

```sql
CREATE TABLE bible_edition(id text primary key,title text,lang text,year int,license text);
```

### book — 66 rows

```sql
CREATE TABLE book(id integer primary key,name_en text,name_tl text,name_ceb text);
```

### verse — 93,306 rows

```sql
CREATE TABLE verse(edition text,book int,chapter int,verse int,text text,primary key(edition,book,chapter,verse)) without rowid;
```

### event — 199 rows

```sql
CREATE TABLE event(id text primary key,year int,end_year int,certainty text,layer text,title text,text text,source text,prophecy text);
```

### event_verse — 224 rows

```sql
CREATE TABLE event_verse(event text,book int,chapter int,verse_from int,verse_to int);
```

### person — 220 rows

```sql
CREATE TABLE person(id integer primary key,name text unique);
```

### place — 97 rows

```sql
CREATE TABLE place(id integer primary key,name text unique);
```

### event_person — 268 rows

```sql
CREATE TABLE event_person(event text,person int);
```

### event_place — 204 rows

```sql
CREATE TABLE event_place(event text,place int);
```

### prophecy — 50 rows

```sql
CREATE TABLE prophecy(id text primary key,grp text,status text,year_given int,year_fulfilled int,
  title_en text,title_tl text,title_ceb text,summary text,other_views text,book_source text);
```

### prophecy_step — 237 rows

```sql
CREATE TABLE prophecy_step(prophecy text,step int,title text,text text,fulfilment text,primary key(prophecy,step));
```

### prophecy_verse — 395 rows

```sql
CREATE TABLE prophecy_verse(prophecy text,step int,book int,chapter int,verse_from int,verse_to int);
```

### prophecy_lesson — 76 rows

```sql
CREATE TABLE prophecy_lesson(prophecy text,lesson int);
```

### lesson — 126 rows

```sql
CREATE TABLE lesson(id integer primary key,number int,title text,topic text,verse_refs int,words int);
```

### strongs — 29 rows

```sql
CREATE TABLE strongs(id text primary key,word text,translit text,pronounce text,meaning text);
```

### cross_ref — 19,671 rows

```sql
CREATE TABLE cross_ref(from_ref text,to_ref text);
```

### tsk_links — 376,389 rows

```sql
CREATE TABLE tsk_links(book int,chapter int,verse int,words text,target text);
```

### Indexes

```sql
-- automatic index sqlite_autoindex_bible_edition_1
-- automatic index sqlite_autoindex_event_1
-- automatic index sqlite_autoindex_person_1
-- automatic index sqlite_autoindex_place_1
-- automatic index sqlite_autoindex_prophecy_1
-- automatic index sqlite_autoindex_prophecy_step_1
-- automatic index sqlite_autoindex_strongs_1
CREATE INDEX cross_from on cross_ref(from_ref);
CREATE INDEX event_year on event(year);
CREATE INDEX tsk_from on tsk_links(book,chapter,verse);
```

## C:/Projects/Bible-Doodle-Studio/scripture/bible.sqlite

Bytes: 27516928; user_version: 0; integrity_check: [['ok']]; foreign_key_check: [].

No foreign keys are declared, so the empty FK check does not establish relational integrity.

### metadata — 1 rows

```sql
CREATE TABLE metadata(json TEXT NOT NULL);
```

### verse — 93,306 rows

```sql
CREATE TABLE verse(edition TEXT,book INTEGER,chapter INTEGER,verse INTEGER,text TEXT NOT NULL,review INTEGER,UNIQUE(edition,book,chapter,verse));
```

### words — 93,306 rows

```sql
CREATE VIRTUAL TABLE words USING fts5(text,content='verse',content_rowid='rowid',tokenize='unicode61');
```

### words_data — 1,912 rows

```sql
CREATE TABLE 'words_data'(id INTEGER PRIMARY KEY, block BLOB);
```

### words_idx — 1,772 rows

```sql
CREATE TABLE 'words_idx'(segid, term, pgno, PRIMARY KEY(segid, term)) WITHOUT ROWID;
```

### words_docsize — 93,306 rows

```sql
CREATE TABLE 'words_docsize'(id INTEGER PRIMARY KEY, sz BLOB);
```

### words_config — 1 rows

```sql
CREATE TABLE 'words_config'(k PRIMARY KEY, v) WITHOUT ROWID;
```

### Indexes

```sql
-- automatic index sqlite_autoindex_verse_1
```
