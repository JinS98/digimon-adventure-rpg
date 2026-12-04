import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';

const source = PNG.sync.read(readFileSync('public/assets/sprites/source/adventure-children-front-ai.png'));
const sheet = new PNG({ width: 8 * 48, height: 64, colorType: 6 });
const sample = (image, x, y) => (y * image.width + x) * 4;
const roles = ['courage', 'friendship', 'love', 'knowledge',
  'purity', 'sincerity', 'hope', 'light'];
mkdirSync('public/assets/portraits', { recursive: true });
for (let frame = 0; frame < 8; frame++) {
  const column = frame % 4;
  const row = Math.floor(frame / 4);
  const x0 = Math.round(column * source.width / 4);
  const x1 = Math.round((column + 1) * source.width / 4);
  const y0 = Math.round(row * source.height / 2);
  const y1 = Math.round((row + 1) * source.height / 2);
  let left = x1, right = x0, top = y1, bottom = y0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    if (source.data[sample(source, x, y) + 3] < 190) continue;
    left = Math.min(left, x); right = Math.max(right, x);
    top = Math.min(top, y); bottom = Math.max(bottom, y);
  }
  if (left > right) throw new Error(`Empty child frame ${frame}`);
  const scale = Math.min(36 / (right - left + 1), 44 / (bottom - top + 1));
  const width = Math.max(1, Math.round((right - left + 1) * scale));
  const height = Math.max(1, Math.round((bottom - top + 1) * scale));
  const destX = frame * 48 + Math.floor((48 - width) / 2);
  const destY = 60 - height;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const sx = Math.min(right, left + Math.floor(x / scale));
    const sy = Math.min(bottom, top + Math.floor(y / scale));
    const from = sample(source, sx, sy);
    if (source.data[from + 3] < 190) continue;
    const to = sample(sheet, destX + x, destY + y);
    sheet.data.set(source.data.subarray(from, from + 3), to);
    sheet.data[to + 3] = 255;
  }
  const portrait = new PNG({ width: 48, height: 48, colorType: 6 });
  const faceSize = Math.max(right - left + 20, Math.round((bottom - top) * 0.53));
  const faceLeft = Math.round((left + right - faceSize) / 2);
  const faceTop = top - 4;
  for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
    const sx = faceLeft + Math.floor((x + 0.5) * faceSize / 48);
    const sy = faceTop + Math.floor((y + 0.5) * faceSize / 48);
    if (sx < x0 || sx >= x1 || sy < y0 || sy >= y1) continue;
    const from = sample(source, sx, sy);
    if (source.data[from + 3] < 190) continue;
    const to = sample(portrait, x, y);
    portrait.data.set(source.data.subarray(from, from + 3), to);
    portrait.data[to + 3] = 255;
  }
  writeFileSync(`public/assets/portraits/adventure-${roles[frame]}-v1.png`, PNG.sync.write(portrait));
}
writeFileSync('public/assets/sprites/adventure-children-front-v1.png', PNG.sync.write(sheet));
