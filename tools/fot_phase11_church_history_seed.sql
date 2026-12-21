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
