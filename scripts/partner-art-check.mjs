import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';

for (const [form, path, cell, pivotY] of [
  ['agumon', 'public/assets/sprites/agumon-adventure-views-v2.png', 64, 59],
  ['greymon', 'public/assets/sprites/greymon-adventure-views-v1.png', 96, 91],
]) {
  const png = PNG.sync.read(readFileSync(path));
  assert.equal(png.width, cell * 4, `${form}: atlas width`);
  assert.equal(png.height, cell, `${form}: atlas height`);
  for (let frame = 0; frame < 4; frame++) {
    let opaque = 0;
    let solidBlack = 0;
    for (let y = 0; y < cell; y++) for (let x = 0; x < cell; x++) {
      const offset = ((y * png.width) + frame * cell + x) * 4;
      const alpha = png.data[offset + 3];
      assert(alpha === 0 || alpha === 255, `${form}: nonbinary alpha`);
      if (alpha === 255) {
        opaque++;
        if (png.data[offset] < 8 && png.data[offset + 1] < 8 && png.data[offset + 2] < 8) solidBlack++;
      }
    }
    assert(opaque > cell * 2, `${form}: empty direction ${frame}`);
    assert(solidBlack < cell * cell * 0.12, `${form}: opaque black matte in direction ${frame}`);
    assert.equal(png.data[((0 * png.width) + frame * cell) * 4 + 3], 0, `${form}: corner alpha`);
  }
  assert(pivotY < cell && pivotY > cell * 0.75, `${form}: foot pivot`);
}
const greymonWalk = PNG.sync.read(readFileSync('public/assets/sprites/greymon-field-walk-v1.png'));
assert.equal(greymonWalk.width, 384, 'Greymon walk atlas width');
assert.equal(greymonWalk.height, 384, 'Greymon walk atlas height');
const walkSheets = [
  ['agumon-field-walk-v1.png', 64], ['gabumon-field-walk-v2.png', 64],
  ['piyomon-field-walk-v1.png', 64], ['tentomon-field-walk-v1.png', 64],
  ['palmon-field-walk-v1.png', 64], ['gomamon-field-walk-v1.png', 64],
  ['patamon-field-walk-v1.png', 64], ['gatomon-field-walk-v1.png', 64],
  ['gazimon-field-walk-v2.png', 64], ['greymon-field-walk-v1.png', 96],
];
for (const [filename, cell] of walkSheets) {
  const png = filename === 'greymon-field-walk-v1.png' ? greymonWalk
    : PNG.sync.read(readFileSync(`public/assets/sprites/${filename}`));
  assert.equal(png.width, cell * 4, `${filename}: walk atlas width`);
  assert.equal(png.height, cell * 4, `${filename}: walk atlas height`);
  for (let direction = 0; direction < 4; direction += 1) {
    const signatures = new Set();
    for (let step = 0; step < 4; step += 1) {
      let opaque = 0;
      let signature = 2166136261;
      for (let y = 0; y < cell; y += 1) for (let x = 0; x < cell; x += 1) {
        const offset = ((direction * cell + y) * png.width + step * cell + x) * 4;
        const alpha = png.data[offset + 3];
        assert(alpha === 0 || alpha === 255, `${filename}: nonbinary alpha in ${direction}/${step}`);
        if (alpha === 255) opaque += 1;
        for (let channel = 0; channel < 4; channel += 1) {
          signature = Math.imul(signature ^ png.data[offset + channel], 16777619) >>> 0;
        }
      }
      assert(opaque > cell * 2, `${filename}: empty frame ${direction}/${step}`);
      signatures.add(signature);
    }
    assert.equal(signatures.size, 4, `${filename}: repeated poses in direction ${direction}`);
  }
}
const ledger = readFileSync('public/assets/licenses.csv', 'utf8');
for (const path of ['sprites/agumon-adventure-views-v2.png',
  'sprites/greymon-adventure-views-v1.png', 'sprites/source/agumon-adventure-ai-v2.png',
  'sprites/source/greymon-adventure-ai-v1.png', 'sprites/greymon-field-walk-v1.png'])
  assert(ledger.includes(`${path},`), `${path}: license row`);
console.log('Agumon/Greymon runtime sheets: views, walk frames, dimensions, alpha, pivot, license records passed');
