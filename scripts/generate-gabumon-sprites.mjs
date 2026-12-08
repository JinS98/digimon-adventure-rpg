import { readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';

const source = PNG.sync.read(readFileSync('public/assets/sprites/source/gabumon-adventure-ai-v1.png'));
if (source.width < 4 || source.height < 4) throw new Error('Gabumon turnaround source is empty');

const cell = 64;
const sheet = new PNG({ width: cell * 4, height: cell, colorType: 6 });
for (let view = 0; view < 4; view += 1) {
  const startX = Math.floor(view * source.width / 4);
  const endX = Math.floor((view + 1) * source.width / 4);
  const viewWidth = endX - startX;
  let left = viewWidth; let top = source.height; let right = -1; let bottom = -1;
  for (let y = 0; y < source.height; y += 1) for (let x = startX; x < endX; x += 1) {
    if (source.data[(y * source.width + x) * 4 + 3] < 96) continue;
    left = Math.min(left, x - startX);
    top = Math.min(top, y);
    right = Math.max(right, x - startX);
    bottom = Math.max(bottom, y);
  }
  if (right < left) throw new Error(`Gabumon view ${view} is empty`);
  const boundsWidth = right - left + 1;
  const boundsHeight = bottom - top + 1;
  const scale = Math.min((cell - 10) / boundsWidth, (cell - 9) / boundsHeight);
  const width = Math.max(1, Math.round(boundsWidth * scale));
  const height = Math.max(1, Math.round(boundsHeight * scale));
  const offsetX = view * cell + Math.floor((cell - width) / 2);
  const offsetY = cell - 5 - height;
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) {
    const sx = startX + left + Math.min(boundsWidth - 1, Math.floor(x / scale));
    const sy = top + Math.min(boundsHeight - 1, Math.floor(y / scale));
    const from = (sy * source.width + sx) * 4;
    if (source.data[from + 3] < 96) continue;
    const to = ((offsetY + y) * sheet.width + offsetX + x) * 4;
    sheet.data[to] = source.data[from] & 0xf0;
    sheet.data[to + 1] = source.data[from + 1] & 0xf0;
    sheet.data[to + 2] = source.data[from + 2] & 0xf0;
    sheet.data[to + 3] = 255;
  }
}

writeFileSync('public/assets/sprites/gabumon-views-v2.png', PNG.sync.write(sheet));
console.log('Generated Gabumon 4-view runtime sheet: 256x64, nearest-neighbor 64x64 cells');
