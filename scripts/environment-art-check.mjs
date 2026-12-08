import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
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

for (const [mapName, layerName, expected] of [
  ['sample-field', 'ground', [49, 55, 56, 81, 82, 83, 84, 85, 86, 87, 88]], ['sample-field', 'water', [51]],
  ['summer-camp', 'ground', [49, 50]], ['sample-grove', 'ground', [1, 7, 8]],
]) {
  const map = JSON.parse(await readFile(resolve(`public/assets/maps/${mapName}.json`), 'utf8'));
  const layer = map.layers.find((entry) => entry.type === 'tilelayer' && entry.name === layerName);
  assert(layer, `${mapName} ${layerName} layer exists`);
  assert.deepEqual([...new Set(layer.data.filter(Boolean))].sort((a, b) => a - b), expected,
    `${mapName} uses the matching ${layerName} region GIDs`);
}

const field = JSON.parse(await readFile(resolve('public/assets/maps/sample-field.json'), 'utf8'));
const fieldGround = field.layers.find((layer) => layer.type === 'tilelayer' && layer.name === 'ground');
const fieldWater = field.layers.find((layer) => layer.type === 'tilelayer' && layer.name === 'water');
const waterDirections = [
  [0, -1], [1, 0], [0, 1], [-1, 0], [1, -1], [1, 1], [-1, 1], [-1, -1],
];
let transitionCells = 0;
for (let index = 0; index < fieldGround.data.length; index++) {
  const x = index % field.width;
  const y = Math.floor(index / field.width);
  if (fieldWater.data[index] > 0) {
    assert([49, 55, 56].includes(fieldGround.data[index]),
      `sample-field pond cell (${x},${y}) keeps meadow beneath the water`);
    continue;
  }
  const direction = waterDirections.findIndex(([dx, dy]) => {
    const waterX = x + dx;
    const waterY = y + dy;
    return waterX >= 0 && waterX < field.width && waterY >= 0 && waterY < field.height
      && fieldWater.data[waterY * field.width + waterX] > 0;
  });
  const gid = fieldGround.data[index];
  if (direction >= 0) {
    assert.equal(gid, 81 + direction,
      `sample-field water-edge cell (${x},${y}) uses direction ${direction} transition`);
    transitionCells += 1;
  } else {
    assert([49, 55, 56].includes(gid), `sample-field distant ground cell (${x},${y}) stays meadow`);
  }
}
assert.equal(transitionCells, 18, 'sample-field pond has a complete one-cell transition ring');
console.log(`sample-field pond transition ring: ${transitionCells} directional cells`);

const grove = JSON.parse(await readFile(resolve('public/assets/maps/sample-grove.json'), 'utf8'));
const groveGround = grove.layers.find((layer) => layer.type === 'tilelayer' && layer.name === 'ground');
const groveCollision = grove.layers.find((layer) => layer.type === 'tilelayer' && layer.name === 'collision');
let groveTextureCells = 0;
for (let index = 0; index < groveGround.data.length; index++) {
  assert([0, 2].includes(groveCollision.data[index]), `sample-grove collision cell ${index} is valid`);
  if (groveCollision.data[index] === 0) {
    assert.equal(groveGround.data[index], 0, `sample-grove path cell ${index} keeps its painted texture`);
  } else {
    assert([1, 7, 8].includes(groveGround.data[index]),
      `sample-grove blocked cell ${index} uses a forest texture tile`);
    groveTextureCells += 1;
  }
}
assert(groveTextureCells > 0, 'sample-grove applies forest tiles beneath blocked scenery');
console.log(`sample-grove forest texture under blocked scenery: ${groveTextureCells} cells`);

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
function edgeScore(firstIndex, secondIndex, direction) {
  const [firstX, firstY] = cellOrigin(firstIndex, meta.ground.columns);
  const [secondX, secondY] = cellOrigin(secondIndex, meta.ground.columns);
  let difference = 0;
  for (let offset = 0; offset < 32; offset++) for (let channel = 0; channel < 3; channel++) {
    const first = direction === 'horizontal'
      ? sample(ground, firstX + 31, firstY + offset)[channel]
      : sample(ground, firstX + offset, firstY + 31)[channel];
    const second = direction === 'horizontal'
      ? sample(ground, secondX, secondY + offset)[channel]
      : sample(ground, secondX + offset, secondY)[channel];
    difference += Math.abs(first - second);
  }
  return difference / (32 * 3);
}
for (const region of Object.values(meta.ground.regions)) {
  const index = region.firstGid - 1;
  const variantIndices = meta.ground.regionLayout.baseGroundVariants.map((variant) => index + variant);
  const variantHashes = new Set();
  for (const variantIndex of variantIndices) {
    const score = seamScore(variantIndex);
    assert(score < 28, `base tile ${variantIndex} has visible 3×3 repeat seam score ${score.toFixed(1)}`);
    const [vx, vy] = cellOrigin(variantIndex, meta.ground.columns);
    const cell = Buffer.alloc(32 * 32 * 4);
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const source = ((vy + y) * ground.width + vx + x) * 4;
      cell.set(ground.data.subarray(source, source + 4), (y * 32 + x) * 4);
    }
    variantHashes.add(createHash('sha256').update(cell).digest('hex'));
    console.log(`region tile ${variantIndex}: 3×3 repeat seam score ${score.toFixed(1)}`);
  }
  assert.equal(variantHashes.size, variantIndices.length, 'base grass variants must look different');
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

  const mixedIndices = [variantIndices[0], variantIndices[1], variantIndices[2],
    variantIndices[2], variantIndices[0], variantIndices[1],
    variantIndices[1], variantIndices[2], variantIndices[0]];
  for (let row = 0; row < 3; row++) for (let column = 0; column < 3; column++) {
    const index = mixedIndices[row * 3 + column];
    const [sx, sy] = cellOrigin(index, meta.ground.columns);
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const source = ((sy + y) * ground.width + sx + x) * 4;
      const target = ((row * 32 + y) * 96 + column * 32 + x) * 4;
      preview.data.set(ground.data.subarray(source, source + 4), target);
    }
  }
  for (let row = 0; row < 3; row++) for (let column = 0; column < 3; column++) {
    const current = mixedIndices[row * 3 + column];
    if (column < 2) assert(edgeScore(current, mixedIndices[row * 3 + column + 1], 'horizontal') < 28,
      `${regionName} mixed grass horizontal seam`);
    if (row < 2) assert(edgeScore(current, mixedIndices[(row + 1) * 3 + column], 'vertical') < 28,
      `${regionName} mixed grass vertical seam`);
  }
  await writeFile(resolve(evidence, `day-04-repeat-${regionName}-variants.png`), PNG.sync.write(preview));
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
