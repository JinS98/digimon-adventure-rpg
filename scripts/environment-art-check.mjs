import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { PNG } from 'pngjs';

const root = resolve('public/assets/tiles');
const meta = JSON.parse(await readFile(resolve(root, 'environment-atlas.json'), 'utf8'));
const ground = PNG.sync.read(await readFile(resolve(root, meta.ground.file)));
const objects = PNG.sync.read(await readFile(resolve(root, meta.objects.file)));
assert.equal(meta.cellSize, 32);
assert.equal(ground.width, meta.ground.columns * meta.cellSize);
assert.equal(ground.height, meta.ground.rows * meta.cellSize);
assert.equal(objects.width, meta.objects.columns * meta.cellSize);
assert.equal(objects.height, meta.objects.rows * meta.cellSize);
assert.equal(Object.values(meta.ground.regions).reduce((sum, region) => sum + region.count, 0), 144);
assert.deepEqual(meta.ground.regionLayout.waterFrames, [2, 3, 4, 5]);

function sample(image, x, y) {
  const offset = (y * image.width + x) * 4;
  return image.data.subarray(offset, offset + 4);
}
function cellOrigin(index, columns) {
  return [index % columns * 32, Math.floor(index / columns) * 32];
}
function seamScore(index) {
  const [ox, oy] = cellOrigin(index, meta.ground.columns);
  let horizontal = 0, vertical = 0;
  for (let i = 0; i < 32; i += 1) {
    const left = sample(ground, ox, oy + i), right = sample(ground, ox + 31, oy + i);
    const top = sample(ground, ox + i, oy), bottom = sample(ground, ox + i, oy + 31);
    for (let channel = 0; channel < 3; channel += 1) {
      horizontal += Math.abs(left[channel] - right[channel]);
      vertical += Math.abs(top[channel] - bottom[channel]);
    }
  }
  return Math.max(horizontal, vertical) / (32 * 3);
}
for (const region of Object.values(meta.ground.regions)) {
  const index = region.firstGid - 1;
  const score = seamScore(index);
  assert(score < 28, `base tile ${index} has visible 3×3 repeat seam score ${score.toFixed(1)}`);
  console.log(`region ${index}: 3×3 base repeat seam score ${score.toFixed(1)}`);
  const preview = new PNG({ width: 96, height: 96, colorType: 6 });
  const [ox, oy] = cellOrigin(index, meta.ground.columns);
  for (let row = 0; row < 3; row += 1) for (let column = 0; column < 3; column += 1)
    for (let y = 0; y < 32; y += 1) for (let x = 0; x < 32; x += 1) {
      const source = ((oy + y) * ground.width + ox + x) * 4;
      const target = ((row * 32 + y) * preview.width + column * 32 + x) * 4;
      preview.data.set(ground.data.subarray(source, source + 4), target);
    }
  const regionName = Object.entries(meta.ground.regions).find(([, value]) => value === region)?.[0];
  assert(regionName);
  const evidence = resolve('docs/refinement/evidence');
  await mkdir(evidence, { recursive: true });
  await writeFile(resolve(evidence, `day-04-repeat-${regionName}.png`), PNG.sync.write(preview));
}
for (let i = 3; i <= 5; i += 1) {
  const [ax, ay] = cellOrigin(i - 1, meta.ground.columns);
  const [bx, by] = cellOrigin(i, meta.ground.columns);
  let difference = 0;
  for (let y = 0; y < 32; y += 1) for (let x = 0; x < 32; x += 1)
    difference += Math.abs(sample(ground, ax + x, ay + y)[0] - sample(ground, bx + x, by + y)[0]);
  assert(difference > 300, `water frames ${i - 1} and ${i} are indistinguishable`);
}
let transparent = 0, opaque = 0;
for (let index = 3; index < objects.data.length; index += 4) {
  if (objects.data[index] === 0) transparent += 1;
  if (objects.data[index] === 255) opaque += 1;
}
assert(transparent > objects.width * objects.height / 3 && opaque > 1000,
  'object atlas must retain transparent cutouts and opaque pixel art');
assert([...ground.data].filter((_, index) => index % 4 === 3).every((alpha) => alpha === 255),
  'ground atlas must be opaque');
console.log('environment atlas: 144 terrain cells, 32 object cells, four water frames, alpha and repeat checks passed');
