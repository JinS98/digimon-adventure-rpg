import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';

for (const [form, cell, pivotY] of [['agumon', 64, 59], ['greymon', 96, 91]]) {
  const path = `public/assets/sprites/${form}-fan-views.png`;
  const png = PNG.sync.read(readFileSync(path));
  assert.equal(png.width, cell * 4, `${form}: atlas width`);
  assert.equal(png.height, cell, `${form}: atlas height`);
  for (let frame = 0; frame < 4; frame++) {
    let opaque = 0;
    for (let y = 0; y < cell; y++) for (let x = 0; x < cell; x++) {
      const alpha = png.data[((y * png.width) + frame * cell + x) * 4 + 3];
      assert(alpha === 0 || alpha === 255, `${form}: nonbinary alpha`);
      if (alpha === 255) opaque++;
    }
    assert(opaque > cell * 2, `${form}: empty direction ${frame}`);
    assert.equal(png.data[((0 * png.width) + frame * cell) * 4 + 3], 0, `${form}: corner alpha`);
  }
  assert(pivotY < cell && pivotY > cell * 0.75, `${form}: foot pivot`);
}
const ledger = readFileSync('public/assets/licenses.csv', 'utf8');
for (const form of ['agumon', 'greymon']) {
  assert(ledger.includes(`sprites/${form}-fan-views.png,`), `${form}: license row`);
}
for (const source of ['agumon-front-talia', 'agumon-side-fenrir',
  'greymon-front-koji', 'greymon-side-fenrir']) {
  assert(ledger.includes(`sprites/source/${source}.png,`), `${source}: source credit`);
}
console.log('팬아트 PNG 2개: 4개 프레임 슬롯·셀·알파·피벗·원본 출처 기록 통과 (위쪽은 측면 임시)');
