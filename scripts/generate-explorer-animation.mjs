import { readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';

const source = PNG.sync.read(readFileSync('public/assets/sprites/source/explorer-adventure-grid-ai.png'));
const cell = 64;
const atlas = new PNG({ width: cell * 4, height: cell * 4, colorType: 6 });

for (let row = 0; row < 4; row++) for (let column = 0; column < 4; column++) {
  const startX = Math.round(column * source.width / 4);
  const endX = Math.round((column + 1) * source.width / 4);
  const startY = Math.round(row * source.height / 4);
  const endY = Math.round((row + 1) * source.height / 4);
  let left = endX; let right = -1; let top = endY; let bottom = -1;
  for (let y = startY; y < endY; y++) for (let x = startX; x < endX; x++) {
    if (source.data[(y * source.width + x) * 4 + 3] < 128) continue;
    left = Math.min(left, x); right = Math.max(right, x);
    top = Math.min(top, y); bottom = Math.max(bottom, y);
  }
  if (right < left) throw new Error(`Empty explorer pose ${row}:${column}`);
  const sourceWidth = right - left + 1;
  const sourceHeight = bottom - top + 1;
  const scale = 48 / sourceHeight;
  const width = Math.round(sourceWidth * scale);
  for (let y = 0; y < 48; y++) for (let x = 0; x < width; x++) {
    const sampleX = left + Math.min(sourceWidth - 1, Math.floor(x / scale));
    const sampleY = top + Math.min(sourceHeight - 1, Math.floor(y / scale));
    const input = (sampleY * source.width + sampleX) * 4;
    if (source.data[input + 3] < 128) continue;
    const output = ((row * cell + 10 + y) * atlas.width + column * cell + Math.floor((cell - width) / 2) + x) * 4;
    atlas.data.set(source.data.subarray(input, input + 3), output);
    atlas.data[output + 3] = 255;
  }
}

writeFileSync('public/assets/sprites/explorer-adventure-views.png', PNG.sync.write(atlas));
