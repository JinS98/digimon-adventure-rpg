import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';

const sourcePath = 'public/assets/sprites/source/greymon-adventure-ai-v1.png';
const outputPath = 'public/assets/sprites/greymon-adventure-views-v1.png';
const source = PNG.sync.read(readFileSync(sourcePath));
const frameCount = 4;
const cell = 96;
assert.equal(source.width % frameCount, 0, 'turnaround width must divide into four views');
const sourceCellWidth = source.width / frameCount;
const atlas = new PNG({ width: cell * frameCount, height: cell, colorType: 6 });

for (let frame = 0; frame < frameCount; frame += 1) {
  const left = frame * sourceCellWidth;
  const matte = new Uint8Array(sourceCellWidth * source.height);
  const queue = [];
  const isDark = (x, y) => {
    const offset = ((y * source.width) + left + x) * 4;
    return source.data[offset + 3] >= 245 && source.data[offset] < 20
      && source.data[offset + 1] < 20 && source.data[offset + 2] < 20;
  };
  const addMatte = (x, y) => {
    const index = y * sourceCellWidth + x;
    if (matte[index] || !isDark(x, y)) return;
    matte[index] = 1;
    queue.push(index);
  };
  for (let x = 0; x < sourceCellWidth; x += 1) {
    addMatte(x, 0);
    addMatte(x, source.height - 1);
  }
  for (let y = 1; y < source.height - 1; y += 1) {
    addMatte(0, y);
    addMatte(sourceCellWidth - 1, y);
  }
  for (let cursor = 0; cursor < queue.length; cursor += 1) {
    const index = queue[cursor];
    const x = index % sourceCellWidth;
    const y = Math.floor(index / sourceCellWidth);
    if (x > 0) addMatte(x - 1, y);
    if (x + 1 < sourceCellWidth) addMatte(x + 1, y);
    if (y > 0) addMatte(x, y - 1);
    if (y + 1 < source.height) addMatte(x, y + 1);
  }
  let minX = sourceCellWidth; let minY = source.height; let maxX = -1; let maxY = -1;
  for (let y = 0; y < source.height; y += 1) for (let x = 0; x < sourceCellWidth; x += 1) {
    const alpha = source.data[((y * source.width) + left + x) * 4 + 3];
    if (alpha < 245 || matte[y * sourceCellWidth + x]) continue;
    minX = Math.min(minX, x); minY = Math.min(minY, y);
    maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
  }
  assert(maxX >= minX && maxY >= minY, `Greymon frame ${frame} is empty`);
  const width = maxX - minX + 1;
  const height = maxY - minY + 1;
  const scale = Math.min((cell - 8) / width, 90 / height);
  const drawWidth = Math.round(width * scale);
  const drawHeight = Math.round(height * scale);
  const drawX = frame * cell + Math.floor((cell - drawWidth) / 2);
  const drawY = cell - 4 - drawHeight;
  for (let y = 0; y < drawHeight; y += 1) for (let x = 0; x < drawWidth; x += 1) {
    const sourceX = left + minX + Math.min(width - 1, Math.floor(x / scale));
    const sourceY = minY + Math.min(height - 1, Math.floor(y / scale));
    if (matte[sourceY * sourceCellWidth + sourceX - left]) continue;
    const from = ((sourceY * source.width) + sourceX) * 4;
    const to = (((drawY + y) * atlas.width) + drawX + x) * 4;
    atlas.data[to] = source.data[from];
    atlas.data[to + 1] = source.data[from + 1];
    atlas.data[to + 2] = source.data[from + 2];
    atlas.data[to + 3] = 255;
  }
  const cleanupSource = Uint8Array.from(atlas.data);
  for (let y = 1; y < cell - 1; y += 1) for (let x = frame * cell + 1; x < (frame + 1) * cell - 1; x += 1) {
    const offset = (y * atlas.width + x) * 4;
    if (atlas.data[offset] > 24 || atlas.data[offset + 1] > 24 || atlas.data[offset + 2] > 24) continue;
    let touchesColor = false;
    for (let dy = -1; dy <= 1 && !touchesColor; dy += 1) for (let dx = -1; dx <= 1; dx += 1) {
      const neighborX = x + dx;
      const neighborY = y + dy;
      if (neighborX < frame * cell || neighborX >= (frame + 1) * cell) continue;
      const neighbor = (neighborY * atlas.width + neighborX) * 4;
      if (cleanupSource[neighbor + 3] === 255
        && (cleanupSource[neighbor] > 48 || cleanupSource[neighbor + 1] > 48 || cleanupSource[neighbor + 2] > 48)) {
        touchesColor = true;
        break;
      }
    }
    if (!touchesColor) atlas.data[offset + 3] = 0;
  }
}

writeFileSync(outputPath, PNG.sync.write(atlas));
console.log(`Greymon 4-view sheet generated: ${outputPath} (${atlas.width}x${atlas.height})`);
