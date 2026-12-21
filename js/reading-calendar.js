// Phase 6 public reading calendar date rules.
// Each weekday follows its own 52-entry reading column, beginning on the first
// occurrence of that weekday on or after January 1. A 53rd occurrence repeats
// week 52 and is explicitly identified as an extra year-end day.
const READING_WEEKDAYS=['Epistles','Law','History','Psalms','Poetry','Prophecy','Gospels'];
function readingDateInfo(year,month,day){
 const date=new Date(Date.UTC(year,month-1,day));
 if(date.getUTCFullYear()!==year||date.getUTCMonth()!==month-1||date.getUTCDate()!==day)throw Error('Invalid date');
 const jan1=Date.UTC(year,0,1);
 const ordinal=Math.round((date.getTime()-jan1)/86400000);
 const weekday=date.getUTCDay();
 const janWeekday=new Date(jan1).getUTCDay();
 const firstOffset=(weekday-janWeekday+7)%7;
 const occurrence=Math.floor((ordinal-firstOffset)/7)+1;
 const extra=occurrence>52;
 return {year,month,day,ordinal,weekday,category:READING_WEEKDAYS[weekday],week:Math.min(52,occurrence),extra};
}
function readingToday(){const now=new Date();return readingDateInfo(now.getFullYear(),now.getMonth()+1,now.getDate());}
