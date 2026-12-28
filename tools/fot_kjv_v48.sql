-- Schema v48: Colossians 3:17 and 3:23 (KJV) read "what soever". The app's own KJV+ text and independent
-- public-domain KJV copies, CrossWire's among them, read "whatsoever".
UPDATE verse_text SET text=replace(text,'what soever','whatsoever') WHERE edition_id='KJV' AND book_id=51 AND chapter=3 AND verse IN (17,23);
