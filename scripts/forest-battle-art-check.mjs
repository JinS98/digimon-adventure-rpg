import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';

const file = 'backgrounds/forest-battle-arena-v2.png';
const image = PNG.sync.read(readFileSync(`public/assets/${file}`));
const foregroundFile = 'backgrounds/forest-battle-foreground-v2.png';
const foreground = PNG.sync.read(readFileSync(`public/assets/${foregroundFile}`));
const licenses = readFileSync('public/assets/licenses.csv', 'utf8');
assert(licenses.includes(file) && licenses.includes('backgrounds/source/forest-battle-arena-ai-v2.png'));
assert(licenses.includes(foregroundFile) && licenses.includes('backgrounds/source/forest-battle-foreground-ai-v2.png'));
assert.equal(image.width, 640);
assert.equal(image.height, 360);
assert.equal(foreground.width, 640);
assert.equal(foreground.height, 360);

function pixel(x, y) {
  const offset = (y * image.width + x) * 4;
  return [...image.data.subarray(offset, offset + 4)];
}

const colors = new Set();
for (let y = 0; y < image.height; y++) for (let x = 0; x < image.width; x++) {
  const [r, g, b, a] = pixel(x, y);
  assert.equal(a, 255, 'arena must be full-bleed');
  colors.add((r << 16) | (g << 8) | b);
}
assert(colors.size > 1000, 'arena must contain painted detail');
for (const [x, y] of [[320, 95], [320, 250]]) {
  const [r, g, b] = pixel(x, y);
  assert(Math.max(r, g, b) - Math.min(r, g, b) < 30, `rock center ${x},${y}`);
}
for (const [x, y] of [[180, 180], [460, 180]]) {
  const [r, g, b] = pixel(x, y);
  assert(r > 180 && g > 120 && b < 210, `clear spawn ${x},${y}`);
}
function foregroundAlpha(x, y) {
  return foreground.data[(y * foreground.width + x) * 4 + 3];
}
for (const [x, y] of [[180, 180], [460, 180], [320, 310]])
  assert.equal(foregroundAlpha(x, y), 0, `central combat lane ${x},${y} stays clear`);
assert(foregroundAlpha(20, 330) > 100 && foregroundAlpha(620, 330) > 100,
  'foreground leaves cover both lower corners');
console.log('Forest battle arena: 640x360, two rocks, clear spawns and transparent depth foliage');
