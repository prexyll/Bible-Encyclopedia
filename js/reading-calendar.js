// Date rules of the 52-week reading plan (v265, owner 2027-01-01).
// A plan always begins with the Monday column of data/reading-plan.js, whatever weekday its first day is: Law, History,
// Psalms, Poetry, Prophecy, Gospels, Epistles. Only the days since the first day count. 364 days hold the whole plan;
// day 365 (and 366 in a leap year) has no new reading and is for catching up or review.
const READING_COLUMNS=['Epistles','Law','History','Psalms','Poetry','Prophecy','Gospels'];
// passed: whole days since the first day. place: the reading's own place in data/reading-plan.js, never its date. Marks are saved by it.
function readingAt(passed){
 if(passed<0||passed>=364)return null;
 const week=Math.floor(passed/7)+1,column=(passed+1)%7;
 return {week,column,place:(week-1)*7+column};
}
function readingDateInfo(year,month,day){
 const date=new Date(Date.UTC(year,month-1,day));
 if(date.getUTCFullYear()!==year||date.getUTCMonth()!==month-1||date.getUTCDate()!==day)throw Error('Invalid date');
 const ordinal=Math.round((date.getTime()-Date.UTC(year,0,1))/86400000),at=readingAt(ordinal);
 return {year,month,day,ordinal,weekday:date.getUTCDay(),category:at?READING_COLUMNS[at.column]:'',week:at?at.week:0,extra:!at};
}
function readingToday(){const now=new Date();return readingDateInfo(now.getFullYear(),now.getMonth()+1,now.getDate());}
// The assignments of data/reading-plan.js as books and chapters, shared by the front page, the reader and the calendar.
const READING_ALIASES={Rom:45,'2Cor':47,Gen:1,Josh:6,Ps:19,Job:18,Isa:23,Matt:40,'1Cor':46,Judg:7,Ruth:8,'1Sam':9,'2Sam':10,Ex:2,Gal:48,Eph:49,Phil:50,Col:51,'1Thes':52,'2Thes':53,'1Tim':54,'2Tim':55,Titus:56,Philemon:57,Heb:58,James:59,'1Pet':60,'2Pet':61,'1John':62,'2John':63,'3John':64,Jude:65,Deut:5,Lev:3,Num:4,'1Ki':11,'2Ki':12,'1Chr':13,'2Chr':14,Ezra:15,Neh:16,Esther:17,Prov:20,Eccl:21,Song:22,Jer:24,Lamentations:25,Ezek:26,Dan:27,Hosea:28,Joel:29,Amos:30,Obadiah:31,Jonah:32,Micah:33,Nahum:34,Habakkuk:35,Zephaniah:36,Haggai:37,Zechariah:38,Malachi:39,Rev:66,Mark:41,Luke:42,John:43,Acts:44};
function readingAssignment(text){
 const match=text.match(/^(.*?)\s+(\d+)(?:-(\d+))?$/);
 const alias=match?match[1]:text;
 const book=READING_ALIASES[alias];
 if(!book||!BIBLE_BOOKS[book-1])throw Error('Unknown reading: '+text);
 const total=BIBLE_BOOKS[book-1].counts.length;
 const from=match?Number(match[2]):1,to=match?Number(match[3]||match[2]):total;
 if(from<1||to>total||from>to)throw Error('Invalid reading: '+text);
 return {book,from,to,label:BIBLE_BOOKS[book-1][typeof ED==='function'?ED():'KJV']+' '+from+(to!==from?'–'+to:'')};
}
function readingIso(info){return [info.year,String(info.month).padStart(2,'0'),String(info.day).padStart(2,'0')].join('-');}
