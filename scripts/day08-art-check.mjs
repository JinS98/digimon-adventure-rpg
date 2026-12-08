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
console.log('Day 08: legacy mappings, four project-authored views per encounter Digimon, field walk sheet, and provenance passed');
