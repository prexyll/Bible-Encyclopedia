-- FOT Daniel 9 lesson, additive SQLite-first content migration.
-- Run against a verified schema-v12 master candidate copy, never the live master.
-- Content source: KJV Daniel 9:2,24-27; Nehemiah 2:1-8; Isaiah 53; John 19.
-- Historical dates and dispensational interpretation are explicitly labelled.
BEGIN IMMEDIATE;
CREATE TABLE IF NOT EXISTS daniel_seventy_weeks_lesson (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  doctrine TEXT NOT NULL,
  summary TEXT NOT NULL,
  source_notes TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS daniel_seventy_weeks_section (
  lesson_id TEXT NOT NULL REFERENCES daniel_seventy_weeks_lesson(id),
  ordinal INTEGER NOT NULL,
  heading TEXT NOT NULL,
  explanation TEXT NOT NULL,
  kjv_references TEXT NOT NULL,
  PRIMARY KEY(lesson_id,ordinal)
);
CREATE TABLE IF NOT EXISTS daniel_seventy_weeks_timeline (
  lesson_id TEXT NOT NULL REFERENCES daniel_seventy_weeks_lesson(id),
  ordinal INTEGER NOT NULL,
  label TEXT NOT NULL,
  chronology TEXT NOT NULL,
  kjv_references TEXT NOT NULL,
  certainty TEXT NOT NULL CHECK(certainty IN ('scripture','interpretation','historical','future')),
  PRIMARY KEY(lesson_id,ordinal)
);
INSERT INTO daniel_seventy_weeks_lesson VALUES (
 'daniel-9-seventy-weeks',
 'Daniel 9: The Seventy Weeks — Messiah Cut Off',
 'Fundamental Baptist; premillennial, pretribulational, dispensational; KJV',
 'The prophecy concerns Israel and Jerusalem. The first seven and sixty-two weeks lead to Messiah; Daniel 9:26 places His cutting off after the sixty-nine weeks. The city and sanctuary are subsequently destroyed. The seventieth week is understood as future.',
 'Scripture is authoritative. 444 BC and AD 33 are selected historical/interpretive anchors, not dates expressly supplied by Daniel. 458 and 445 BC are alternative decree proposals. A 360-day prophetic year is a model, not a demonstrated historical calendar. Dionysius Exiguus developed AD numbering centuries later; Jesus may have been born around 6–4 BC. Do not subtract four years twice. No year zero. No date setting for future events.'
);
INSERT INTO daniel_seventy_weeks_section VALUES
('daniel-9-seventy-weeks',1,'Daniel prays over Jerusalem','Daniel reads Jeremiah about seventy years, confesses Israel''s sins, and prays for Jerusalem. Gabriel responds with a larger prophecy concerning Daniel''s people and holy city.','Daniel 9:2; Daniel 9:3-23; Jeremiah 25:11-12; Jeremiah 29:10'),
('daniel-9-seventy-weeks',2,'Seventy sevens for Israel','The seventy weeks are interpreted as seventy sets of seven years, totalling 490 years. Daniel 9:24 names the purposes of the prophecy; its six goals should be studied in their full context.','Daniel 9:24; Leviticus 25:8'),
('daniel-9-seventy-weeks',3,'The rebuilding decree','Daniel 9:25 begins with a command to restore and rebuild Jerusalem. This chart selects 444 BC and Nehemiah 2, while noting that 445 BC and 458 BC are also proposed. The exact civil day is debated.','Daniel 9:25; Nehemiah 2:1-8; Ezra 7:11-26'),
('daniel-9-seventy-weeks',4,'Seven weeks: rebuilding','Seven weeks correspond to 49 model years. Jerusalem is rebuilt in troubled times; Nehemiah documents opposition. Scripture does not independently establish the exact final civil day of this first segment.','Daniel 9:25; Nehemiah 4:17-18'),
('daniel-9-seventy-weeks',5,'Sixty-two more weeks','After the first seven weeks, sixty-two more bring the total to sixty-nine weeks, or 483 model years. At 360 days per year, 483 × 360 = 173,880 days, approximately 476.07 average solar years. This is an interpretive chronological model.','Daniel 9:25'),
('daniel-9-seventy-weeks',6,'Messiah shall be cut off','Daniel 9:26 says Messiah is cut off AFTER the sixty-two weeks that follow the initial seven. In this lesson, that cutting off refers to Jesus Christ''s crucifixion, with AD 33 selected for the chart. The verse does not require the crucifixion on the exact final day of week 69.','Daniel 9:26; Isaiah 53:5-8; Luke 23:33-46; John 19:16-30'),
('daniel-9-seventy-weeks',7,'Dionysius and year numbering','Dionysius Exiguus introduced Anno Domini year numbering centuries after Christ. Jesus'' birth is often dated around 6–4 BC. Astronomical calculations may use year zero internally for 1 BC, but the historical BC/AD calendar has no year zero. A proposed four-year birth-date discrepancy must not be subtracted again from the 483-year calculation.','Luke 2:1-7; Matthew 2:1'),
('daniel-9-seventy-weeks',8,'The city and sanctuary destroyed','Daniel 9:26 also speaks of the city and sanctuary being destroyed. Jerusalem and the Temple were destroyed by Roman forces in AD 70, after the crucifixion.','Daniel 9:26; Luke 21:20-24; Matthew 24:1-2'),
('daniel-9-seventy-weeks',9,'The final week','The dispensational interpretation places a gap of unspecified length before the future seventieth week. Daniel 9:27 describes a covenant for one week and a midpoint interruption. The future dates cannot be calculated. Other interpretations run the weeks differently and should be labelled as alternative views.','Daniel 9:27; Matthew 24:15; 2 Thessalonians 2:3-4'),
('daniel-9-seventy-weeks',10,'The purpose of the prophecy','The central lesson is God''s purpose for Israel and Jerusalem and the Messiah who was cut off. Salvation rests in Christ, not in a date calculation. Distinguish the plain biblical words from the historical dating and theological model.','Daniel 9:24-27; Isaiah 53:5-6; Romans 5:8; 1 Peter 2:24');
INSERT INTO daniel_seventy_weeks_timeline VALUES
('daniel-9-seventy-weeks',1,'Restoration decree','444 BC (selected interpretation)','Daniel 9:25; Nehemiah 2:1-8','interpretation'),
('daniel-9-seventy-weeks',2,'First seven weeks','49 prophetic years; rebuilding in troubled times','Daniel 9:25; Nehemiah 4:17-18','interpretation'),
('daniel-9-seventy-weeks',3,'Following sixty-two weeks','434 prophetic years; 69 weeks total = 483 years','Daniel 9:25','interpretation'),
('daniel-9-seventy-weeks',4,'Messiah cut off','AD 33 (selected crucifixion date; AFTER 69 weeks)','Daniel 9:26; John 19:16-30','interpretation'),
('daniel-9-seventy-weeks',5,'Jerusalem and sanctuary destroyed','AD 70','Daniel 9:26; Luke 21:20-24','historical'),
('daniel-9-seventy-weeks',6,'Interval','Duration not specified in Daniel 9','Daniel 9:26-27','interpretation'),
('daniel-9-seventy-weeks',7,'Future seventieth week','Seven years; midpoint at 3.5 years; no dates predicted','Daniel 9:27; Matthew 24:15','future');
COMMIT;
