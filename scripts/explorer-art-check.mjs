import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';

const path = 'public/assets/sprites/explorer-adventure-views.png';
const png = PNG.sync.read(readFileSync(path));
assert.equal(png.width, 256);
assert.equal(png.height, 256);
for (let row = 0; row < 4; row++) {
  const signatures = new Set();
  for (let column = 0; column < 4; column++) {
    let opaque = 0;
    let signature = 0;
    for (let y = row * 64; y < (row + 1) * 64; y++) for (let x = column * 64; x < (column + 1) * 64; x++) {
      const index = (y * png.width + x) * 4;
      const alpha = png.data[index + 3];
      assert(alpha === 0 || alpha === 255, `nonbinary alpha ${row}:${column}`);
      if (alpha) {
        opaque++;
        signature = (Math.imul(signature, 31) + x % 64 + Math.imul(y % 64, 67)
          + png.data[index] + png.data[index + 1] + png.data[index + 2]) >>> 0;
      }
    }
    assert(opaque > 180, `empty explorer pose ${row}:${column}`);
    signatures.add(signature);
  }
  assert.equal(signatures.size, 4, `repeated poses in direction ${row}`);
}
const licenses = readFileSync('public/assets/licenses.csv', 'utf8');
assert(licenses.includes('sprites/source/explorer-adventure-grid-ai.png,'));
assert(licenses.includes('sprites/explorer-adventure-views.png,'));
console.log('인간 탐험가: 4방향 × 서로 다른 4자세, 투명 알파·출처 기록 통과');
