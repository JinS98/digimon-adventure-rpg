import { readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';

const source = PNG.sync.read(readFileSync('public/assets/sprites/source/agumon-adventure-ai-v2.png'));
const sheet = new PNG({ width: 256, height: 64, colorType: 6 });
const sourceFrameOrder = [0, 1, 2, 3]; // down, up, left, right
const at = (image, x, y) => (y * image.width + x) * 4;

for (const [frame, sourceFrame] of sourceFrameOrder.entries()) {
  const minX = Math.round(sourceFrame * source.width / 4);
  const maxX = Math.round((sourceFrame + 1) * source.width / 4);
  let left = maxX, right = minX, top = source.height, bottom = 0;
  for (let y = 0; y < source.height; y++) for (let x = minX; x < maxX; x++) {
    if (source.data[at(source, x, y) + 3] < 230) continue;
    left = Math.min(left, x); right = Math.max(right, x);
    top = Math.min(top, y); bottom = Math.max(bottom, y);
  }
  if (left > right) throw new Error(`Empty Agumon frame ${frame}`);
  const scale = Math.min(58 / (right - left + 1), 52 / (bottom - top + 1));
  const width = Math.round((right - left + 1) * scale);
  const height = Math.round((bottom - top + 1) * scale);
  const x0 = frame * 64 + Math.floor((64 - width) / 2);
  const y0 = 59 - height;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const sx = left + Math.min(right - left, Math.floor(x / scale));
    const sy = top + Math.min(bottom - top, Math.floor(y / scale));
    const from = at(source, sx, sy);
    if (source.data[from + 3] < 230) continue;
    const to = at(sheet, x0 + x, y0 + y);
    sheet.data.set(source.data.subarray(from, from + 3), to);
    sheet.data[to + 3] = 255;
  }
}
writeFileSync('public/assets/sprites/agumon-adventure-views-v2.png', PNG.sync.write(sheet));
