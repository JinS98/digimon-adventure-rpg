import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';

const ids = ['gabumon', 'piyomon', 'tentomon', 'palmon', 'gomamon', 'patamon',
  'gatomon', 'roamer', 'guardian', 'garurumon'];
const licenses = readFileSync('public/assets/licenses.csv', 'utf8');
for (const id of ids) {
  const filename = `sprites/${id}-fan-views.png`;
  assert(licenses.includes(filename), `${id} license entry`);
  const sheet = PNG.sync.read(readFileSync(`public/assets/${filename}`));
  const cell = id === 'guardian' || id === 'garurumon' ? 160 : 64;
  assert.equal(sheet.width, cell * 4, `${id} sheet width`);
  assert.equal(sheet.height, cell, `${id} sheet height`);
  for (let frame = 0; frame < 4; frame++) {
    let pixels = 0;
    for (let y = 0; y < cell; y++) for (let x = frame * cell; x < (frame + 1) * cell; x++) {
      if (sheet.data[(y * sheet.width + x) * 4 + 3] >= 32) pixels++;
    }
    assert(pixels > (cell === 160 ? 1500 : 200), `${id} frame ${frame} must be visible`);
  }
}
for (const filename of ['gazimon-0', 'gabumon-0', 'gabumon-1', 'biyomon-0', 'biyomon-1',
  'tentomon-0', 'tentomon-1', 'palmon-0', 'palmon-1', 'gomamon-1', 'gomamon-2',
  'patamon-0', 'patamon-2', 'patamon-3', 'gatomon-0', 'kuwagamon-0', 'garurumon-0']) {
  assert(licenses.includes(`sprites/source/day08/${filename}.png`), `${filename} provenance`);
}

for (const [id, cell] of [['gazimon', 64], ['kuwagamon', 160]]) {
  const sourceName = `sprites/source/day08/${id}-ai-turnaround.png`;
  const sheetName = `sprites/${id}-views-v2.png`;
  assert(licenses.includes(sourceName), `${id} generated source provenance`);
  assert(licenses.includes(sheetName), `${id} derived sheet provenance`);
  const source = PNG.sync.read(readFileSync(`public/assets/${sourceName}`));
  assert.equal(source.width % 4, 0, `${id} source has four equal views`);
  const sheet = PNG.sync.read(readFileSync(`public/assets/${sheetName}`));
  assert.equal(sheet.width, cell * 4, `${id} view sheet width`);
  assert.equal(sheet.height, cell, `${id} view sheet height`);
  const frames = [];
  for (let frame = 0; frame < 4; frame++) {
    const bytes = Buffer.alloc(cell * cell * 4);
    let pixels = 0;
    for (let y = 0; y < cell; y++) for (let x = 0; x < cell; x++) {
      const sourceOffset = (y * sheet.width + frame * cell + x) * 4;
      const targetOffset = (y * cell + x) * 4;
      const alpha = sheet.data[sourceOffset + 3];
      if (alpha > 0) pixels++;
      bytes.set(sheet.data.subarray(sourceOffset, sourceOffset + 4), targetOffset);
    }
    assert(pixels > (cell === 160 ? 800 : 90), `${id} view ${frame} is visible`);
    frames.push(createHash('sha256').update(bytes).digest('hex'));
  }
  assert.equal(new Set(frames).size, 4, `${id} has four distinct directional views`);
}

const gazimonWalk = PNG.sync.read(readFileSync('public/assets/sprites/gazimon-field-walk-v2.png'));
assert.equal(gazimonWalk.width, 256);
assert.equal(gazimonWalk.height, 256);
const gabumonSource = PNG.sync.read(readFileSync('public/assets/sprites/source/gabumon-adventure-ai-v1.png'));
assert(licenses.includes('sprites/source/gabumon-adventure-ai-v1.png,'), 'Gabumon generated source provenance');
assert(licenses.includes('sprites/gabumon-views-v2.png,'), 'Gabumon runtime view provenance');
const gabumon = PNG.sync.read(readFileSync('public/assets/sprites/gabumon-views-v2.png'));
assert.equal(gabumon.width, 256, 'Gabumon view sheet width');
assert.equal(gabumon.height, 64, 'Gabumon view sheet height');
assert(gabumonSource.width > 2000, 'Gabumon source keeps its generated turnaround resolution');
const gabumonFrames = [];
for (let frame = 0; frame < 4; frame += 1) {
  let pixels = 0;
  const bytes = Buffer.alloc(64 * 64 * 4);
  for (let y = 0; y < 64; y += 1) for (let x = 0; x < 64; x += 1) {
    const offset = (y * gabumon.width + frame * 64 + x) * 4;
    const alpha = gabumon.data[offset + 3];
    assert(alpha === 0 || alpha === 255, `Gabumon frame ${frame} alpha`);
    if (alpha === 255) pixels += 1;
    bytes.set(gabumon.data.subarray(offset, offset + 4), (y * 64 + x) * 4);
  }
  assert(pixels > 200, `Gabumon view ${frame} is visible`);
  gabumonFrames.push(createHash('sha256').update(bytes).digest('hex'));
}
assert.equal(new Set(gabumonFrames).size, 4, 'Gabumon has four distinct project-authored views');
const gabumonWalk = PNG.sync.read(readFileSync('public/assets/sprites/gabumon-field-walk-v2.png'));
assert.equal(gabumonWalk.width, 256, 'Gabumon walk sheet width');
assert.equal(gabumonWalk.height, 256, 'Gabumon walk sheet height');
assert(licenses.includes('sprites/gabumon-field-walk-v2.png,'), 'Gabumon walk sheet provenance');
console.log('Day 08: legacy references, authored Gabumon views, Gazimon/Kuwagamon views, walk sheets and provenance passed');
