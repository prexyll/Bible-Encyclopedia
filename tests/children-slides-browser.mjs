// Children and Youth Ministry on a classroom screen: every slide of the longest lessons is seen whole, without
// scrolling, in the classroom view and in the Presentation Control Center. No word of the lesson is lost.
// Run:  node tests/children-slides-browser.mjs
import assert from 'node:assert/strict';
import {chromium, launchOptions, root, fileURL} from './browser-support.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions);
const SIZES = [[1024, 640], [1280, 720], [1920, 1080]];
// Regression: BA-J28 in Tagalog had one slide a line too tall at 1280 × 720. The others have the most text in all lessons.
const LESSONS = ['BA/J28', 'BA/T09', 'RT/F10', 'RT/J29', 'RT/L01', 'RT/L07', 'RT/R01', 'RT/R02'];

try {
  for (const lang of ['en', 'tl', 'ceb']) {
    const context = await browser.newContext({viewport: {width: 1280, height: 720}});
    const page = await context.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(app + '#/teach/children');
    await page.evaluate(l => localStorage.setItem('be-lang', l), lang);
    await page.reload();
    let seen = 0, small = 99;
    for (const lesson of LESSONS) {
      await page.goto(app + `#/teach/children/${lesson}`);
      await page.waitForFunction(id => document.querySelector(`#view a[href="#/teach/children/${id.replace('/', '/games/')}"]`), lesson);
      // The words of the explanation as the lesson page shows them.
      const words = await page.locator('#view article').evaluate(a => {
        const out = [];
        for (let x = [...a.querySelectorAll('h2')][3].nextElementSibling; x.tagName !== 'H2'; x = x.nextElementSibling) if (x.tagName !== 'H3') out.push(x.textContent);
        return out.join('').replace(/\s+/g, '');
      });
      for (const [width, height] of SIZES) {
        const where = `${lesson} ${lang} ${width}x${height}`;
        await page.setViewportSize({width, height});
        await page.locator('#view [data-tool="slides"]').click();
        await page.locator('#ministry-slides').waitFor();
        const slides = await page.evaluate(() => {
          const box = document.querySelector('#ministry-slides'), out = [];
          let slide;
          const look = shown => (slide = box.querySelector('[data-words]') || box.querySelector('[data-slide]')) && out.push({n: box.querySelector('[data-at]').textContent + shown, tall: slide.scrollHeight - slide.clientHeight, wide: slide.scrollWidth - slide.clientWidth, size: parseFloat(getComputedStyle(slide).fontSize), text: [...slide.querySelectorAll('p,blockquote')].map(x => x.textContent).join('').replace(/\s+/g, '')});
          for (;;) {
            look('');
            const answer = box.querySelector('[data-answer]');
            if (answer) { answer.click(); look(' with its answer'); }
            const next = box.querySelector('[data-go="1"]');
            if (next.disabled) return out;
            next.click();
          }
        });
        assert.deepEqual(slides.filter(x => x.tall > 0 || x.wide > 1).map(x => [x.n, x.tall, x.wide]), [], `${where}: slides that must be scrolled`);
        const least = Math.min(...slides.map(x => x.size)), full = Math.max(...slides.map(x => x.size));
        assert.ok(least >= 22 && least >= full * 0.7, `${where}: letters of ${least} pixels`);
        assert.ok(slides.map(x => x.text).join('').includes(words), `${where}: every word of the explanation, in order`);
        seen += slides.length;
        small = Math.min(small, least);
        // The window changes while the longest slide is open: it is fitted again, larger and smaller.
        if (width === 1280) {
          const longest = slides.find(x => x.size === least).n.split(' ')[0], back = page.locator('#ministry-slides [data-go="-1"]');
          while (await page.locator('#ministry-slides [data-at]').innerText().then(x => x.split(' ')[0]) !== longest) await back.click();
          for (const [w, h] of [[1920, 1080], [1024, 640]]) {
            await page.setViewportSize({width: w, height: h});
            await page.waitForFunction(() => { const x = document.querySelector('#ministry-slides [data-words]') || document.querySelector('#ministry-slides [data-slide]'); return x.scrollHeight <= x.clientHeight; });
          }
        }
        await page.locator('#ministry-slides [data-shut]').click();
      }
      // The same lesson as slides for the projector, at each shape of screen.
      await page.locator('#view [data-tool="schedule"]').click();
      await page.locator('#view [data-tool-note] a[href="#/control"]').click();
      await page.locator('.fot-tabs [data-tab=lesson]').waitFor(); // the projector's styles are loaded here
      const bad = await page.evaluate(async ([sizes, long]) => {
        const item = FOTShow.items().at(-1), out = [];
        for (const [width, height] of sizes) {
          const box = document.createElement('div');
          box.style.cssText = `position:fixed;left:-20000px;top:0;width:${width}px;height:${height}px`;
          document.body.append(box);
          const screen = FOTSlides.create(box, {follow: true});
          FOTSlides.setShape(FOTSlides.shapeFor(width, height));
          const made = await FOTContent.build(item.data, item.language);
          await document.fonts.ready;
          made.slides.forEach((slide, i) => {
            screen.set({slide, zoom: 1});
            const main = box.querySelector('.fot-main'), body = main.querySelector('.fot-body'), css = getComputedStyle(main);
            const room = main.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom);
            const tall = [...main.children].reduce((n, k) => n + k.offsetHeight, 0) + (parseFloat(css.rowGap) || 0) * (main.children.length - 1);
            if (tall > room + 1 || (body && (body.scrollHeight - body.clientHeight > parseFloat(getComputedStyle(body).fontSize) * .2 || body.scrollWidth > body.clientWidth + 1))) out.push(`${width}x${height} slide ${i + 1}`);
          });
          // Every word is kept, and the longest paragraph of all goes on more slides (without the projector's styles nothing would be measured).
          const words = list => list.map(x => x.body || '').join('').replace(/\s+/g, '');
          if (words(made.slides) !== words(item.data.slides)) out.push(`${width}x${height}: words lost`);
          if (long && made.slides.length <= item.data.slides.length) out.push(`${width}x${height}: long text was not divided`);
          screen.dispose();
          box.remove();
        }
        return out;
      }, [SIZES, lesson === 'RT/L07']);
      assert.deepEqual(bad, [], `${lesson} ${lang}: projector slides cut off`);
    }
    assert.deepEqual(errors, []);
    console.log(`PASS ${lang}: ${LESSONS.length} lessons at ${SIZES.length} sizes, ${seen} views of slides, smallest letters ${small} pixels; projector slides whole`);
    await context.close();
  }
} finally {
  await browser.close();
}
