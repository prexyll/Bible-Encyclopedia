-- Initial apostolic-period review records. Dates are approximate editorial placements,
-- not dates supplied by Acts. All narrative claims below derive from the cited KJV passages.
INSERT INTO church_era VALUES (1,'apostolic','Apostolic Church',30,100);
INSERT INTO church_era VALUES (2,'early','Early Church and Imperial Period',101,500);
INSERT INTO church_era VALUES (3,'medieval','Medieval Christianity',501,1500);
INSERT INTO church_era VALUES (4,'reformation','Reformation and Early Baptists',1501,1700);
INSERT INTO church_era VALUES (5,'modern','Modern Global Christianity',1701,NULL);

INSERT INTO church_event VALUES
(1,1,'Believers gathered in Jerusalem',33,NULL,'Approximate AD 30s; Acts does not specify a modern calendar year.','Jerusalem','Acts describes believers continuing in apostolic teaching, fellowship, breaking of bread and prayers. It records their gathering and shared care.','primary','Fundamental Baptist application: local church teaching, fellowship and prayer should be governed by Scripture.'),
(2,1,'Stephen and persecution in Jerusalem',34,NULL,'Approximate AD 30s; chronology uncertain.','Jerusalem','Acts records Stephen speaking before the council, his death, and persecution that scattered believers beyond Jerusalem.','primary','Fundamental Baptist application: remain faithful to biblical testimony under opposition.'),
(3,1,'Believers preached in Antioch',40,NULL,'Approximate AD 40s; chronology uncertain.','Antioch in Syria','Acts reports that scattered believers preached in Antioch; Barnabas and Saul taught there, and the disciples were first called Christians in Antioch.','primary','Fundamental Baptist application: evangelism and sustained biblical instruction are central to congregational life.');

INSERT INTO church_event_reference VALUES
(1,1,44,2,41,47),
(2,1,44,7,54,60),
(2,2,44,8,1,4),
(3,1,44,11,19,26);

INSERT INTO church_event_source VALUES
(1,1,'Acts 2:41–47 (KJV)','https://www.biblegateway.com/passage/?search=Acts%202%3A41-47&version=KJV','primary','Scripture reference; link only'),
(2,1,'Acts 7:54–8:4 (KJV)','https://www.biblegateway.com/passage/?search=Acts%207%3A54-8%3A4&version=KJV','primary','Scripture reference; link only'),
(3,1,'Acts 11:19–26 (KJV)','https://www.biblegateway.com/passage/?search=Acts%2011%3A19-26&version=KJV','primary','Scripture reference; link only');

-- Representative post-apostolic history for timeline-scale review.
-- These are historical summaries, not events described in the KJV.
INSERT INTO church_event VALUES
(4,2,'First Council of Nicaea',325,NULL,'AD 325.','Nicaea, Bithynia (modern Iznik, Turkey)','Emperor Constantine convened bishops at Nicaea in 325 to address controversies including the teaching of Arius. The council formulated a creed concerning the Son and the Father.','secondary','Fundamental Baptist application: evaluate all doctrinal formulations by Scripture, distinguishing biblical teaching from later ecclesiastical authority.'),
(5,3,'The East-West Schism',1054,NULL,'AD 1054 is the conventional landmark; separation developed over centuries.','Rome and Constantinople','The events of 1054, including reciprocal excommunications involving papal representatives and the patriarch of Constantinople, became a conventional marker in the gradual division between Eastern and Western Christianity.','secondary','Fundamental Baptist application: church institutions and their historical divisions must not replace Scripture as the final authority.'),
(6,4,'Martin Luther and the Ninety-Five Theses',1517,NULL,'AD 1517.','Wittenberg, Saxony','Martin Luther circulated the Ninety-Five Theses in 1517, challenging the preaching and practice surrounding indulgences. The episode became a landmark in the Protestant Reformation.','secondary','Fundamental Baptist application: test teachings and church practices against the Word of God.'),
(7,4,'Early English Baptist congregation in Amsterdam',1609,NULL,'Approximately AD 1609; details of early Baptist origins remain historically debated.','Amsterdam, Dutch Republic','John Smyth and an English Separatist congregation in Amsterdam are associated with an early Baptist movement around 1609. Historians distinguish this documented movement from claims of an uninterrupted institutional Baptist succession.','secondary','Fundamental Baptist application: believer baptism and local church convictions should be defended from Scripture, without presenting disputed succession claims as established history.'),
(8,5,'William Carey sails for India',1793,NULL,'AD 1793.','Bengal, India','William Carey arrived in Bengal in 1793 and became associated with the growth of the modern Protestant missionary movement and Bible translation efforts.','secondary','Fundamental Baptist application: the Great Commission calls believers to make disciples and teach the nations.');

INSERT INTO church_event_source VALUES
(4,1,'Encyclopaedia Britannica — First Council of Nicaea','https://www.britannica.com/event/First-Council-of-Nicaea-325','secondary','Reference link; no article text reproduced'),
(5,1,'Encyclopaedia Britannica — East-West Schism','https://www.britannica.com/event/East-West-Schism-1054','secondary','Reference link; no article text reproduced'),
(6,1,'Encyclopaedia Britannica — Ninety-five Theses','https://www.britannica.com/event/Ninety-five-Theses','secondary','Reference link; no article text reproduced'),
(7,1,'Encyclopaedia Britannica — Baptist','https://www.britannica.com/topic/Baptist','secondary','Reference link; no article text reproduced'),
(8,1,'Encyclopaedia Britannica — William Carey','https://www.britannica.com/biography/William-Carey','secondary','Reference link; no article text reproduced');

-- KJV passages below are doctrinal study connections, not historical sources
-- proving the post-biblical dates or events above.
INSERT INTO church_event_reference VALUES
(4,1,43,1,1,3),
(5,1,49,4,1,6),
(6,1,44,17,11,11),
(7,1,44,8,36,38),
(8,1,40,28,18,20);

-- Additional representative entries: historical source links are review references.
-- Existing timeline records for these figures remain intact and are not overwritten.
INSERT INTO church_event VALUES
(9,2,'Polycarp of Smyrna and martyrdom',155,NULL,'Traditionally dated around AD 155–156; the precise year is debated.','Smyrna (modern Izmir, Turkey)','The early account known as the Martyrdom of Polycarp describes the bishop of Smyrna refusing to renounce Christ and being executed. The dating and literary details require historical source criticism.','secondary','Fundamental Baptist application: steadfastness under persecution must be measured by Scripture rather than later traditions.'),
(10,2,'Augustine becomes bishop at Hippo',396,NULL,'Approximately AD 395–396.','Hippo Regius, Roman North Africa','Augustine became bishop of Hippo and wrote works influential in Latin Christianity. His theological legacy is historically important, but his interpretations are not equivalent to Scripture.','secondary','Fundamental Baptist application: compare influential historical teachers with the KJV text, especially on church authority and prophecy.'),
(11,4,'Early Anabaptist baptisms in Zurich',1525,NULL,'AD 1525; the movement contained different groups and doctrines.','Zurich, Swiss Confederacy','In 1525 reformers associated with Conrad Grebel and others began baptizing professing believers in Zurich. Anabaptist history is related to, but not identical with, later Baptist denominational history.','secondary','Fundamental Baptist application: study believer baptism from Scripture while distinguishing historically different movements.'),
(12,4,'Thomas Helwys and English Baptist witness',1612,NULL,'Approximately AD 1612.','London, England','Thomas Helwys returned from Amsterdam and is associated with an early Baptist congregation in England. His writings defended liberty of conscience and challenged coercion in religion.','secondary','Fundamental Baptist application: liberty of conscience and believer baptism should be defended by biblical argument, not unsupported claims of institutional succession.');

INSERT INTO church_event_source VALUES
(9,1,'Encyclopaedia Britannica — Polycarp','https://www.britannica.com/biography/Saint-Polycarp','secondary','Reference link; no text reproduced'),
(10,1,'Encyclopaedia Britannica — Saint Augustine','https://www.britannica.com/biography/Saint-Augustine','secondary','Reference link; no text reproduced'),
(11,1,'Encyclopaedia Britannica — Anabaptist','https://www.britannica.com/topic/Anabaptists','secondary','Reference link; no text reproduced'),
(12,1,'Encyclopaedia Britannica — Thomas Helwys','https://www.britannica.com/biography/Thomas-Helwys','secondary','Reference link; no text reproduced');

INSERT INTO church_event_reference VALUES
(9,1,66,2,10,10),
(10,1,55,3,16,17),
(11,1,44,8,36,38),
(12,1,44,5,29,29);
