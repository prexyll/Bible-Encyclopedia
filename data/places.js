// Places for the Bible map. Positions are latitude and longitude. Coastlines are a simple drawing made by hand for this app.
// id | Bible or old name | name today | where | country or area today | lat | lon | sure, likely, debated, region
const PLACES = Object.fromEntries(`
eden1|Eden? Possible place 1|Al-Qurnah|where the Tigris and Euphrates meet, near Basra|Iraq|30.95|47.4|debated
eden2|Eden? Possible place 2|Lake Van area|highlands where the Tigris and Euphrates begin|Turkey and Armenia|39|41.8|debated
arkmade|Ark built? Old tradition|Tell Fara (Shuruppak)|the Bible does not name the place|Iraq|31.78|45.51|debated
judi|Ark landing? Mount Judi|Cudi Dagi|an older tradition, near Sirnak|Turkey|37.37|42.34|debated
durupinar|Durupinar site|boat-shaped hill near Dogubayazit|geologists say it is natural rock|Turkey|39.44|44.23|debated
ararat|Mountains of Ararat|Mount Ararat area|the Bible names the mountains, not one peak|Turkey|39.7|44.3|debated
babel|Babel|Babylon ruins|near Hillah|Iraq|32.54|44.42|likely
babylon|Babylon|Babylon ruins|near Hillah|Iraq|32.54|44.42|sure
ur|Ur of the Chaldees|Tell el-Muqayyar|near Nasiriyah|Iraq|30.96|46.1|likely
haran|Haran|Harran|near Sanliurfa|Turkey|36.86|39.03|sure
shechem|Shechem|Nablus|Tell Balata|West Bank|32.21|35.28|sure
sychar|Sychar, Jacob’s well|Nablus|near Tell Balata|West Bank|32.21|35.285|likely
bethel|Bethel|Beitin|near Ramallah|West Bank|31.93|35.24|likely
hebron|Hebron|Hebron|Al-Khalil|West Bank|31.53|35.1|sure
beersheba|Beersheba|Beersheba|Tel Sheva|Israel|31.245|34.84|sure
moriah|Mount Moriah|Temple Mount|Jerusalem|Jerusalem|31.778|35.235|likely
sodom|Sodom? Possible place|Bab edh-Dhra|others say Tall el-Hammam, north of the Dead Sea|Jordan|31.25|35.53|debated
peniel|Peniel, by the Jabbok|Zarqa River|the exact place is not known|Jordan|32.19|35.7|debated
dothan|Dothan|Tel Dothan|near Jenin|West Bank|32.41|35.24|sure
goshen|Goshen|Eastern Nile Delta|near Faqus|Egypt|30.75|31.85|likely
rameses|Rameses|Qantir|near Faqus|Egypt|30.8|31.83|likely
memphis|Egypt (Memphis, Noph)|Mit Rahina|near Cairo|Egypt|29.85|31.25|likely
midian|Midian|Al-Bad’|north-west|Saudi Arabia|28.47|35.02|likely
redsea|Red Sea crossing?|Gulf of Suez area|others say the lakes north of it, or the Gulf of Aqaba|Egypt|29.85|32.55|debated
sinai|Mount Sinai?|Jebel Musa|the old tradition. Others say Jebel al-Lawz in Saudi Arabia|Egypt|28.54|33.97|debated
kadesh|Kadesh-barnea|Ain el-Qudeirat|Sinai|Egypt|30.65|34.42|likely
punon|Punon|Faynan|south of the Dead Sea|Jordan|30.63|35.49|likely
nebo|Mount Nebo|Mount Nebo|near Madaba|Jordan|31.77|35.73|likely
jericho|Jericho|Jericho|Tell es-Sultan|West Bank|31.87|35.44|sure
shiloh|Shiloh|Khirbet Seilun|north of Ramallah|West Bank|32.055|35.29|sure
tabor|Mount Tabor|Mount Tabor|near Nazareth|Israel|32.69|35.39|sure
harod|Well of Harod|Ma’ayan Harod|below Mount Gilboa|Israel|32.55|35.36|likely
gaza|Gaza|Gaza City||Gaza Strip|31.5|34.46|sure
moab|Moab|Karak area|east of the Dead Sea|Jordan|31.18|35.7|region
bethlehem|Bethlehem|Bethlehem|south of Jerusalem|West Bank|31.705|35.2|sure
ramah|Ramah|Er-Ram|others say Nabi Samwil|West Bank|31.853|35.233|debated
elah|Valley of Elah|HaEla Valley|near Beit Shemesh|Israel|31.69|34.96|sure
jerusalem|Jerusalem|Jerusalem||Jerusalem|31.777|35.235|sure
tyre|Tyre|Tyre (Sour)||Lebanon|33.27|35.2|sure
sidon|Sidon|Sidon (Saida)||Lebanon|33.56|35.37|sure
dan|Dan|Tel Dan|far north|Israel|33.25|35.65|sure
carmel|Mount Carmel|Mount Carmel|near Haifa|Israel|32.67|35.09|sure
samaria|Samaria|Sebastia|near Nablus|West Bank|32.276|35.19|sure
nineveh|Nineveh|Mosul|ruins beside the city|Iraq|36.36|43.15|sure
damascus|Damascus|Damascus||Syria|33.51|36.3|sure
joppa|Joppa|Jaffa|Tel Aviv|Israel|32.05|34.75|sure
lachish|Lachish|Tel Lachish|near Kiryat Gat|Israel|31.565|34.85|sure
chebar|River Chebar|Nuffar (Nippur) area|south of Baghdad|Iraq|32.13|45.23|likely
susa|Shushan (Susa)|Shush||Iran|32.19|48.25|sure
nazareth|Nazareth|Nazareth||Israel|32.7|35.3|sure
capernaum|Capernaum|Kfar Nahum|Tell Hum, by the Sea of Galilee|Israel|32.88|35.575|sure
cana|Cana|Khirbet Qana|others say Kafr Kanna|Israel|32.82|35.3|likely
jordan|Jordan River, baptism of Jesus|Al-Maghtas|and Qasr al-Yahud, near Jericho|Jordan and West Bank|31.837|35.55|debated
bethany|Bethany|Al-Eizariya|beside Jerusalem|West Bank|31.771|35.261|sure
hermon|Caesarea Philippi|Banias|below Mount Hermon|Golan Heights|33.25|35.69|sure
golgotha|Golgotha (Calvary)|Church of the Holy Sepulchre|others say the Garden Tomb hill|Jerusalem|31.7785|35.2296|likely
olivet|Mount of Olives|Mount of Olives|east of the old city|Jerusalem|31.779|35.246|sure
antioch|Antioch|Antakya||Turkey|36.2|36.16|sure
tarsus|Tarsus|Tarsus||Turkey|36.92|34.9|sure
salamis|Salamis|near Famagusta||Cyprus|35.18|33.9|sure
paphos|Paphos|Paphos||Cyprus|34.76|32.41|sure
perga|Perga|Perge|near Antalya|Turkey|36.96|30.85|sure
pisidia|Antioch in Pisidia|Yalvac||Turkey|38.31|31.19|sure
iconium|Iconium|Konya||Turkey|37.87|32.49|sure
lystra|Lystra|Hatunsaray|near Konya|Turkey|37.6|32.35|likely
derbe|Derbe|Kerti Hoyuk|near Karaman|Turkey|37.35|33.36|likely
troas|Troas|Dalyan|near Ezine|Turkey|39.75|26.16|sure
philippi|Philippi|Filippoi|near Kavala|Greece|41.01|24.29|sure
thessalonica|Thessalonica|Thessaloniki||Greece|40.64|22.94|sure
berea|Berea|Veria||Greece|40.52|22.2|sure
athens|Athens|Athens||Greece|37.97|23.73|sure
corinth|Corinth|Archaia Korinthos|beside modern Corinth|Greece|37.91|22.88|sure
ephesus|Ephesus|Selcuk||Turkey|37.94|27.34|sure
miletus|Miletus|Balat|near Didim|Turkey|37.53|27.28|sure
caesarea|Caesarea|Caesarea||Israel|32.5|34.89|sure
ptolemais|Ptolemais|Akko||Israel|32.93|35.07|sure
myra|Myra|Demre||Turkey|36.24|29.98|sure
fairhavens|Fair Havens|Kaloi Limenes|Crete|Greece|34.93|24.8|sure
melita|Melita|Malta|St Paul’s Bay|Malta|35.95|14.4|likely
syracuse|Syracuse|Syracuse|Sicily|Italy|37.06|15.29|sure
rhegium|Rhegium|Reggio Calabria||Italy|38.11|15.65|sure
puteoli|Puteoli|Pozzuoli|near Naples|Italy|40.82|14.12|sure
rome|Rome|Rome||Italy|41.89|12.49|sure
patmos|Patmos|Patmos|island|Greece|37.32|26.54|sure
smyrna|Smyrna|Izmir||Turkey|38.42|27.14|sure
pergamos|Pergamos|Bergama||Turkey|39.12|27.18|sure
thyatira|Thyatira|Akhisar||Turkey|38.92|27.84|sure
sardis|Sardis|Sart||Turkey|38.49|28.04|sure
philadelphia|Philadelphia|Alasehir||Turkey|38.35|28.52|sure
laodicea|Laodicea|near Denizli||Turkey|37.84|29.11|sure
megiddo|Armageddon (Megiddo)|Tel Megiddo|Jezreel Valley|Israel|32.585|35.185|likely
Eden|Eden?|place not known|see the Eden map|Iraq or Turkey|31|47.4|debated
Giza|Giza|Giza|near Cairo|Egypt|29.98|31.13|sure
Canaan|Canaan|Israel, West Bank, Gaza and Lebanon area||region|32.2|35.2|region
Egypt|Egypt|Egypt||Egypt|29.85|31.25|region
India|India|North India|and Pakistan|India|25.5|80|region
Thebes|Thebes (No)|Luxor||Egypt|25.7|32.64|sure
Israel|Israel|Israel and West Bank||region|32.2|35.2|region
Olympia|Olympia|Archaia Olympia||Greece|37.64|21.63|sure
Lumbini|Lumbini|Lumbini||Nepal|27.47|83.28|sure
Sarnath|Sarnath|Sarnath|near Varanasi|India|25.38|83.02|sure
Marathon|Marathon|Marathonas||Greece|38.15|23.96|sure
Alexandria|Alexandria|Alexandria||Egypt|31.2|29.92|sure
Modein|Modein|Modi’in area|near Lod|Israel|31.93|34.99|likely
Sri Lanka|Ceylon|Sri Lanka||Sri Lanka|7.46|80.62|region
Galilee|Galilee|Galilee||Israel|32.8|35.4|region
China|China|Luoyang area||China|34.62|112.45|region
Masada|Masada|Masada|by the Dead Sea|Israel|31.316|35.354|sure
Judea|Judea|Israel and West Bank||region|31.6|35|region
Phrygia|Phrygia|Usak area|west|Turkey|38.6|29.6|region
Lyons|Lugdunum|Lyon||France|45.76|4.83|sure
Carthage|Carthage|Tunis||Tunisia|36.85|10.33|sure
Roman Empire|Roman Empire|lands around the Mediterranean||region|41.89|12.49|region
Milan|Mediolanum|Milan||Italy|45.46|9.19|sure
Nicaea|Nicaea|Iznik||Turkey|40.43|29.72|sure
Hippo|Hippo|Annaba||Algeria|36.88|7.75|sure
Constantinople|Constantinople|Istanbul||Turkey|41.01|28.98|sure
Mecca|Mecca|Mecca||Saudi Arabia|21.42|39.83|sure
Medina|Yathrib (Medina)|Medina||Saudi Arabia|24.47|39.61|sure
Karbala|Karbala|Karbala||Iraq|32.62|44.03|sure
Armenia|Armenia|Armenia and east Turkey||region|39.8|41.5|region
Tours|Tours|Tours and Poitiers||France|47.1|0.6|sure
Cairo|Cairo|Cairo||Egypt|30.04|31.24|sure
Saint-Gilles|Saint-Gilles|Saint-Gilles|near Nimes|France|43.68|4.43|sure
Verona|Verona|Verona||Italy|45.44|10.99|sure
Beziers|Beziers|Beziers||France|43.34|3.22|sure
Montsegur|Montsegur|Montsegur|Pyrenees|France|42.88|1.83|sure
England|England|England||United Kingdom|52.2|-1|region
Constance|Constance|Konstanz||Germany|47.66|9.18|sure
Mainz|Mainz|Mainz||Germany|50|8.27|sure
Basel|Basel|Basel||Switzerland|47.56|7.59|sure
Wittenberg|Wittenberg|Wittenberg||Germany|51.87|12.65|sure
Zurich|Zurich|Zurich||Switzerland|47.37|8.54|sure
Worms|Worms|Worms||Germany|49.63|8.36|sure
Schleitheim|Schleitheim|Schleitheim||Switzerland|47.75|8.48|sure
Vienna|Vienna|Vienna||Austria|48.21|16.37|sure
Speyer|Speyer|Speyer||Germany|49.32|8.44|sure
Vilvoorde|Vilvoorde|Vilvoorde|near Brussels|Belgium|50.93|4.43|sure
Antwerp|Antwerp|Antwerp||Belgium|51.22|4.4|sure
Trent|Trent|Trento||Italy|46.07|11.12|sure
Merindol|Merindol|Merindol|Luberon|France|43.75|5.2|sure
Geneva|Geneva|Geneva||Switzerland|46.2|6.14|sure
London|London|London||United Kingdom|51.51|-.12|sure
Asperen|Asperen|Asperen||Netherlands|51.88|5.1|sure
Amsterdam|Amsterdam|Amsterdam||Netherlands|52.37|4.9|sure
Leiden|Leiden|Leiden||Netherlands|52.16|4.49|sure
Providence|Providence|Providence|Rhode Island|United States|41.82|-71.41|sure
Boston|Boston|Boston|Massachusetts|United States|42.36|-71.06|sure
Piedmont|Piedmont valleys|Torre Pellice|near Turin|Italy|44.82|7.22|sure
New York|New York|New York||United States|40.71|-74|sure
Portland|Portland|Portland|Maine|United States|43.66|-70.26|sure
New Bedford|New Bedford|New Bedford|Massachusetts|United States|41.64|-70.93|sure
Battle Creek|Battle Creek|Battle Creek|Michigan|United States|42.32|-85.18|sure
Pittsburgh|Pittsburgh|Pittsburgh|Pennsylvania|United States|40.44|-80|sure
Chicago|Chicago|Chicago|Illinois|United States|41.88|-87.63|sure
Topeka|Topeka|Topeka|Kansas|United States|39.05|-95.68|sure
Philippines|Philippines|Philippines||Philippines|12.5|122|region
Los Angeles|Los Angeles|Los Angeles|California|United States|34.05|-118.24|sure
Europe|Europe|Europe||region|50|10|region
Hot Springs|Hot Springs|Hot Springs|Arkansas|United States|34.5|-93.06|sure
St. Louis|St. Louis|St. Louis|Missouri|United States|38.63|-90.2|sure
Columbus|Columbus|Columbus|Ohio|United States|39.96|-83|sure
Texas|Texas|Texas||United States|31.5|-98|region
Qumran|Qumran|Khirbet Qumran|by the Dead Sea|West Bank|31.741|35.459|sure
Tel Aviv|Tel Aviv|Tel Aviv||Israel|32.08|34.78|sure
Van Nuys|Van Nuys|Los Angeles|California|United States|34.19|-118.45|sure
gozan|Gozan|Tell Halaf|near Ras al-Ayn|Syria|36.827|40.04|likely
media|Cities of the Medes|Hamadan area||Iran|34.807|48.516|region
succoth|Succoth|Tell el-Maskhuta|near Ismailia|Egypt|30.553|32.099|debated
crossing|Jordan crossing, opposite Jericho|Jordan River near Jericho||Jordan and West Bank|31.84|35.545|likely
seleucia|Seleucia|near Samandag|port of Antioch|Turkey|36.124|35.922|sure
samothrace|Samothracia|Samothraki|island|Greece|40.45|25.583|sure
neapolis|Neapolis|Kavala||Greece|40.935|24.415|sure
amphipolis|Amphipolis|Amphipoli||Greece|40.82|23.847|sure
apollonia|Apollonia|near Nea Apollonia||Greece|40.624|23.47|sure
assos|Assos|Behramkale||Turkey|39.49|26.337|sure
mitylene|Mitylene|Mytilene|Lesbos|Greece|39.11|26.547|sure
patara|Patara|near Gelemis||Turkey|36.26|29.314|sure
`.trim().split('\n').map(l => { const [id, n, now, near, land, lat, lon, sure] = l.split('|'); return [id, { id, n, now, near, land, lat: +lat, lon: +lon, sure }]; }));
// Place names in the history list that are the same as a Bible place above.
const PLACE_SAME = { Ararat: 'ararat', Babel: 'babel', Ur: 'ur', Babylon: 'babylon', Sinai: 'sinai', Jericho: 'jericho', Jerusalem: 'jerusalem', Shechem: 'shechem', 'Mount Carmel': 'carmel', Nineveh: 'nineveh', Rome: 'rome', Samaria: 'samaria', Susa: 'susa', Tyre: 'tyre', Corinth: 'corinth', Bethlehem: 'bethlehem', 'Jordan River': 'jordan', Damascus: 'damascus', Patmos: 'patmos', Smyrna: 'smyrna', Caesarea: 'caesarea', Thessalonica: 'thessalonica' };

// Part of the Bible story (1 to 16) | English title | Bisaya title | year | verses | places in order | 1 = a journey | text
const MAP_EVENTS = `
1|The garden of Eden|Ang tanaman sa Eden|Creation, about 4004 BC (disputed)|Genesis 2:8-14|eden1 eden2|0|No one knows where Eden was. Genesis names four rivers. Two are known today, the Tigris (Hiddekel) and the Euphrates. The Pishon and the Gihon are not known. Some look where the two rivers meet in the south, and some where they begin in the north. The Flood may have changed the land, so the garden cannot be found today.
2|Noah builds the ark|Gitukod ni Noe ang arka|before the Flood, about 2348 BC (disputed)|Genesis 6:14-22; Hebrews 11:7; 2 Peter 2:5|arkmade|0|The Bible does not say where Noah built the ark, and the Flood changed the earth, so no one can know. One place is shown only because old stories from Mesopotamia put their flood hero in the city of Shuruppak. Those stories are not Scripture.
2|The ark comes to rest|Mipundo ang arka|about 2348 BC (disputed)|Genesis 8:4; Genesis 8:18-20|ararat judi durupinar|0|After the Flood the ark rests on the mountains of Ararat. The Bible gives the name of an area, not of one mountain. Many people look at Mount Ararat. An older tradition says Mount Judi. No remains of the ark have been proved at any place.
2|The tower of Babel|Ang tore sa Babel|about 2242 BC (disputed)|Genesis 11:1-9|babel|0|People build a city and a tower in the land of Shinar. God mixes their languages and scatters them.
3|God calls Abraham|Gitawag sa Dios si Abraham|about 2091 BC|Genesis 11:31; Genesis 12:1-10|ur haran shechem bethel Egypt|1|Abram leaves Ur, stops in Haran, and comes to Canaan. Then a famine takes him to Egypt.
3|Sodom is destroyed|Gilaglag ang Sodoma|about 2067 BC|Genesis 19:24-25|hebron sodom|0|God judges Sodom with fire. Abraham sees the smoke from the hills near Hebron. Teachers do not agree on the place.
3|Abraham offers Isaac|Gihalad ni Abraham si Isaac|about 2050 BC|Genesis 22:1-14; 2 Chronicles 3:1|beersheba moriah|1|Abraham goes from Beersheba to the land of Moriah. God gives a ram in the place of Isaac. Solomon later builds the Temple on Mount Moriah.
3|Jacob goes to Haran and comes home|Si Jacob miadto sa Haran ug mibalik|about 1929 to 1909 BC|Genesis 28:10-19; Genesis 32:28-30|beersheba bethel haran peniel shechem|1|Jacob sees the ladder at Bethel, works in Haran for 20 years, and receives the name Israel at Peniel.
3|Joseph is sold into Egypt|Gibaligya si Jose ngadto sa Ehipto|about 1898 BC|Genesis 37:14-28; Genesis 41:41|hebron shechem dothan Egypt|1|His brothers sell him at Dothan. God makes him ruler in Egypt to save many lives.
3|Jacob's family moves to Egypt|Mibalhin sa Ehipto ang pamilya ni Jacob|about 1876 BC|Genesis 46:1-7; Genesis 47:27|hebron beersheba goshen|1|Seventy people go down to Egypt and live in Goshen.
4|Moses and the burning bush|Si Moises ug ang nagdilaab nga sapinit|about 1446 BC|Exodus 2:15; Exodus 3:1-10|Egypt midian sinai|1|Moses runs from Egypt to Midian. God calls him at the mountain of God.
4|The Exodus and the Red Sea|Ang Exodo ug ang Pulang Dagat|about 1446 BC|Exodus 12:37; Exodus 14:21-22|rameses succoth redsea|1|Israel leaves Rameses after the Passover. God opens the sea. The exact place of the crossing is debated.
5|The Ten Commandments at Sinai|Ang Napulo ka Sugo sa Sinai|about 1446 BC|Exodus 19:1-2; Exodus 20:1-17|redsea sinai|1|Israel camps at the mountain, and God gives the Law. The place of Mount Sinai is debated.
5|Forty years in the wilderness|Kap-atan ka tuig sa kamingawan|about 1446 to 1406 BC|Numbers 13:26; Numbers 21:8-9; Deuteronomy 34:1-5|sinai kadesh punon nebo|1|The spies go out from Kadesh. The brass serpent is lifted up near Punon. Moses sees the land from Mount Nebo and dies.
6|Jericho falls|Napukan ang Jerico|about 1406 BC|Joshua 3:17; Joshua 6:20|nebo crossing jericho|1|Israel crosses the Jordan and marches around Jericho. The walls fall.
6|Joshua calls the people to serve the LORD|Gitawag ni Josue ang katawhan|about 1380 BC|Joshua 18:1; Joshua 24:1; Joshua 24:15|shiloh shechem|1|The tabernacle stands at Shiloh. At Shechem Joshua says that he and his house will serve the LORD.
7|Deborah, Gideon and Samson|Si Debora, Gideon ug Samson|about 1380 to 1050 BC|Judges 4:6; Judges 7:1; Judges 16:21-30|tabor harod gaza|0|Barak gathers his army on Mount Tabor. Gideon's 300 men camp by the well of Harod. Samson dies in Gaza.
7|Ruth comes to Bethlehem|Si Ruth miabot sa Betlehem|about 1100 BC|Ruth 1:16-22; Ruth 4:13-17|moab bethlehem|1|Ruth leaves Moab with Naomi and marries Boaz. King David comes from their family.
8|David and Goliath|Si David ug Goliat|about 1020 BC|1 Samuel 17:2; 1 Samuel 17:45-50|bethlehem elah|1|Young David comes from Bethlehem and defeats Goliath in the Valley of Elah.
8|David takes Jerusalem|Giilog ni David ang Jerusalem|about 1003 BC|2 Samuel 5:3-9|hebron jerusalem|1|David rules first in Hebron for seven years, and then in Jerusalem.
8|Solomon builds the Temple|Gitukod ni Solomon ang Templo|about 966 BC|1 Kings 5:8-9; 1 Kings 6:1|tyre joppa jerusalem|1|Hiram of Tyre sends cedar wood by sea to Joppa. The Temple is built in Jerusalem.
9|The kingdom divides|Nabahin ang gingharian|about 931 BC|1 Kings 12:16-29|shechem bethel dan jerusalem|0|The northern tribes leave the house of David at Shechem. Jeroboam sets golden calves in Bethel and Dan.
9|Elijah on Mount Carmel|Si Elias sa Bukid sa Carmelo|about 870 BC|1 Kings 18:20-39|carmel|0|Fire falls from heaven, and the people say that the LORD is God.
9|Jonah goes to Nineveh|Si Jonas miadto sa Ninive|about 760 BC|Jonah 1:3; Jonah 3:1-10|joppa nineveh|1|Jonah runs away from Joppa by ship. Later he preaches in Nineveh, and the city repents.
9|Assyria takes Israel away|Gibihag sa Asiria ang Israel|722 BC|2 Kings 17:6|samaria gozan media|1|Samaria falls. Assyria carries the people of the northern kingdom to Halah, to Gozan and to the cities of the Medes.
9|God saves Jerusalem from Assyria|Giluwas sa Dios ang Jerusalem|701 BC|2 Kings 18:13-17; 2 Kings 19:35-36|lachish jerusalem nineveh|1|Sennacherib takes Lachish and threatens Jerusalem. The angel of the LORD strikes his army, and he goes home.
10|Judah is taken to Babylon|Gibihag ang Juda ngadto sa Babilonia|605 to 586 BC|2 Kings 25:8-11; Daniel 1:1-6|jerusalem babylon|1|Daniel goes in the first group. In 586 BC the city and the Temple are burned.
10|Ezekiel by the river Chebar|Si Ezequiel sa suba sa Chebar|about 593 BC|Ezekiel 1:1-3|chebar|0|Ezekiel sees visions of God among the captives.
10|Daniel in Babylon|Si Daniel sa Babilonia|605 to 536 BC|Daniel 2:31-45; Daniel 5:30-31; Daniel 6:22|babylon|0|Daniel explains the great statue. Babylon falls to Persia in one night. God keeps Daniel safe from the lions.
11|The Jews return home|Mipauli ang mga Judio|538 BC|Ezra 1:1-3; Ezra 6:15|babylon jerusalem|1|Cyrus of Persia lets them go home. The second Temple is finished in 516 BC.
11|Esther saves her people|Giluwas ni Ester ang iyang katawhan|about 479 to 473 BC|Esther 2:17; Esther 8:5-8|susa|0|Esther is queen in the palace at Shushan.
11|Nehemiah rebuilds the wall|Gitukod pag-usab ni Nehemias ang paril|about 444 BC|Nehemiah 1:1; Nehemiah 6:15|susa jerusalem|1|Nehemiah leaves the king's palace and builds the wall in 52 days.
13|Jesus is born in Bethlehem|Natawo si Jesus sa Betlehem|about 4 BC|Luke 2:1-7; Micah 5:2|nazareth bethlehem|1|Joseph and Mary go from Nazareth to Bethlehem for the enrolment.
13|The family flees to Egypt|Mikalagiw ngadto sa Ehipto|about 4 BC|Matthew 2:13-23|bethlehem Egypt nazareth|1|They escape from Herod, and later live in Nazareth. The Bible does not name the place in Egypt.
13|The boy Jesus goes to the Temple|Ang batang Jesus miadto sa Templo|about AD 9|Luke 2:41-51|nazareth jerusalem nazareth|1|Every year Joseph and Mary go from Nazareth in Galilee to Jerusalem for the Passover. When Jesus is twelve, He stays behind, and they find Him in the Temple after three days.
13|Jesus is baptized|Gibawtismohan si Jesus|about AD 27 to 29|Matthew 3:13-17|nazareth jordan|1|John baptizes Him in the Jordan. The Spirit comes down, and the Father speaks.
13|Jesus teaches in Galilee|Si Jesus nagtudlo sa Galilea|about AD 29 to 32|Matthew 4:13; John 2:11; Matthew 16:13-18|cana capernaum hermon|0|First miracle at Cana. Capernaum is His own city. Near Caesarea Philippi He says that He will build His church.
13|Jesus at Jacob's well|Si Jesus sa atabay ni Jacob|about AD 30|John 4:5-14|sychar|0|He offers living water to a woman of Samaria.
13|Lazarus is raised|Gibanhaw si Lazaro|about AD 33|John 11:1; John 11:43-44|bethany|0|Jesus calls Lazarus out of the grave at Bethany, near Jerusalem.
13|The Cross and the empty tomb|Ang Krus ug ang lubnganan nga walay sulod|AD 33 (others say AD 30)|John 19:17-30; Matthew 28:6|golgotha|0|Jesus dies for our sins and rises again the third day. The place was near the city, outside the gate (John 19:20; Hebrews 13:12).
13|Jesus goes up to heaven|Misaka si Jesus sa langit|AD 33 (others say AD 30)|Acts 1:9-12|olivet|0|He goes up from the Mount of Olives, and He will come back in the same way.
14|Pentecost|Pentekostes|AD 33 (others say AD 30)|Acts 2:1-11; Acts 2:41|jerusalem|0|The Holy Spirit comes. About three thousand people believe and are baptized.
14|Saul meets Christ|Nahibalag ni Saulo si Kristo|about AD 34|Acts 9:1-6|jerusalem damascus|1|On the road to Damascus, Saul the enemy becomes Paul the preacher.
14|Peter preaches to Cornelius|Si Pedro nagwali kang Cornelio|about AD 40|Acts 10:5-6; Acts 10:44-48|joppa caesarea|1|The gospel comes to the house of a Roman soldier.
14|Paul's first journey|Unang panaw ni Pablo|about AD 46 to 48|Acts 13:1-14; Acts 14:1-26|antioch seleucia salamis paphos perga pisidia iconium lystra derbe|1|The church at Antioch sends out Paul and Barnabas. They return by the same cities.
14|Paul's second journey|Ikaduhang panaw ni Pablo|about AD 49 to 52|Acts 15:40-41; Acts 16:1; Acts 16:9-12; Acts 17:1-15; Acts 18:1-22|antioch derbe lystra troas samothrace neapolis philippi amphipolis apollonia thessalonica berea athens corinth ephesus caesarea antioch|1|In a vision at Troas a man of Macedonia calls for help, and the gospel goes to Europe.
14|Paul's third journey|Ikatulong panaw ni Pablo|about AD 53 to 57|Acts 18:23; Acts 19:1-10; Acts 20:1-17; Acts 21:1-17|antioch ephesus philippi corinth troas assos mitylene miletus patara tyre ptolemais caesarea jerusalem|1|Paul teaches in Ephesus for more than two years, and then goes to Jerusalem.
14|Paul goes to Rome|Si Pablo paingon sa Roma|about AD 59 to 60|Acts 27:1-44; Acts 28:1-16|caesarea sidon myra fairhavens melita syracuse rhegium puteoli rome|1|The ship is lost in a storm at Melita, but every person lives.
14|John on Patmos|Si Juan sa Patmos|about AD 95|Revelation 1:9-11|patmos|0|Jesus shows John the things that must come to pass.
15|The seven churches|Ang pito ka iglesia|about AD 95|Revelation 1:11; Revelation 2:1; Revelation 3:22|ephesus smyrna pergamos thyatira sardis philadelphia laodicea|1|Christ sends a letter to each church. A messenger could visit them in this order.
15|Israel is a nation again|Nasod na usab ang Israel|AD 1948|Ezekiel 37:21|Tel~Aviv|0|Independence is declared in Tel Aviv. Dispensational teachers connect it with Ezekiel 36 and 37.
16|The Rapture|Ang Rapture|no date given|1 Thessalonians 4:16-17||0|Christ calls His church from all the earth. It is not at one place on the map.
16|The Tribulation|Ang Kagul-anan|no date given|Daniel 9:27; Matthew 24:15-21|jerusalem|0|The Bible points to the holy place in Jerusalem. The trouble comes on the whole world (Revelation 3:10).
16|Armageddon|Armagedon|no date given|Revelation 16:14-16|megiddo jerusalem|0|The armies gather at a place called Armageddon. Many join this name to Megiddo.
16|Christ returns|Mobalik si Kristo|no date given|Zechariah 14:3-4; Revelation 19:11-16|olivet|0|His feet will stand on the Mount of Olives.
16|Christ reigns 1,000 years|Maghari si Kristo sulod sa 1,000 ka tuig|no date given|Isaiah 2:2-4; Zechariah 14:16; Revelation 20:4|jerusalem|0|He rules the nations from Jerusalem.
16|The New Jerusalem|Ang Bag-ong Jerusalem|no date given|Revelation 21:1-4||0|The holy city comes down from God to a new earth. It is not on today's map.
`.trim().split('\n').map(l => { const [g, t, c, y, r, p, j, x] = l.split('|'); return { g: g - 1, t, c, y, r, p: p.split(' ').filter(Boolean).map(s => s.replace('~', ' ')), j: j === '1', x }; });

// Simple coastlines drawn by hand: longitude,latitude pairs. They are not for travel or measuring.
const COAST = (() => {
  const P = s => s.trim().split(/\s+/).map(q => q.split(',').map(Number));
  return {
    land: [
      `32.3,31.25 33,31.15 33.8,31.12 34.25,31.32 34.45,31.55 34.55,31.7 34.67,31.9 34.76,32.08 34.83,32.3 34.89,32.5 34.92,32.68 34.95,32.81 35,32.84 35.02,32.81 35.06,32.84 35.07,32.93 35.11,33.09 35.19,33.27 35.25,33.4 35.37,33.57 35.47,33.8 35.5,33.92 35.64,34.12 35.68,34.32 35.83,34.45 35.97,34.6 35.87,34.9 35.93,35.2 35.75,35.5 35.78,35.85 35.95,36.05 35.8,36.3 36.17,36.6 35.95,36.9 35.55,36.58 35.3,36.6 34.9,36.75 34.6,36.75 34,36.25 33.7,36.15 33,36.08 32.8,36.03 32.3,36.2 31.95,36.55 31,36.85 30.65,36.87 30.55,36.45 30.4,36.25 29.7,36.15 29.15,36.35 29.05,36.65 28.6,36.75 28.2,36.65 27.45,36.68 27.35,36.95 28.2,37.03 27.3,37.12 27.2,37.4 27.25,37.75 27.1,38 26.3,38.2 26.4,38.65 27.05,38.43 26.8,38.8 26.9,39.1 26.65,39.3 26.9,39.55 26.1,39.47 26.18,39.98 26.7,40.4 27.5,40.35 28,40.45 28.9,40.4 29,40.65 29.9,40.74 29.03,40.98 28.96,41 28,41 27.5,40.97 26.85,40.6 26.2,40.1 26.75,40.63 26,40.75 25.1,40.95 24.4,40.9 23.85,40.7 24.35,40.18 23.75,40.3 23.98,39.97 23.4,40.2 23.45,39.95 22.9,40.4 22.93,40.62 22.6,40.45 22.65,39.95 23.3,39.2 22.95,39.3 22.75,38.88 23.3,38.63 23.65,38.35 24.05,38.15 24.05,37.65 23.6,37.95 23,37.93 23.2,37.6 23.45,37.4 22.75,37.55 23,36.9 23.1,36.45 22.75,36.72 22.5,36.4 22.1,36.95 21.9,36.75 21.65,36.85 21.6,37.3 21.15,37.85 21.7,38.2 22.4,38.15 22.85,37.97 22.9,38.15 22.4,38.35 21.6,38.35 21.1,38.35 20.75,38.95 20.1,39.5 19.9,40 19.35,40.4 19.45,41.4 19.3,41.9 18.5,42.45 17,43 16,43.5 15.2,44.2 14.9,45.1 14.3,45.3 13.9,44.8 13.5,45.45 13.7,45.65 13.1,45.65 12.3,45.3 12.5,44.9 12.3,44.3 13.5,43.6 14.1,42.5 15,42.05 16.1,41.9 15.95,41.5 17,41.05 18,40.6 18.5,40.15 18.35,39.8 17.9,40.25 17.1,40.5 16.6,39.95 17.1,39.4 16.6,38.8 16.55,38.4 16.05,37.95 15.65,38 15.85,38.6 16.2,38.9 15.7,39.95 14.95,40.2 14.5,40.65 14.1,40.8 13,41.25 12.2,41.8 11.1,42.4 10.5,43 10.2,43.9 8.9,44.4 8.2,43.95 7.4,43.7 6.2,43.1 5,43.35 4,43.5 3.1,43.1 3.2,42.3 2.1,41.35 .8,40.8 -.3,39.5 .2,38.75 -.7,37.7 -2,36.8 -4.4,36.7 -5.4,36.1 -6.2,36.5 -7,37.2 -8.9,37 -8.8,38.4 -9.45,38.75 -8.8,40.5 -8.9,42 -9.2,43.1 -8,43.75 -4,43.45 -1.7,43.4 -1.2,44.6 -1.2,46 -2.5,47.3 -4.6,47.9 -4.7,48.5 -3,48.8 -1.5,48.65 -1.8,49.7 -1.2,49.4 .2,49.6 1.6,50.6 2.5,51.1 4,51.9 4.8,53 6.5,53.5 8.5,53.7 8.2,55.5 8.2,57 10.6,57.7 10.3,56.3 9.8,55 10.9,54.2 12.5,54.4 14.3,53.9 18.5,54.8 19.8,54.4 21.1,55.6 21.5,57.5 24,57.1 23.6,59 28,59.6 30,59.9 25,60.2 22.5,60.3 21.3,61.5 25,65 22,65.7 17.5,62.5 18.8,60 16.5,57 14.3,55.5 12.8,56 11.2,59 8,58 5.3,59 5,62 12,66 20,70 28,71 40,67.5 33,66.7 40,64.5 44,66.5 44,68.3 60,69 70,73 80,73 105,77.5 113,74 140,73 160,70 180,69 178,64.5 163,60 162,56 157,51 155.5,57 160,60.5 143,59.3 135,54.7 141,53 140,48.5 135,43.3 130.5,42.3 127.5,39.8 129.4,37 129,35.2 126.5,34.4 126.5,37.5 125,39.5 121.5,39 121.5,40.8 118,39 119,37.3 122.5,37 119.3,35 121.8,31.5 121.5,28.5 118.5,24.6 114,22.3 110.5,21 108,21.6 106,19 109,13 109,11.5 106.7,9 105,8.7 105,10.4 102.5,12 100.9,13.4 99.3,9.5 103.4,4 104,1.4 101,2.8 100.3,6 98.3,8.5 98.5,12 97.6,16.5 95.4,15.8 94.4,17 92,21.5 90,22 87,21.3 85,19.5 82.3,16.6 80.2,15.5 80.3,13 79.8,10.3 78,8.4 77.5,8 76.3,10 74.8,13 73,17.5 72.8,20 72.7,21.5 70.5,20.9 69,22.3 70,23 67.5,23.9 66.7,25.2 61.6,25.1 57.3,25.7 56.8,27.1 54.5,26.6 51.5,27.9 50.8,29.2 50,30.1 48.9,30.3 48.5,29.95 47.95,29.9 48.1,29.3 48.6,28.2 50.1,26.7 50.2,25.7 50.8,24.8 50.8,25.6 51.2,26.1 51.6,25.2 51.4,24.5 51.8,24 54.3,24.3 56.2,26.1 56.4,24.8 58.6,23.6 59.8,22.5 57.8,20.2 57.7,19 55.3,17.3 52.2,15.6 48.7,14 45,12.8 43.5,12.65 43.2,13.3 42.8,15 42.7,16.5 41.2,18.9 39.1,21.3 38.9,22.5 37.2,24.8 36.3,26 35.4,27.4 34.6,28.05 34.75,28.6 34.97,29.5 34.88,29.45 34.65,28.9 34.45,28.2 34.25,27.75 33.6,28.2 33.2,28.6 32.75,29.4 32.58,29.95 32.35,29.6 32.7,28.95 33.5,27.9 34,26.5 35.6,23.9 37.2,21 37.3,19.5 38.5,18 40,15 43,12.7 43.3,11.5 47,11.1 51.2,11.8 49,7 46,2.4 41.5,-1.8 39,-6.5 40.6,-10.7 40,-16 34.8,-20 35.5,-24 32.8,-26 32.6,-28 28.5,-32.8 25.7,-34 20,-34.8 18.4,-34 16.5,-28.6 14.5,-22.6 11.8,-17.5 13.7,-10.7 12.2,-6 9,-1 9.4,1 9.7,3.5 8.7,4.5 6,4.3 4.3,6.3 1,5.8 -4,5.2 -7.6,4.4 -11,6.8 -13.3,9 -16.7,12.4 -17.4,14.7 -16.5,19.5 -16.2,23 -13,27.7 -9.8,29.7 -9.8,31.4 -6.8,34 -5.9,35.8 -5.3,35.4 -2.2,35.1 -1,35.8 3,36.8 8,36.9 10.2,37.2 11.1,36.9 10.6,35.8 10.8,34.7 10.1,34 11,33.2 13.2,32.9 15.4,32.3 17.8,30.9 19,30.3 20,31 20.1,32.2 21.7,32.9 23.2,32.2 25.1,31.6 27.3,31.3 29,30.85 29.9,31.2 30.4,31.45 31,31.6 31.8,31.5`,
      '32.3,35.05 32.9,35.2 32.95,35.4 33.6,35.35 34.55,35.7 33.95,35.3 34.05,35 33.6,34.8 33,34.6 32.4,34.75', '23.55,35.5 24.1,35.55 25,35.4 25.75,35.3 26.3,35.2 26,35 24.75,34.95 23.6,35.25', '27.75,35.95 28.2,36.45 28.1,36.05', '12.45,37.9 13.3,38.2 15.6,38.27 15.1,37.45 15.32,37.1 15.1,36.7 14.3,36.95', '8.2,39 8.2,40.9 9.2,41.2 9.8,40.5 9.6,39.2 8.9,38.95', '8.6,42.4 9.4,43 9.5,42.1 9.2,41.4', '14.2,36.02 14.4,35.98 14.57,35.85 14.35,35.84', '26.5,37.37 26.6,37.37 26.57,37.27 26.5,37.29', '26.6,37.75 27.05,37.75 26.9,37.65', '25.9,38.55 26.15,38.45 26,38.2', '25.85,39.25 26.3,39.38 26.6,39.05 26.15,39', '22.95,39 23.4,38.95 24.15,38.6 24.55,38 24.1,38.35 23.55,38.5', '26.95,36.9 27.35,36.9 27,36.75', '25.35,37.15 25.6,37.15 25.5,36.95',
      '-5.7,50.1 -3.5,50.3 1.3,51.1 .6,51.5 1.7,52.6 .2,53 -1.5,55 -2,56 -1.8,57.5 -4,57.7 -3.1,58.6 -5,58.6 -6.2,56.7 -4.8,54.8 -3,54.9 -3.1,53.4 -4.5,53.3 -4.1,52.4 -5.2,51.9 -3,51.4 -4.3,51.1', '-6.3,52.2 -6,53.5 -5.5,54.5 -7.3,55.3 -8.5,54.4 -10,54.2 -9.2,53.2 -10.3,52 -9,51.5', '-24,65.5 -22,66.4 -16,66.5 -13.6,65 -18.7,63.4 -22.6,63.9',
      '79.9,9.7 81.2,8.6 81.8,7 80.6,6 79.9,6.8', '49.3,-12 50.4,-15.8 47,-25 43.7,-23.5 44.4,-16.3', '95.3,5.6 98,4.2 104,-1 106,-3 105.8,-5.8 102,-4', '109,1.5 111.5,2.5 117,7 119,5 117.5,1 116,-4 111,-3 109.2,-.4', '105.2,-6.8 108.5,-6.7 114.4,-7.7 114.5,-8.7 106,-7.4', '120,23 121.5,25.2 120.9,22', '108.7,19.2 110.8,20 110,18.3', '130,31.2 130,33.5 135.5,35.6 137,37 140,39.8 141.5,41.2 142,39.5 140.8,35.8 136,33.6', '140.2,41.5 141.8,45.4 145.5,43.3 143,42', '119.4,-.5 121,1.2 125,1.5 120.8,.5 121.5,-1 123,-4.5 119.5,-5.5', '131,-.8 138,-1.8 145.5,-4.5 150.5,-10.5 143,-9 138,-8.3',
      '120.3,16 120.6,18.5 122.2,18.4 121.6,15.8 124,13 123.8,12.6 121,13.7 120.2,14.7', '122,11.8 123.1,11.5 123,9.1 122.4,9.7 122,10.5', '123.4,9.5 124,11.2 123.9,10', '124.4,12.5 125.5,12.2 125.2,10.2 124.7,10.6', '122,7 123.5,8.6 125.5,9.8 126.5,7.5 125.5,5.7 124,7.5', '117.2,8.4 119.5,11.3 118.6,9.4', '120.3,13.4 121.4,13.2 121.1,12.3',
      '114,-22 122,-18 129,-14.9 136.8,-12 135.5,-15 140.8,-17.5 142.5,-10.8 146,-19 153,-25 150,-37 144,-38.5 138,-35.5 131,-31.5 124,-33 115,-34.3',
      '-168,65.6 -156,71.2 -128,70 -115,68 -95,68 -94,60 -82,55 -79,51.5 -77,57 -78,62.5 -70,61 -64.5,60 -56,52 -66,50 -60.5,46.5 -66,43.8 -70,43.5 -70.9,42.4 -70,41.8 -74,40.5 -75.5,37 -76,35 -81,31.5 -80.2,25.5 -81.7,25.6 -83,29.5 -90,29.2 -97.2,27.8 -97.6,22.5 -95,18.5 -91,18.6 -90,21.2 -87,21.2 -88.5,16 -83.5,15 -83.5,10.5 -79.5,9.5 -77,8.5 -71.5,12.3 -62,10.7 -51,4 -50,0 -35,-6 -39,-15 -41,-22 -48.5,-27 -54,-34.5 -58,-38.5 -65,-42 -66,-48 -69,-52.5 -74,-51 -73.5,-38 -70.3,-18.5 -76.3,-14 -81.2,-5 -80,1 -77.5,7 -80,7.5 -85.7,10 -95,16 -105.5,20.5 -112.5,30 -109.5,23 -115,28.5 -117.3,33 -120.6,34.6 -124.2,40.4 -124,47 -131,55 -140,60 -152,59.5 -164,54.8 -158,58.6 -165,62', '-55,60 -42,60 -22,70 -20,80 -35,83.5 -60,81.5 -68,76 -54,70', '-84.9,21.9 -80.5,23.1 -74.2,20.2 -77.7,19.9', '-74.4,18.4 -72.8,19.9 -68.4,18.6',
      , '25.69,40.45 25.70,40.43 25.59,40.40 25.53,40.42 25.47,40.46 25.44,40.48 25.52,40.51 25.55,40.52 25.66,40.50 25.69,40.48' // Samothrace, traced from Natural Earth
    ].map(P),
    water: ['29.1,41.2 31.3,41.3 33.3,42 35,42.05 36.3,41.3 38.3,40.95 40.5,41.05 41.6,41.6 41.5,42.7 39.5,43.7 37.5,44.7 36.6,45.2 35.3,45.1 33.6,44.4 32.5,45.4 33.6,46 31.5,46.6 30.2,45.8 29.6,45 28.6,44.3 28.1,43.4 27.9,42.7 27.5,42.4 28.1,41.6', '35,45.4 36.6,45.4 38,46.5 39.2,47.2 37,46.9 35,46.3', '49,37.4 51,36.7 53.9,36.9 53.9,39 53,40 54.7,41.5 52.8,41.5 52.5,42.7 50.3,44.5 53,45.3 53,46.9 51,47 49,46.3 47.5,45 47.5,43 48.6,41.8 49.5,40.6 50.4,40.3 49.3,39.3 48.9,38.4',
      '35.55,32.89 35.62,32.88 35.65,32.8 35.6,32.71 35.56,32.72 35.52,32.82', '35.54,31.76 35.59,31.6 35.57,31.4 35.52,31.27 35.48,31.06 35.39,31.08 35.39,31.3 35.46,31.55', '42.4,38.45 43,38.9 43.5,38.8 43.2,38.4 42.6,38.35', '45.1,38.1 45.6,38 45.8,37.3 45.4,37.2', '59,46 61,46 61,44 58.5,44', '31.8,.2 34,.3 34,-1 33,-2.5 31.8,-2', '-92,46.7 -88,48.8 -84.7,46.8 -88,46.8', '-88,42 -87.8,44.5 -85.5,46 -86.4,43 -87.3,41.7', '-84.5,45.9 -81,45.8 -82.2,43.2 -83.7,43.8', '-83.2,41.8 -79,42.9 -81,41.6'].map(P),
    rivers: [['Jordan', '35.63,33.25 35.61,33.08 35.62,32.89', 1], ['', '35.58,32.71 35.57,32.55 35.56,32.4 35.57,32.2 35.53,32 35.55,31.77', 1], ['Nile', '31.8,31.5 31.35,31 31.15,30.2 31.25,29.9 31.1,29.2 30.75,28.2 31.1,27.2 32,26.4 32.7,26.15 32.6,25.7 32.9,24.1 32.2,22.3 30.5,20.5 30.6,18.6 32,18.6 33.4,19.5 34,17.7 32.5,15.6 32.7,12 31.5,9 31.6,4 32.2,1'], ['', '30.4,31.45 30.8,30.7 31.15,30.2'], ['Euphrates', '40.5,39.8 39.4,39.5 38.8,38.9 38.4,37.8 38,36.8 38.1,36 39,35.9 40.2,35.3 41,34.4 42.4,34.1 43.3,33.4 44.3,32.7 44.6,32.2 45.3,31.6 46.2,31.05 47.4,31 48,30.5 48.5,29.95'], ['Tigris', '39.4,38.4 40.2,37.9 41.5,37.5 42.4,37 43.1,36.35 43.3,35.4 43.8,34.3 44.4,33.3 45.3,32.6 46,32.5 46.9,31.7 47.4,31'], ['Danube', '29.6,45.2 28,45.4 27,44 23,43.8 20.5,44.8 19,47.3 16.4,48.2 12,49 9,48'], ['Rhine', '4.2,51.9 6.9,51.2 7.6,50.4 8.3,50 8.4,49 7.6,47.6 9.4,47.6'], ['Tiber', '12.25,41.75 12.48,41.9 12.4,42.5 12.1,43.5'], ['Indus', '67.6,24 68.4,27 71,29.5 72,33 74,35'], ['Ganges', '90,22.5 88,24.5 83,25.3 80,26.8 78.2,30']].map(([n, p, big]) => ({ n, p: P(p), big })),
    // name, longitude, latitude, smallest and largest view (pixels per degree) where it shows
    seas: [['Mediterranean Sea', 18.5, 34.3, 8, 90], ['Great Sea (Mediterranean)', 33.9, 32.6, 90, 900], ['Black Sea', 34.5, 43.3, 10, 200], ['Red Sea', 37.2, 22.3, 10, 120], ['Persian Gulf', 51.3, 27, 12, 200], ['Caspian Sea', 51, 41.8, 12, 200], ['Aegean Sea', 25, 38.7, 40, 300], ['Dead Sea', 35.49, 31.42, 110, 3000], ['Sea of Galilee', 35.585, 32.8, 130, 3000], ['Atlantic Ocean', -35, 35, 2, 30], ['Indian Ocean', 75, -5, 2, 40]],
    lands: [['Israel', 34.85, 30.75], ['Jordan', 36.6, 31.1], ['Lebanon', 35.9, 33.95], ['Syria', 38.4, 34.9], ['Iraq', 42.6, 33], ['Iran', 53.5, 33], ['Turkey', 33.5, 39.2], ['Egypt', 28.5, 27.5], ['Saudi Arabia', 43.5, 25], ['Greece', 21.8, 39.5], ['Italy', 12.6, 43], ['Cyprus', 33.1, 35.03], ['Libya', 18, 27.5], ['Tunisia', 9.3, 34.5], ['Algeria', 3, 31], ['Sudan', 30, 16], ['Ethiopia', 39.5, 9], ['Yemen', 47, 15.6], ['Kuwait', 47.6, 29.4], ['Armenia', 45, 40.3], ['Georgia', 43.5, 42.2], ['Bulgaria', 25.2, 42.7], ['Romania', 25, 46], ['Ukraine', 31, 49], ['Russia', 44, 54], ['France', 2.3, 46.6], ['Spain', -3.8, 40], ['Germany', 10, 51], ['Switzerland', 8.1, 46.7], ['Austria', 14.3, 47.5], ['Poland', 19, 52], ['Netherlands', 5.8, 52.3], ['Belgium', 4.7, 50.5], ['United Kingdom', -1.5, 53], ['Ireland', -8, 53.2], ['Pakistan', 68.5, 29], ['Afghanistan', 66, 34], ['India', 78.5, 22], ['Nepal', 84, 28.3], ['Sri Lanka', 80.7, 7.4], ['China', 103, 34], ['Philippines', 122.5, 13.5], ['United States', -100, 39], ['Canada', -105, 56], ['Mexico', -103, 24], ['Brazil', -53, -10], ['Australia', 134, -25], ['Japan', 138, 36.5]],
  };
})();
