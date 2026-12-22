import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const load = (f, name) => new Function(read(f) + `;return ${name}`)();
const five = load('data/fot-gospel-five-things.js', 'FOT_GOSPEL_FIVE_THINGS'), roads = load('data/fot-gospel-roads.js', 'FOT_GOSPEL_ROADS');
test('the five points, their order and all seven Gospel Roads are preserved', () => {
  assert.deepEqual(five.sections.map(s => s.title), ['Sin', 'Death', 'Judgment', 'Hell', 'Heaven', 'How to Respond to the Gospel']);
  assert.deepEqual(roads.map(r => r.id), ['romans', 'john', 'corinthians', 'acts', 'ephesians', 'isaiah', 'revelation']);
  assert.equal(roads.flatMap(r => r.steps).length, 33);
});
test("God's Three Requirements follow the two kinds of sin in the approved order", () => {
  assert.deepEqual(five.sinTypes.map(s => s.title.slice(0, 21)), ['A. Sins of Commission', 'B. Sins of Omission —']);
  assert.deepEqual(five.requirements.map(r => [r.title, r.refs]), [
    ["God's Three Requirements for Heaven", ''], ['1. Perfect Righteousness', '2 Corinthians 5:21'], ['2. Perfect Justice', 'Romans 3:26'],
    ['3. Eternal Life', 'Romans 6:23'], ['Jesus Christ Fulfilled All Three', 'Matthew 3:17'], ['Salvation Is Received by Faith', 'Ephesians 2:8-9']]);
  assert.match(five.requirements[0].explanation, /not three works/);
  assert.match(five.requirements.at(-1).explanation, /by grace through faith/);
});
test('the lesson page is drawn from the exported data and not from text in page code', () => {
  const study = read('js/study.js');
  assert.match(study, /lesson\.sinTypes\.map/); assert.match(study, /lesson\.requirements\.map/);
  assert.doesNotMatch(study, /Sin includes doing what God forbids/);
});
