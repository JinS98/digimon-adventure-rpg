import { readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';

// Source filenames are the credited first frames listed in licenses.csv.
// Direction gaps are explicit in src/data/digimonSprites.ts.
const art = {
  gabumon: { cell: 64, down: 'gabumon-0', up: 'gabumon-1', side: 'gabumon-0' },
  piyomon: { cell: 64, down: 'biyomon-1', up: 'biyomon-0', side: 'biyomon-0' },
  tentomon: { cell: 64, down: 'tentomon-0', up: 'tentomon-1', side: 'tentomon-0' },
  palmon: { cell: 64, down: 'palmon-0', up: 'palmon-1', side: 'palmon-0' },
  gomamon: { cell: 64, down: 'gomamon-2', up: 'gomamon-1', side: 'gomamon-1' },
  patamon: { cell: 64, down: 'patamon-2', up: 'patamon-3', side: 'patamon-0' },
  gatomon: { cell: 64, down: 'gatomon-0', up: 'gatomon-0', side: 'gatomon-0' },
  roamer: { cell: 64, down: 'gazimon-0', up: 'gazimon-0', side: 'gazimon-0' },
  guardian: { cell: 160, down: 'kuwagamon-0', up: 'kuwagamon-0', side: 'kuwagamon-0' },
  garurumon: { cell: 160, down: 'garurumon-0', up: 'garurumon-0', side: 'garurumon-0' },
};

function opaqueBounds(image) {
  let left = image.width; let top = image.height; let right = -1; let bottom = -1;
  for (let y = 0; y < image.height; y++) for (let x = 0; x < image.width; x++) {
    if (image.data[(y * image.width + x) * 4 + 3] < 32) continue;
    left = Math.min(left, x); top = Math.min(top, y);
    right = Math.max(right, x); bottom = Math.max(bottom, y);
  }
  if (right < left) throw new Error('Empty source sprite');
  return { left, top, width: right - left + 1, height: bottom - top + 1 };
}

function place(sheet, frame, source, cell, mirrored) {
  const box = opaqueBounds(source);
  const scale = Math.min((cell - 8) / box.width, (cell - 10) / box.height);
  const width = Math.max(1, Math.round(box.width * scale));
  const height = Math.max(1, Math.round(box.height * scale));
  const offsetX = frame * cell + Math.floor((cell - width) / 2);
  const offsetY = cell - 5 - height;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const sx = box.left + Math.min(box.width - 1,
      Math.floor((mirrored ? width - 1 - x : x) / scale));
    const sy = box.top + Math.min(box.height - 1, Math.floor(y / scale));
    const from = (sy * source.width + sx) * 4;
    const to = ((offsetY + y) * sheet.width + offsetX + x) * 4;
    sheet.data.set(source.data.subarray(from, from + 4), to);
  }
}

for (const [id, config] of Object.entries(art)) {
  const sheet = new PNG({ width: config.cell * 4, height: config.cell, colorType: 6 });
  for (const [frame, sourceName, mirror] of [
    [0, config.down, false], [1, config.up, false],
    [2, config.side, true], [3, config.side, false],
  ]) {
    const source = PNG.sync.read(readFileSync(`public/assets/sprites/source/day08/${sourceName}.png`));
    place(sheet, frame, source, config.cell, mirror);
  }
  writeFileSync(`public/assets/sprites/${id}-fan-views.png`, PNG.sync.write(sheet));
}
