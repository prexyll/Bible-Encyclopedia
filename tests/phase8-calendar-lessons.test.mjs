import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = path => fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
const lessons = new Function(read('data/calendar-lessons.js')+';return FOT_CALENDAR_LESSONS')();
const books = new Function(read('data/books.js')+';return BIBLE_BOOKS')();
test('Phase 8 has exactly nineteen distinct calendar lessons',()=>{
  assert.equal(lessons.length,19);
  assert.deepEqual(lessons.map(x=>x.id),Array.from({length:19},(_,i)=>i+1));
  assert.equal(new Set(lessons.map(x=>x.title)).size,19);
  for(const lesson of lessons)for(const key of ['title','history','bible','refs'])
    assert.ok(typeof lesson[key]==='string' && lesson[key].trim().length>12,lesson.id+' '+key);
});
test('Phase 8 KJV references use valid canonical chapter and verse coordinates',()=>{
  const names=books.map(b=>b.KJV.toLowerCase());
  const refs=lessons.flatMap(x=>x.refs.split(';').map(s=>s.trim()));
  assert.ok(refs.length>=19);
  for(const ref of refs){
    const m=ref.match(/^(.+?)\\s+(\\d+):(\\d+)(?:-(\\d+)(?::(\\d+))?)?$/);
    assert.ok(m,'Unparseable reference: '+ref);
    const name=m[1].toLowerCase()==='psalm'?'psalms':m[1].toLowerCase();
    const index=names.indexOf(name);
    assert.ok(index>=0,'Unknown book: '+ref);
    const counts=books[index].counts,chapter=Number(m[2]),start=Number(m[3]);
    assert.ok(chapter>=1&&chapter<=counts.length&&start>=1&&start<=counts[chapter-1],ref);
    if(m[4]){
      if(m[5])assert.ok(Number(m[4])>=chapter&&Number(m[4])<=counts.length&&Number(m[5])>=1&&Number(m[5])<=counts[Number(m[4])-1],ref);
      else assert.ok(Number(m[4])>=start&&Number(m[4])<=counts[chapter-1],ref);
    }
  }
});
test('Phase 8 content loads on demand and leaves calculators for later',()=>{
  const html=read('index.html'),main=read('js/main.js'),core=read('js/core.js');
  assert.match(html,/<template id="later">[\\s\\S]*data\\/calendar-lessons\\.js/);
  assert.match(core,/calendarLessons: \\['data\\/calendar-lessons\\.js', 'js\\/calendar-lessons\\.js'\\]/);
  assert.match(main,/'calendar-lessons': \\(\\) => \\['calendarLessons'\\]/);
  assert.match(main,/'calendar-lessons': \\(el, p\\) => viewCalendarLessons\\(el, p\\)/);
  assert.ok(!read('js/calendar-lessons.js').includes('new Date('));
});
