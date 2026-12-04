import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';

for (const id of ['warm-flash', 'impact-flash', 'cool-flash', 'mega-flame']) {
  const image = PNG.sync.read(readFileSync(`public/assets/effects/${id}-frames.png`));
  assert.equal(image.width, 256, `${id} width`);
  assert.equal(image.height, 64, `${id} height`);
  for (let frame = 0; frame < 4; frame++) {
    let opaque = 0;
    const colors = new Set();
    for (let y = 0; y < 64; y++) for (let x = frame * 64; x < (frame + 1) * 64; x++) {
      const at = (y * image.width + x) * 4;
      if (image.data[at + 3] < 240) continue;
      opaque++;
      colors.add(`${image.data[at]},${image.data[at + 1]},${image.data[at + 2]}`);
      assert(x > frame * 64 && x < (frame + 1) * 64 - 1 && y > 0 && y < 63,
        `${id} frame ${frame} touches cell border`);
    }
    assert(opaque > 10, `${id} frame ${frame} empty`);
    assert(colors.size >= 2, `${id} frame ${frame} lacks contrast`);
  }
  console.log(`${id}: four transparent 64x64 color frames`);
}
