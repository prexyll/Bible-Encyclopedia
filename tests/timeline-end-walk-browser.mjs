// The end of the story: the Back and Next buttons in every size and language, and from a file.
import assert from 'node:assert/strict';
import {root,fileURL} from './browser-support.mjs';
import {SIZES,STORY,titles,openTime,walk,timelineTest} from './timeline-end-support.mjs';

await timelineTest('Timeline end of story Back and Next: ' + Object.keys(SIZES).length + ' sizes in 3 languages and from a file passed', async ({browser, server, errors}) => {
  // Every Back and Next button, in every size and language.
  for (const [name,[width,height]] of Object.entries(SIZES)) for (const lang of ['en','tl','ceb']) {
    const context = await browser.newContext({viewport:{width,height}, hasTouch:width<1100});
    await context.addInitScript(l => { if (location.protocol !== 'about:') localStorage.setItem('be-lang', l); }, lang);
    const page = await context.newPage(), where = name + ' ' + lang;
    page.on('pageerror', e => errors.push(where + ': ' + e.message));
    await openTime(page, server.url);
    if (lang === 'en') assert.deepEqual(await titles(page), STORY, where);
    await walk(page, where);
    await context.close();
  }
  // The same from a double-clicked file, which has no network. (Installed offline use needs https: offline-browser.mjs.)
  {
    const context = await browser.newContext({viewport:{width:390,height:844}, hasTouch:true}), page = await context.newPage(), where = 'phone file';
    page.on('pageerror', e => errors.push(where + ': ' + e.message));
    await openTime(page, fileURL(root));
    await walk(page, where);
    await context.close();
  }
});
