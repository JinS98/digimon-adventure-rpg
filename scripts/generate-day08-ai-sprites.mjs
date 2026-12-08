import { readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';

const assets = [
  { id: 'gazimon', cell: 64, source: 'gazimon-ai-turnaround.png' },
  { id: 'kuwagamon', cell: 160, source: 'kuwagamon-ai-turnaround.png' },
];

function alphaBounds(source, xStart, width) {
  let left = width; let top = source.height; let right = -1; let bottom = -1;
  for (let y = 0; y < source.height; y++) for (let x = xStart; x < xStart + width; x++) {
    if (source.data[(y * source.width + x) * 4 + 3] < 64) continue;
    left = Math.min(left, x - xStart); top = Math.min(top, y);
    right = Math.max(right, x - xStart); bottom = Math.max(bottom, y);
  }
  if (right < left) throw new Error('Turnaround view is empty');
  return { left, top, width: right - left + 1, height: bottom - top + 1 };
}

function placeView(sheet, source, viewIndex, cell) {
  const viewWidth = source.width / 4;
  if (!Number.isInteger(viewWidth)) throw new Error('Turnaround must have four equal views');
  const bounds = alphaBounds(source, viewIndex * viewWidth, viewWidth);
  const margin = cell >= 128 ? 12 : 5;
  const scale = Math.min((cell - margin * 2) / bounds.width, (cell - margin * 2) / bounds.height);
  const width = Math.max(1, Math.round(bounds.width * scale));
  const height = Math.max(1, Math.round(bounds.height * scale));
  const offsetX = viewIndex * cell + Math.floor((cell - width) / 2);
  const offsetY = cell - margin - height;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const sx = viewIndex * viewWidth + bounds.left + Math.min(bounds.width - 1, Math.floor(x / scale));
    const sy = bounds.top + Math.min(bounds.height - 1, Math.floor(y / scale));
    const from = (sy * source.width + sx) * 4;
    const alpha = source.data[from + 3];
    const to = ((offsetY + y) * sheet.width + offsetX + x) * 4;
    if (alpha < 96) continue;
    sheet.data[to] = source.data[from] & 0xf0;
    sheet.data[to + 1] = source.data[from + 1] & 0xf0;
    sheet.data[to + 2] = source.data[from + 2] & 0xf0;
    sheet.data[to + 3] = 255;
  }
}

for (const asset of assets) {
  const sourcePath = `public/assets/sprites/source/day08/${asset.source}`;
  const source = PNG.sync.read(readFileSync(sourcePath));
  if (source.width % 4 !== 0) throw new Error(`${asset.id} source width must split into four views`);
  const sheet = new PNG({ width: asset.cell * 4, height: asset.cell, colorType: 6 });
  for (let view = 0; view < 4; view++) placeView(sheet, source, view, asset.cell);
  writeFileSync(`public/assets/sprites/${asset.id}-views-v2.png`, PNG.sync.write(sheet));
}
