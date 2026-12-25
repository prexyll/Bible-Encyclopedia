-- Schema v34: the Three Requirements of God (owner correction, 2026-12-25).
-- Five Things shows three headings with their verses. The explanation is in the Three Standards lesson.
-- New tables hold the new wording. The earlier fot_gospel_standard and fot_gospel_sharing_part rows are not
-- changed, so the earlier wording stays in the master. The only existing row changed is teaching drawing 22.
CREATE TABLE gospel_requirement(ordinal INTEGER PRIMARY KEY CHECK(ordinal BETWEEN 0 AND 3), title TEXT NOT NULL CHECK(length(title)>0), kjv_references TEXT NOT NULL);
INSERT INTO gospel_requirement VALUES(0,'Three Requirements of God','');
INSERT INTO gospel_requirement VALUES(1,'1. Be Holy','1 Peter 1:16');
INSERT INTO gospel_requirement VALUES(2,'2. Without Shedding of Blood','Hebrews 9:22');
INSERT INTO gospel_requirement VALUES(3,'3. Without Faith It Is Impossible to Please God','Hebrews 11:6');

CREATE TABLE gospel_standard_study(id TEXT PRIMARY KEY, title TEXT NOT NULL, intro TEXT NOT NULL);
INSERT INTO gospel_standard_study VALUES('three-standards','Three Standards of God: Why Everyone Needs Salvation','God is holy, without shedding of blood there is no remission of sins, and without faith no one can please Him. This lesson explains these three requirements and shows how Jesus Christ answers the sinner''s need. They are not three works that earn salvation.');

CREATE TABLE gospel_standard_part(ordinal INTEGER PRIMARY KEY CHECK(ordinal>0), study_id TEXT NOT NULL REFERENCES gospel_standard_study(id), title TEXT NOT NULL, kjv_references TEXT NOT NULL);
INSERT INTO gospel_standard_part VALUES(1,'three-standards','1. Be Holy','1 Peter 1:15-16');
INSERT INTO gospel_standard_part VALUES(2,'three-standards','2. Without Shedding of Blood','Hebrews 9:22');
INSERT INTO gospel_standard_part VALUES(3,'three-standards','3. Without Faith It Is Impossible to Please God','Hebrews 11:6');

CREATE TABLE gospel_standard_point(part_ordinal INTEGER NOT NULL REFERENCES gospel_standard_part(ordinal), ordinal INTEGER NOT NULL CHECK(ordinal>0), title TEXT NOT NULL, explanation TEXT NOT NULL, kjv_references TEXT NOT NULL, PRIMARY KEY(part_ordinal,ordinal));

-- 1. Holiness: God's standard, mankind's sin, Christ's righteousness.
INSERT INTO gospel_standard_point VALUES(1,1,'God’s standard of holiness is Himself','Peter wrote these words to people already saved, to call them to holy living. They also show what God is like. The measure is God Himself, not other people. He is righteous in all His ways and holy in all His works, and Jesus pointed to the same perfect measure.','Psalms 145:17; Matthew 5:48');
INSERT INTO gospel_standard_point VALUES(1,2,'God’s law requires complete obedience','The great commandments ask for all the heart, soul and mind, and for love to our neighbour. Keeping most of the law is not enough. One broken point makes a person guilty, and everyone who does not continue in all of it is under the curse. The law cannot make a sinner righteous; it gives him the knowledge of sin.','Matthew 22:37-40; James 2:10; Galatians 3:10; Romans 3:20');
INSERT INTO gospel_standard_point VALUES(1,3,'No sinner meets this standard','We have done what God forbids and failed to do what He commands. There is none righteous. Isaiah confessed for his people that all our righteousnesses are as filthy rags, and John says that if we say we have no sin, we deceive ourselves.','Romans 3:10; Isaiah 64:6; 1 John 1:8');
INSERT INTO gospel_standard_point VALUES(1,4,'Jesus Christ is perfectly righteous','Jesus Christ did no sin, knew no sin, and in Him is no sin. He was tempted as we are, yet without sin, and the Father was well pleased with His Son. God made Him to be sin for us, that we might be made the righteousness of God in Him. The believer does not stand before God in his own righteousness, but in Christ.','1 Peter 2:22; Hebrews 4:15; 1 John 3:5; Matthew 3:17; 2 Corinthians 5:21; Philippians 3:9');

-- 2. Blood atonement: the need for remission and Christ's finished sacrifice.
INSERT INTO gospel_standard_point VALUES(2,1,'Sin brings death','God warned Adam that disobedience would bring death. The soul that sinneth, it shall die, and the wages of sin is death. God is just, so sin cannot simply be passed over. The sinner needs remission: the forgiveness that releases him from his sins and their penalty.','Genesis 2:17; Ezekiel 18:4; Romans 6:23');
INSERT INTO gospel_standard_point VALUES(2,2,'God gave the blood to make atonement','Under the law God gave the blood of the sacrifices to make atonement. Hebrews 9 looks back to that law to show why Christ had to die. Those offerings were a shadow of good things to come: the blood of bulls and of goats could never take away sins.','Leviticus 17:11; Hebrews 10:1-4');
INSERT INTO gospel_standard_point VALUES(2,3,'Christ is the Lamb of God','John called Jesus the Lamb of God, which taketh away the sin of the world. We are not redeemed with silver and gold, but with His precious blood. The LORD laid on Him the iniquity of us all. While we were yet sinners, Christ died for us, and His blood was shed for the remission of sins.','John 1:29; 1 Peter 1:18-19; Isaiah 53:5-6; Romans 5:8; Matthew 26:28');
INSERT INTO gospel_standard_point VALUES(2,4,'His sacrifice is finished','Christ does not offer Himself again and again. He entered in once by His own blood and obtained eternal redemption. When He had offered one sacrifice for sins for ever, He sat down at the right hand of God. Nothing needs to be added to what He has done.','John 19:30; Hebrews 9:12; Hebrews 10:10-14');

-- 3. Faith: why salvation is received by faith, apart from works.
INSERT INTO gospel_standard_point VALUES(3,1,'Justified by faith, without works','All have sinned, but God justifies freely by His grace through the redemption that is in Christ Jesus. At the cross He declared His righteousness, that He might be just, and the justifier of him which believeth in Jesus. So boasting is excluded. Salvation is God’s gift, not wages that we earn.','Romans 3:21-28; Romans 4:4-5; Ephesians 2:8-9; Titus 3:5');
INSERT INTO gospel_standard_point VALUES(3,2,'Faith rests on the gospel of Christ','Saving faith does not trust in our own goodness, church or sincerity. It takes God at His word about His Son: Christ died for our sins according to the scriptures, was buried, and rose again the third day. Faith cometh by hearing that word.','1 Corinthians 15:1-4; Romans 4:25; Romans 10:17');
INSERT INTO gospel_standard_point VALUES(3,3,'Receive Christ by believing on Him','Come to Him as a sinner and trust Him alone to save you. As many as receive Him, even them that believe on His name, become the sons of God. A prayer can express this faith, but saying certain words does not save anyone apart from trusting Christ.','John 1:12; John 3:16; Acts 16:30-31; Romans 10:9-13');
INSERT INTO gospel_standard_point VALUES(3,4,'Saved, kept and called to be holy','Good works do not buy salvation. They follow it, for we are created in Christ Jesus unto good works. Christ gives His sheep eternal life, and they shall never perish. The God who saves them calls them to be holy, because He is holy.','Ephesians 2:10; John 10:27-29');

-- Drawing 22 was a second, older "three requirements" chart on the Five Things page. It keeps its rows and its
-- theology links, takes a title of its own, and is no longer shown on Five Things.
UPDATE visual SET title='Righteousness, Justice and Eternal Life in Christ', payload=json_remove(json_set(payload,'$.title','Righteousness, Justice and Eternal Life in Christ'),'$.lesson') WHERE id=22;
DELETE FROM visual_link WHERE visual_id=22 AND kind='lesson';
