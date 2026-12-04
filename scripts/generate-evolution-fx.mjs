import { readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';

const source = PNG.sync.read(readFileSync('public/assets/effects/source/evolution-courage-ai.png'));
const output = new PNG({ width: 512, height: 128, colorType: 6 });
const palette = ['#476979', '#84bed0', '#bd893e', '#eab84d', '#f6e49b', '#ffffff']
  .map((hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)));
const at = (image, x, y) => (y * image.width + x) * 4;
for (let frame = 0; frame < 4; frame++) {
  const x0 = Math.round(frame * source.width / 4);
  const x1 = Math.round((frame + 1) * source.width / 4);
  let left = x1, right = x0, top = source.height, bottom = 0;
  for (let y = 0; y < source.height; y += 2) for (let x = x0; x < x1; x += 2) {
    if (source.data[at(source, x, y) + 3] < 150) continue;
    left = Math.min(left, x); right = Math.max(right, x);
    top = Math.min(top, y); bottom = Math.max(bottom, y);
  }
  if (right < left || bottom < top) throw new Error(`Empty evolution frame ${frame}`);
  const scale = Math.min(112 / (right - left + 1), 112 / (bottom - top + 1));
  const width = Math.max(1, Math.round((right - left + 1) * scale));
  const height = Math.max(1, Math.round((bottom - top + 1) * scale));
  const ox = frame * 128 + Math.floor((128 - width) / 2);
  const oy = Math.floor((128 - height) / 2);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const sx = Math.min(right, left + Math.floor(x / scale));
    const sy = Math.min(bottom, top + Math.floor(y / scale));
    const si = at(source, sx, sy);
    if (source.data[si + 3] < 100) continue;
    const nearest = palette.reduce((best, candidate) => {
      const distance = candidate.reduce((sum, value, index) =>
        sum + (value - source.data[si + index]) ** 2, 0);
      return distance < best.distance ? { color: candidate, distance } : best;
    }, { color: palette[0], distance: Infinity }).color;
    output.data.set([...nearest, 255], at(output, ox + x, oy + y));
  }
}
writeFileSync('public/assets/effects/evolution-courage-frames.png', PNG.sync.write(output));
