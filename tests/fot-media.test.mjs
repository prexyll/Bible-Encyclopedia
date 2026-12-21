import test from 'node:test';
import assert from 'node:assert/strict';
import media from '../js/fot-media.js';

const base={id:'lesson_1',title:'Bible lesson',type:'video',source:'media/lesson.mp4'};
test('accepts supported local media paths',()=>{
  for(const [type,source] of [['video','media/a.mp4'],['audio','media/a.mp3'],['image','media/a.webp']])
    assert.equal(media.validate({...base,type,source}).ok,true);
});
test('rejects traversal, remote URLs and unsupported files',()=>{
  for(const source of ['../media/a.mp4','media/../a.mp4','https://example.com/a.mp4','/media/a.mp4','media/a.exe','media/a.mp4?x=1','media\\a.mp4'])
    assert.equal(media.validate({...base,source}).ok,false,source);
});
test('YouTube URLs use allowlisted hosts and IDs',()=>{
  const id='dQw4w9WgXcQ';
  for(const source of ['https://www.youtube.com/watch?v='+id,'https://youtu.be/'+id,'https://www.youtube.com/shorts/'+id]){
    const item={...base,type:'youtube',source};
    assert.equal(media.validate(item).ok,true);
    assert.equal(media.embedUrl(item),'https://www.youtube-nocookie.com/embed/'+id);
  }
  for(const source of ['https://youtube.com.evil.test/watch?v='+id,'http://youtube.com/watch?v='+id,'https://youtube.com/watch?v=bad'])
    assert.equal(media.validate({...base,type:'youtube',source}).ok,false);
});
test('rejects malformed records',()=>{
  for(const item of [null,[],{...base,id:'../bad'},{...base,title:''},{...base,type:'other'}])
    assert.equal(media.validate(item).ok,false);
});
