-- Schema v52: BUGNA John 6:9 had five words run together ("Mayusadinhikabatangalalakenga"). Only that run is replaced,
-- so a master whose verse was already corrected is left as it is.
UPDATE verse_text SET text=replace(text,'Mayusadinhikabatangalalakenga','May usa dinhi ka bata nga lalake nga')
 WHERE edition_id='BUGNA' AND book_id=43 AND chapter=6 AND verse=9;
