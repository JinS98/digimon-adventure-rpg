import { readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';

const roles = ['courage', 'friendship', 'love', 'knowledge',
  'purity', 'sincerity', 'hope', 'light'];
const views = Object.fromEntries(['front', 'back', 'side'].map((view) => [view,
  PNG.sync.read(readFileSync(`public/assets/sprites/source/adventure-children-${view}-ai.png`))]));
const at = (image, x, y) => (y * image.width + x) * 4;

function bounds(image, index) {
  const column = index % 4;
  const row = Math.floor(index / 4);
  const x0 = Math.round(column * image.width / 4);
  const x1 = Math.round((column + 1) * image.width / 4);
  const y0 = Math.round(row * image.height / 2);
  const y1 = Math.round((row + 1) * image.height / 2);
  let left = x1, right = x0, top = y1, bottom = y0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    if (image.data[at(image, x, y) + 3] < 190) continue;
    left = Math.min(left, x); right = Math.max(right, x);
    top = Math.min(top, y); bottom = Math.max(bottom, y);
  }
  if (left > right) throw new Error(`Empty role cell ${index}`);
  return { left, right, top, bottom };
}

for (const [index, role] of roles.entries()) {
  const sheet = new PNG({ width: 256, height: 256, colorType: 6 });
  // Each row has an idle pose and three stepping poses. The source is still art;
  // alternate the feet and counter-swing the arms at pixel scale.
  for (const [row, direction] of ['front', 'back', 'side', 'side'].entries()) {
    const source = views[direction];
    const { left, right, top, bottom } = bounds(source, index);
    const scale = Math.min(38 / (right - left + 1), 46 / (bottom - top + 1));
    const width = Math.round((right - left + 1) * scale);
    const height = Math.round((bottom - top + 1) * scale);
    const mirror = row === 2;
    for (let frame = 0; frame < 4; frame++) {
      const bob = frame === 2 ? 1 : frame === 0 ? 0 : -1;
      const lean = frame === 1 ? -1 : frame === 3 ? 1 : 0;
      const x0 = frame * 64 + Math.floor((64 - width) / 2) + lean;
      const y0 = row * 64 + 58 - height + bob;
      for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
        const sx = left + Math.min(right - left, Math.floor((mirror ? width - 1 - x : x) / scale));
        const sy = top + Math.min(bottom - top, Math.floor(y / scale));
        const from = at(source, sx, sy);
        if (source.data[from + 3] < 190) continue;
        const stride = frame === 1 ? -1 : frame === 3 ? 1 : 0;
        const footShift = y > height * 0.76
          ? (row < 2 ? (x < width / 2 ? stride * 3 : -stride * 3) : stride * 3)
          : y > height * 0.3 && y < height * 0.63
            ? (x < width / 2 ? -stride : stride) : 0;
        const dx = x0 + x + footShift;
        if (dx < frame * 64 || dx >= (frame + 1) * 64) continue;
        const to = at(sheet, dx, y0 + y);
        sheet.data.set(source.data.subarray(from, from + 3), to);
        sheet.data[to + 3] = 255;
      }
    }
  }
  writeFileSync(`public/assets/sprites/adventure-player-${role}-views-v1.png`, PNG.sync.write(sheet));
}
