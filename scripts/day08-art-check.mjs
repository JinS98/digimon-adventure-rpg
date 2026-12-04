import assert from 'node:assert/strict';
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
console.log('Day 08: ten sheets, forty visible frames, source provenance passed');
