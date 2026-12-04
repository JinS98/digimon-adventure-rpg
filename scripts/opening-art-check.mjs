import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';

const art = [
  ['backgrounds/summer-camp-v2.png', 768, 512],
  ['backgrounds/summer-camp-aurora-v1.png', 768, 512],
  ['backgrounds/first-field-v2.png', 960, 640],
  ['backgrounds/file-island-forest-v2.png', 1536, 1024],
];
const licenses = readFileSync('public/assets/licenses.csv', 'utf8');
const riftPath = 'effects/camp-rift-v1.png';
const rift = PNG.sync.read(readFileSync(`public/assets/${riftPath}`));
assert.deepEqual([rift.width, rift.height], [256, 256]);
assert(licenses.includes(riftPath));
assert(licenses.includes('effects/source/camp-rift-ai.png'));
assert(licenses.includes('backgrounds/source/summer-camp-aurora-ai.png'));
let transparent = 0, luminous = 0;
for (let pixel = 0; pixel < rift.data.length; pixel += 4) {
  if (rift.data[pixel + 3] < 20) transparent++;
  if (rift.data[pixel + 3] > 180 && rift.data[pixel + 1] > 130) luminous++;
}
assert(transparent > 10000 && luminous > 1000, 'Camp rift must have transparent edges and bright core');
for (const [path, width, height] of art) {
  const image = PNG.sync.read(readFileSync(`public/assets/${path}`));
  assert.deepEqual([image.width, image.height], [width, height], path);
  const colors = new Set();
  for (let y = 0; y < image.height; y += 5) for (let x = 0; x < image.width; x += 5) {
    const at = (y * image.width + x) * 4;
    assert.equal(image.data[at + 3], 255, `${path} must be opaque`);
    colors.add(`${image.data[at]},${image.data[at + 1]},${image.data[at + 2]}`);
  }
  assert(colors.size > 1000, `${path} lacks painted detail`);
  assert(licenses.includes(path), `${path} missing license record`);
}

const sheetPath = 'sprites/adventure-children-front-v1.png';
const sheet = PNG.sync.read(readFileSync(`public/assets/${sheetPath}`));
assert.deepEqual([sheet.width, sheet.height], [384, 64]);
assert(licenses.includes(sheetPath));
const agumonPath = 'sprites/agumon-adventure-views-v2.png';
const agumon = PNG.sync.read(readFileSync(`public/assets/${agumonPath}`));
assert.deepEqual([agumon.width, agumon.height], [256, 64]);
assert(licenses.includes(agumonPath));
for (let frame = 0; frame < 4; frame++) {
  let pixels = 0;
  for (let y = 0; y < 64; y++) for (let x = frame * 64; x < (frame + 1) * 64; x++)
    if (agumon.data[(y * agumon.width + x) * 4 + 3] > 200) pixels++;
  assert(pixels > 120, `Agumon direction ${frame} empty`);
}
for (const id of ['agumon', 'gabumon', 'piyomon', 'tentomon', 'palmon',
  'gomamon', 'patamon', 'gatomon', 'roamer']) {
  const path = `sprites/${id}-field-walk-v1.png`;
  const walk = PNG.sync.read(readFileSync(`public/assets/${path}`));
  assert.deepEqual([walk.width, walk.height], [256, 256]);
  assert(licenses.includes(path));
  for (let direction = 0; direction < 4; direction++) {
    let visible = 0;
    for (let y = direction * 64; y < direction * 64 + 64; y++)
      for (let x = 64; x < 128; x++)
        if (walk.data[(y * walk.width + x) * 4 + 3] > 200) visible++;
    assert(visible > 80, `${id} walk direction ${direction} empty`);
  }
}
const roles = ['courage', 'friendship', 'love', 'knowledge',
  'purity', 'sincerity', 'hope', 'light'];
for (const [index, role] of roles.entries()) {
  let pixels = 0;
  for (let y = 0; y < 64; y++) for (let x = index * 48; x < (index + 1) * 48; x++)
    if (sheet.data[(y * sheet.width + x) * 4 + 3] > 200) pixels++;
  assert(pixels > 120, `${role} sprite empty`);
  const path = `portraits/adventure-${role}-v1.png`;
  const portrait = PNG.sync.read(readFileSync(`public/assets/${path}`));
  assert.deepEqual([portrait.width, portrait.height], [48, 48]);
  assert(licenses.includes(path));
  for (const expression of ['curious', 'cheerful']) {
    const expressionPath = `portraits/adventure-${role}-${expression}-v1.png`;
    const variant = PNG.sync.read(readFileSync(`public/assets/${expressionPath}`));
    assert.deepEqual([variant.width, variant.height], [48, 48]);
    assert(licenses.includes(expressionPath));
    let changed = 0;
    let visible = 0;
    for (let pixel = 0; pixel < variant.data.length; pixel += 4) {
      if (variant.data[pixel + 3] > 200) visible++;
      if (variant.data.subarray(pixel, pixel + 4).some((value, offset) =>
        value !== portrait.data[pixel + offset])) changed++;
    }
    assert(visible > 200 && changed > 150, `${role} ${expression} portrait absent or unchanged`);
  }
  const playerPath = `sprites/adventure-player-${role}-views-v1.png`;
  const player = PNG.sync.read(readFileSync(`public/assets/${playerPath}`));
  assert.deepEqual([player.width, player.height], [256, 256]);
  assert(licenses.includes(playerPath));
  for (let row = 0; row < 4; row++) {
    let visible = 0;
    for (let y = row * 64; y < (row + 1) * 64; y++)
      for (let x = 0; x < 64; x++)
        if (player.data[(y * player.width + x) * 4 + 3] > 200) visible++;
    assert(visible > 120, `${role} direction ${row} empty`);
  }
  const npcPath = `sprites/adventure-npc-${role}-views-v1.png`;
  const npc = PNG.sync.read(readFileSync(`public/assets/${npcPath}`));
  assert.deepEqual([npc.width, npc.height], [192, 256]);
  assert(licenses.includes(npcPath));
  for (let row = 0; row < 4; row++) for (let frame = 0; frame < 4; frame++) {
    let visible = 0;
    for (let y = row * 64; y < row * 64 + 64; y++)
      for (let x = frame * 48; x < frame * 48 + 48; x++)
        if (npc.data[(y * npc.width + x) * 4 + 3] > 200) visible++;
    assert(visible > 120, `${role} NPC row ${row} frame ${frame} empty`);
  }
}
for (const expression of ['curious', 'cheerful'])
  assert(licenses.includes(`sprites/source/adventure-children-${expression}-ai.png`));
console.log('Opening art: three painted maps and aurora variant, transparent rift, Agumon, eight four-way NPCs, 24 portraits, role players and field walk sheets');
