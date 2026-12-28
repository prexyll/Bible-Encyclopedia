-- The art registry: assets and scene compositions, in the master only (GRAPHICS.md). IDs are permanent: never
-- renumber or reuse one. After v49 is released, change it with a new schema step, not here.
UPDATE children_course SET payload=json_set(payload,'$.art',json('{"assets":{
  "CHR-JESUS":{"kind": "character", "name": "The Lord Jesus Christ", "status": "planned"},
  "CHR-PAUL":{"kind": "character", "name": "Paul", "status": "planned"},
  "CHR-PHILIP":{"kind": "character", "name": "Philip the evangelist", "status": "planned"},
  "CHR-ETHIOPIAN":{"kind": "character", "name": "The officer from Ethiopia", "status": "planned"},
  "CHR-JO":{"kind": "character", "name": "Jo, a child in a teaching story", "status": "planned"},
  "CHR-MARA":{"kind": "character", "name": "Mara, a youth in a teaching case", "status": "planned"}},
 "scenes":{
  "SCN-F08-LE-01":{"lesson": "F08", "age": "LE", "shows": "A small wrapped box held out as a gift", "status": "planned", "layers": []},
  "SCN-F08-LE-02":{"lesson": "F08", "age": "LE", "shows": "Strong arms catching a child: trusting", "status": "planned", "layers": []},
  "SCN-F09-BA-01":{"lesson": "F09", "age": "BA", "shows": "Jo wondering after shouting at a sister", "status": "planned", "layers": []},
  "SCN-F09-BA-02":{"lesson": "F09", "age": "BA", "shows": "A small stone held in a closed hand", "status": "planned", "layers": []},
  "SCN-F10-RT-01":{"lesson": "F10", "age": "RT", "shows": "Philip and the officer at the water on the desert road", "status": "planned", "layers": []},
  "SCN-F10-RT-02":{"lesson": "F10", "age": "RT", "shows": "Mara hearing two different claims about baptism", "status": "planned", "layers": []},
  "SCN-F12-BA-01":{"lesson": "F12", "age": "BA", "shows": "Jesus teaching listeners about prayer (reserved by Codex)", "status": "planned", "layers": []}}}')) WHERE id=1;
