-- Additive FOT SQLite teaching outline; run against a NEW master candidate.
BEGIN IMMEDIATE;
CREATE TABLE IF NOT EXISTS fot_gospel_standard (ordinal INTEGER PRIMARY KEY,title TEXT NOT NULL,explanation TEXT NOT NULL,kjv_references TEXT NOT NULL);
INSERT INTO fot_gospel_standard VALUES (1,'1. Perfect Righteousness','God is righteous and holy. Human righteousness cannot meet His standard; God''s righteousness is revealed through faith in Jesus Christ.','Psalms 145:17; Romans 3:10; Romans 3:21-22; Isaiah 64:6');
INSERT INTO fot_gospel_standard VALUES (2,'2. Complete Obedience','God''s law requires obedience. Breaking even one point makes a person guilty under the law. No one can be justified by law-keeping.','James 2:10; Galatians 3:10; Romans 3:20; Matthew 22:37-40');
INSERT INTO fot_gospel_standard VALUES (3,'3. Sinless Perfection','God commands holiness and perfection. All have sinned; no person achieves sinless perfection through personal effort.','Matthew 5:48; 1 Peter 1:15-16; Romans 3:23; 1 John 1:8');
INSERT INTO fot_gospel_standard VALUES (4,'God''s Answer: Salvation Through Jesus Christ','These three standards show why sinners need a Saviour. Jesus Christ died for our sins and rose again. Salvation is God''s gift, received by grace through faith—not by works.','1 Corinthians 15:1-4; Romans 5:8; Ephesians 2:8-9; Philippians 3:9');
COMMIT;
