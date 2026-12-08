import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { PNG } from 'pngjs';

// The 1536×1024 painting is displayed at y=-100 inside a 1280×832 playable window.
const background = PNG.sync.read(await readFile(resolve('public/assets/backgrounds/file-island-forest-v1.png')));
const width = 40, height = 26, cell = 32, backgroundOffsetY = 100;
if (background.width !== 1536 || background.height !== 1024) throw new Error('Unexpected forest art dimensions');
const property = (name, type, value) => ({ name, type, value });
const object = (id, name, type, x, y, w, h, properties = []) => ({
  id, name, type, x, y, width: w, height: h, rotation: 0, visible: true, properties,
});
const tileLayer = (id, name, data) => ({ data, height, id, name, opacity: 1, type: 'tilelayer',
  visible: true, width, x: 0, y: 0 });
const objectLayer = (id, name, objects) => ({ draworder: 'topdown', id, name, objects,
  opacity: 1, type: 'objectgroup', visible: true, x: 0, y: 0 });
const area = width * height;
const ground = Array(area).fill(1), water = Array(area).fill(0);
const collision = Array(area).fill(2);
// Sample the warm artist-painted path; dark canopy and turquoise water remain blocked.
for (let y = 1; y < height - 1; y += 1) for (let x = 1; x < width - 1; x += 1) {
  let pathPixels = 0;
  for (let py = 0; py < cell; py += 4) for (let px = 0; px < cell; px += 4) {
    const offset = ((y * cell + py + backgroundOffsetY) * background.width + x * cell + px) * 4;
    const r = background.data[offset], g = background.data[offset + 1], b = background.data[offset + 2];
    if (r > 135 && r > g * 1.13 && g > b * 1.08 && g > 80) pathPixels += 1;
  }
  // A slightly wider threshold follows the painted, curved path instead of
  // turning its soft edges into square collision corners.
  if (pathPixels >= 14) collision[y * width + x] = 0;
}
// Clear path centrelines so all four foot collision probes pass along the narrow branches.
for (let x = 2; x <= 30; x += 1) for (const y of [5, 6]) collision[y * width + x] = 0;
for (let y = 7; y <= 14; y += 1) for (const x of [12, 13]) collision[y * width + x] = 0;
for (let y = 8; y <= 17; y += 1) for (const x of [33, 34]) collision[y * width + x] = 0;
for (let x = 35; x <= 38; x += 1) collision[19 * width + x] = 0;

const triggers = [
  object(1, 'west-return', 'exit', 64, 160, 32, 64,
    [property('toMap', 'string', 'sample-field'), property('spawnX', 'int', 320), property('spawnY', 'int', 180)]),
  object(2, 'sealed-east-pass', 'landmark', 37 * cell, 19 * cell, 32, 32,
    [property('landmarkId', 'string', 'forest-sealed-pass'),
      property('unlockFlag', 'string', 'forest-pass-open')]),
];
const roles = [
  ['courage', 6, 5], ['friendship', 10, 5], ['love', 17, 5], ['knowledge', 13, 9],
  ['purity', 20, 5], ['sincerity', 27, 5], ['hope', 32, 9], ['light', 12, 12],
];
const actors = roles.map(([roleId, x, y], index) => object(index + 3, String(roleId), 'npc',
  Number(x) * cell + 6, Number(y) * cell + 4, 20, 24, [property('roleId', 'string', roleId)]));
const monsters = [object(11, 'forest-roamer', 'monster', 24 * cell + 16, 5 * cell + 6, 20, 20,
  [property('monsterId', 'string', 'roamer-001'), property('minX', 'int', 23 * cell + 16),
    property('maxX', 'int', 25 * cell + 16), property('speed', 'int', 28)]),
  object(12, 'forest-kuwagamon', 'monster', 34 * cell + 16, 11 * cell + 6, 20, 20,
    [property('monsterId', 'string', 'boss-001'), property('minX', 'int', 33 * cell + 16),
      property('maxX', 'int', 34 * cell + 16), property('speed', 'int', 18)])];
const canopies = [
  object(13, 'west-path-leaves', 'canopy', 210, 280, 150, 150, [property('depth', 'int', 420)]),
  object(14, 'pond-path-leaves', 'canopy', 450, 255, 200, 170, [property('depth', 'int', 420)]),
  object(15, 'east-path-leaves', 'canopy', 865, 490, 165, 160, [property('depth', 'int', 660)]),
];
const glints = [[116, 599], [302, 619], [410, 654], [535, 705], [311, 739]]
  .map(([x, y], index) => object(16 + index, `pond-glint-${index + 1}`, 'water-glint',
    x, y, 10, 2));
const map = {
  compressionlevel: -1, height, width, infinite: false, orientation: 'orthogonal', renderorder: 'right-down',
  tiledversion: '1.11.0', tileheight: cell, tilewidth: cell, type: 'map', version: '1.10',
  layers: [tileLayer(1, 'ground', ground), tileLayer(2, 'water', water), tileLayer(3, 'collision', collision),
    objectLayer(4, 'foreground', canopies), objectLayer(5, 'triggers', triggers),
    objectLayer(6, 'actors', actors), objectLayer(7, 'monsters', monsters), objectLayer(8, 'lighting', glints)],
  nextlayerid: 9, nextobjectid: 21,
  tilesets: [{ columns: 12, firstgid: 1, image: '../tiles/environment-ground-32.png', imageheight: 384,
    imagewidth: 384, margin: 0, name: 'field-tiles', spacing: 0, tilecount: 144,
    tileheight: cell, tilewidth: cell }],
};
await writeFile(resolve('public/assets/maps/sample-grove.json'), `${JSON.stringify(map, null, 2)}\n`);
