-- Schema v52: BUGNA John 6:9 had five words run together ("Mayusadinhikabatangalalakenga"). Only that run is replaced,
-- so a master whose verse was already corrected is left as it is.
UPDATE verse_text SET text=replace(text,'Mayusadinhikabatangalalakenga','May usa dinhi ka bata nga lalake nga')
 WHERE edition_id='BUGNA' AND book_id=43 AND chapter=6 AND verse=9;

-- Second part of v52: eleven KJV verses had one word in two pieces ("can not", "where unto", "where in"). Five separate
-- digital copies of the King James text have one word in each of them, with the same letters. Only that space is taken out.
-- Isaiah 38:18 "can not celebrate thee" stays: there the King James text has two words.
UPDATE verse_text SET text=replace(text,'can not','cannot') WHERE edition_id='KJV' AND
 ((book_id=44 AND ((chapter=4 AND verse IN (16,20)) OR (chapter=5 AND verse=39))) OR (book_id=54 AND chapter=5 AND verse=25)
  OR (book_id=55 AND chapter=2 AND verse=13) OR (book_id=58 AND chapter=9 AND verse=5));
UPDATE verse_text SET text=replace(replace(text,'Where unto','Whereunto'),'where unto','whereunto') WHERE edition_id='KJV' AND
 ((book_id=54 AND ((chapter=2 AND verse=7) OR (chapter=6 AND verse=12))) OR (book_id=55 AND chapter=1 AND verse=11));
UPDATE verse_text SET text=replace(text,'Where in','Wherein') WHERE edition_id='KJV' AND
 ((book_id=55 AND chapter=2 AND verse=9) OR (book_id=58 AND chapter=6 AND verse=17));
