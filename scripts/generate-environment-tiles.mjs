import { PNG } from 'pngjs';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const CELL = 32;
const COLUMNS = 12;
const REGIONS = ['forest', 'meadow', 'beach'];
const palettes = {
  forest: { ground: ['#284a37', '#315941', '#3d6948', '#4c7850', '#71965c'],
    soil: ['#5a4336', '#70513b', '#8c6747', '#a47a51', '#c09562'],
    stone: ['#354c49', '#536761', '#71847a', '#9aa99a', '#c3c5aa'],
    water: ['#123e57', '#18536c', '#236c80', '#398b98', '#7db6b2'] },
  meadow: { ground: ['#416b3e', '#548347', '#67994f', '#80a959', '#aec273'],
    soil: ['#76513b', '#976b49', '#b7865b', '#d09d68', '#e4ba82'],
    stone: ['#59645a', '#758073', '#929d88', '#bdc2a6', '#ded9b5'],
    water: ['#18566a', '#25758a', '#3b91a0', '#61aeb3', '#aad4c7'] },
  beach: { ground: ['#98744e', '#b58d5d', '#d0a96e', '#e6c184', '#f2d69d'],
    soil: ['#685b46', '#846c50', '#a1845d', '#c29c6a', '#dfbc83'],
    stone: ['#596b67', '#798880', '#9ba99b', '#c4c7ac', '#e1dfbd'],
    water: ['#14586d', '#19768a', '#2c91a3', '#60b2bd', '#b8ded0'] },
};
const hex = (value) => [1, 3, 5].map((offset) => Number.parseInt(value.slice(offset, offset + 2), 16));
const rgb = Object.fromEntries(Object.entries(palettes).map(([region, materials]) =>
  [region, Object.fromEntries(Object.entries(materials).map(([material, colors]) =>
    [material, colors.map(hex)]))]));
const hash = (x, y, seed) => {
  let value = Math.imul(x + 17, 374761393) ^ Math.imul(y + 31, 668265263) ^ Math.imul(seed + 7, 2246822519);
  value = Math.imul(value ^ (value >>> 13), 1274126177);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
};
const fade = (value) => value * value * (3 - 2 * value);
const mix = (from, to, amount) => from + (to - from) * amount;
function periodicNoise(x, y, scale, seed) {
  const cells = CELL / scale;
  const gridX = x / scale, gridY = y / scale;
  const left = Math.floor(gridX), top = Math.floor(gridY);
  const fx = fade(gridX - left), fy = fade(gridY - top);
  const at = (gridLeft, gridTop) => hash((gridLeft % cells + cells) % cells,
    (gridTop % cells + cells) % cells, seed);
  return mix(mix(at(left, top), at(left + 1, top), fx),
    mix(at(left, top + 1), at(left + 1, top + 1), fx), fy);
}
const pixel = (tile, x, y, color, alpha = 255) => {
  if (x < 0 || x >= CELL || y < 0 || y >= CELL) return;
  const offset = (y * CELL + x) * 4;
  tile[offset] = color[0]; tile[offset + 1] = color[1]; tile[offset + 2] = color[2]; tile[offset + 3] = alpha;
};
const rect = (tile, x, y, width, height, color) => {
  for (let dy = 0; dy < height; dy += 1) for (let dx = 0; dx < width; dx += 1) pixel(tile, x + dx, y + dy, color);
};
const periodicShade = (x, y, seed) => {
  return periodicNoise(x, y, 16, seed) * .58
    + periodicNoise(x, y, 8, seed + 9) * .3
    + periodicNoise(x, y, 4, seed + 17) * .12;
};
function material(tile, colors, seed, phase = 0) {
  for (let y = 0; y < CELL; y += 1) for (let x = 0; x < CELL; x += 1) {
    const n = periodicShade(x, y, seed);
    const shade = n < .05 ? 0 : n < .24 ? 1 : n < .78 ? 2 : 3;
    pixel(tile, x, y, colors[shade]);
  }
  if (phase) for (let row = 0; row < 4; row += 1) {
    const y = (row * 9 + phase * 2 + 3) % CELL;
    const start = (row * 11 + phase * 5) % CELL;
    for (let dx = 0; dx < 8; dx += 1) pixel(tile, (start + dx) % CELL, y + (dx > 4 ? 1 : 0), colors[4]);
    for (let dx = 1; dx < 6; dx += 1) pixel(tile, (start + dx) % CELL, y + 2, colors[0]);
  }
}
function grassDetails(tile, colors, seed, count = 7) {
  for (let i = 0; i < count; i += 1) {
    const x = 4 + Math.floor(hash(i, seed, 4) * 24);
    const y = 5 + Math.floor(hash(seed, i, 5) * 22);
    pixel(tile, x, y, colors[3]); pixel(tile, x - 1, y - 1, colors[4]);
    pixel(tile, x + 1, y - 2, colors[4]); pixel(tile, x + 2, y, colors[1]);
    if (i % 3 === 0) pixel(tile, x, y + 1, colors[0]);
  }
}
function flower(tile, x, y, colors) {
  pixel(tile, x, y, colors[4]); pixel(tile, x - 1, y, colors[3]);
  pixel(tile, x + 1, y, colors[3]); pixel(tile, x, y - 1, colors[3]);
  pixel(tile, x, y + 1, colors[3]);
}
function pebbles(tile, colors, seed) {
  for (let i = 0; i < 5; i += 1) {
    const x = 4 + Math.floor(hash(seed, i, 20) * 23);
    const y = 4 + Math.floor(hash(i, seed, 21) * 23);
    rect(tile, x, y, 3 + i % 2, 2 + i % 2, colors[1]);
    rect(tile, x + 1, y, 2, 1, colors[3]);
  }
}
function transition(tile, from, to, seed, direction) {
  material(tile, from, 2);
  for (let y = 0; y < CELL; y += 1) for (let x = 0; x < CELL; x += 1) {
    const wave = Math.floor(hash(Math.floor(x / 3), Math.floor(y / 3), seed) * 5) - 2;
    const n = direction === 0 ? y : direction === 1 ? 31 - x : direction === 2 ? 31 - y
      : direction === 3 ? x : direction === 4 ? Math.max(x, y)
        : direction === 5 ? Math.max(31 - x, y) : direction === 6 ? Math.max(31 - x, 31 - y)
          : Math.max(x, 31 - y);
    if (n < 12 + wave) pixel(tile, x, y, to[periodicShade(x, y, seed + 3) > .55 ? 2 : 1]);
    else if (n < 15 + wave && hash(x, y, seed + 7) > .6) pixel(tile, x, y, to[3]);
  }
}
function makeGround(region, local) {
  const tile = new Uint8Array(CELL * CELL * 4);
  const p = rgb[region];
  if (local === 1 || (local >= 40 && local <= 43)) {
    material(tile, p.stone, local + 30); pebbles(tile, p.stone, local);
  } else if (local >= 2 && local <= 5) material(tile, p.water, 80, local - 1);
  else if (local >= 16 && local <= 23) {
    material(tile, p.soil, 40); pebbles(tile, p.soil, local);
  } else if (local >= 24 && local <= 31) transition(tile, p.ground, p.soil, local, local - 24);
  else if (local >= 32 && local <= 39) transition(tile, p.ground, p.water, local, local - 32);
  else {
    const variantSeed = local + REGIONS.indexOf(region) * 47;
    material(tile, p.ground, 2 + REGIONS.indexOf(region) * 47);
    grassDetails(tile, p.ground, variantSeed + 31, local === 0 ? 5 : 7);
    if (local >= 8 && local <= 15) flower(tile, 7 + (local * 3) % 18, 8 + (local * 7) % 17,
      local % 3 === 0 ? [p.ground[0], p.ground[1], p.ground[2], hex('#f6d69a'), hex('#fff0c5')]
        : [p.ground[0], p.ground[1], p.ground[2], hex('#9ab8a1'), hex('#d1dfb2')]);
    if (local >= 44) pebbles(tile, p.ground, local);
  }
  return tile;
}
function drawObject(index) {
  const tile = new Uint8Array(CELL * CELL * 4);
  const leaf = rgb.forest.ground, rock = rgb.forest.stone, sand = rgb.beach.ground;
  if (index < 4) {
    rect(tile, 14, 20, 5, 10, hex('#76523b')); rect(tile, 15, 21, 2, 7, hex('#a7774b'));
    for (const [x, y, radius] of [[15, 14, 11], [9, 17, 7], [22, 17, 7]])
      for (let dy = -radius; dy <= radius; dy += 1) for (let dx = -radius; dx <= radius; dx += 1)
        if (dx * dx + dy * dy < radius * radius && hash(x + dx, y + dy, index) > .08)
          pixel(tile, x + dx, y + dy, leaf[dy < 0 ? 3 : 1]);
    for (let i = 0; i < 16; i += 1) pixel(tile, 5 + Math.floor(hash(i, index, 2) * 22),
      5 + Math.floor(hash(index, i, 3) * 14), leaf[4]);
  } else if (index < 8) {
    for (let y = 10; y < 27; y += 1) for (let x = 5; x < 28; x += 1) {
      const ellipse = ((x - 16) / 12) ** 2 + ((y - 18) / 9) ** 2;
      if (ellipse < 1 && hash(x, y, index) > .05) pixel(tile, x, y, leaf[y < 16 ? 3 : 1]);
    }
    grassDetails(tile, leaf, index, 3);
  } else if (index < 12) {
    for (let y = 11; y < 27; y += 1) for (let x = 6; x < 27; x += 1) {
      const ellipse = ((x - 16) / 11) ** 2 + ((y - 19) / 8) ** 2;
      if (ellipse < 1) pixel(tile, x, y, rock[y < 15 ? 3 : y > 23 ? 0 : 2]);
    }
    rect(tile, 9, 16, 8, 1, rock[4]);
  } else if (index < 16) {
    rect(tile, 14, 20, 4, 9, hex('#80644a'));
    for (let i = 0; i < 5; i += 1) {
      const x = 6 + i * 4;
      rect(tile, x, 17 - i % 3 * 3, 2, 10, leaf[2]);
      pixel(tile, x - 1, 16 - i % 3 * 3, leaf[4]);
    }
  } else if (index < 20) {
    for (let i = 0; i < 9; i += 1) pixel(tile, 4 + Math.floor(hash(i, index, 1) * 24),
      4 + Math.floor(hash(index, i, 2) * 24), sand[3]);
    flower(tile, 16, 16, [sand[0], sand[1], sand[2], hex('#eaa5aa'), hex('#fff1b3')]);
  } else if (index < 24) {
    rect(tile, 14, 10, 4, 19, hex('#6c6f45'));
    for (let i = 0; i < 7; i += 1) rect(tile, 5 + i * 3, 8 + i % 3 * 3, 2, 8, hex('#929a55'));
  } else if (index < 28) {
    rect(tile, 10, 12, 13, 17, hex('#76523b'));
    rect(tile, 12, 13, 9, 3, hex('#b2804b'));
    rect(tile, 13, 17, 7, 2, hex('#513c33'));
  } else {
    for (let i = 0; i < 6; i += 1) {
      const x = 5 + Math.floor(hash(i, index, 1) * 23);
      const y = 10 + Math.floor(hash(index, i, 2) * 17);
      rect(tile, x, y, 4, 2, index % 2 ? sand[4] : rock[3]);
    }
  }
  return tile;
}
function blit(atlas, tile, index, columns) {
  const ox = index % columns * CELL, oy = Math.floor(index / columns) * CELL;
  for (let y = 0; y < CELL; y += 1) for (let x = 0; x < CELL; x += 1) {
    const source = (y * CELL + x) * 4;
    const target = ((oy + y) * atlas.width + ox + x) * 4;
    atlas.data.set(tile.subarray(source, source + 4), target);
  }
}
const output = resolve('public/assets/tiles');
await mkdir(output, { recursive: true });
const ground = new PNG({ width: 384, height: 384, colorType: 6 });
for (let index = 0; index < 144; index += 1)
  blit(ground, makeGround(REGIONS[Math.floor(index / 48)], index % 48), index, COLUMNS);
await writeFile(resolve(output, 'environment-ground-32.png'), PNG.sync.write(ground));
const objects = new PNG({ width: 256, height: 128, colorType: 6 });
for (let index = 0; index < 32; index += 1) blit(objects, drawObject(index), index, 8);
await writeFile(resolve(output, 'environment-objects-32.png'), PNG.sync.write(objects));
