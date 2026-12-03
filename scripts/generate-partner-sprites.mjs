import { readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';

// Composes credited fan pixel art into the game's fixed frame contract.
// The site grants project use for its fan pixels; character IP remains separate.
const forms = {
  agumon: {
    cell: 64, maxHeight: 52,
    front: 'public/assets/sprites/source/agumon-front-talia.png',
    side: 'public/assets/sprites/source/agumon-side-fenrir.png',
  },
  greymon: {
    cell: 96, maxHeight: 89,
    front: 'public/assets/sprites/source/greymon-front-koji.png',
    side: 'public/assets/sprites/source/greymon-side-fenrir.png',
  },
};

function bounds(png) {
  let left = png.width; let top = png.height; let right = -1; let bottom = -1;
  for (let y = 0; y < png.height; y++) for (let x = 0; x < png.width; x++) {
    if (png.data[(y * png.width + x) * 4 + 3] === 0) continue;
    left = Math.min(left, x); top = Math.min(top, y);
    right = Math.max(right, x); bottom = Math.max(bottom, y);
  }
  if (right < left) throw new Error('Source art is empty');
  return { left, top, width: right - left + 1, height: bottom - top + 1 };
}

function drawFrame(atlas, frame, source, cell, maxHeight, mirror = false) {
  const box = bounds(source);
  const scale = Math.min((cell - 6) / box.width, maxHeight / box.height);
  const width = Math.round(box.width * scale);
  const height = Math.round(box.height * scale);
  const startX = frame * cell + Math.floor((cell - width) / 2);
  const startY = cell - 5 - height;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const sourceX = box.left + Math.min(box.width - 1, Math.floor((mirror ? width - x - 1 : x) / scale));
    const sourceY = box.top + Math.min(box.height - 1, Math.floor(y / scale));
    const from = (sourceY * source.width + sourceX) * 4;
    const to = ((startY + y) * atlas.width + startX + x) * 4;
    atlas.data[to] = source.data[from];
    atlas.data[to + 1] = source.data[from + 1];
    atlas.data[to + 2] = source.data[from + 2];
    atlas.data[to + 3] = source.data[from + 3];
  }
}

for (const [form, config] of Object.entries(forms)) {
  const front = PNG.sync.read(readFileSync(config.front));
  const side = PNG.sync.read(readFileSync(config.side));
  const atlas = new PNG({ width: config.cell * 4, height: config.cell, colorType: 6 });
  drawFrame(atlas, 0, front, config.cell, config.maxHeight); // down: front/three-quarter
  drawFrame(atlas, 1, side, config.cell, config.maxHeight); // up: temporary side view, back art pending
  drawFrame(atlas, 2, side, config.cell, config.maxHeight, true);
  drawFrame(atlas, 3, side, config.cell, config.maxHeight);
  writeFileSync(`public/assets/sprites/${form}-fan-views.png`, PNG.sync.write(atlas));
}
