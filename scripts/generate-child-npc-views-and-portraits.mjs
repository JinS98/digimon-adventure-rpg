import { readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';

const roles = ['courage', 'friendship', 'love', 'knowledge',
  'purity', 'sincerity', 'hope', 'light'];
const neutral = PNG.sync.read(readFileSync('public/assets/sprites/source/adventure-children-front-ai.png'));
const sample = (image, x, y) => (y * image.width + x) * 4;

for (const [index, role] of roles.entries()) {
  const player = PNG.sync.read(readFileSync(`public/assets/sprites/adventure-player-${role}-views-v1.png`));
  const npc = new PNG({ width: 4 * 48, height: 4 * 64, colorType: 6 });
  for (let row = 0; row < 4; row++) for (let frame = 0; frame < 4; frame++)
    for (let y = 0; y < 64; y++) for (let x = 0; x < 48; x++) {
      const from = sample(player, frame * 64 + x + 8, row * 64 + y);
      const to = sample(npc, frame * 48 + x, row * 64 + y);
      npc.data.set(player.data.subarray(from, from + 4), to);
    }
  writeFileSync(`public/assets/sprites/adventure-npc-${role}-views-v1.png`, PNG.sync.write(npc));

  const column = index % 4;
  const row = Math.floor(index / 4);
  const x0 = Math.round(column * neutral.width / 4);
  const x1 = Math.round((column + 1) * neutral.width / 4);
  const y0 = Math.round(row * neutral.height / 2);
  const y1 = Math.round((row + 1) * neutral.height / 2);
  let left = x1, right = x0, top = y1, bottom = y0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    if (neutral.data[sample(neutral, x, y) + 3] < 190) continue;
    left = Math.min(left, x); right = Math.max(right, x);
    top = Math.min(top, y); bottom = Math.max(bottom, y);
  }
  if (left > right) throw new Error(`Empty neutral child frame ${role}`);
  const faceSize = Math.max(right - left + 20, Math.round((bottom - top) * 0.53));
  const faceLeft = Math.round((left + right - faceSize) / 2);
  const faceTop = top - 4;
  for (const expression of ['curious', 'cheerful']) {
    const source = PNG.sync.read(readFileSync(`public/assets/sprites/source/adventure-children-${expression}-ai.png`));
    if (source.width !== neutral.width || source.height !== neutral.height)
      throw new Error(`${expression} atlas dimensions differ from neutral atlas`);
    const portrait = new PNG({ width: 48, height: 48, colorType: 6 });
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
    writeFileSync(`public/assets/portraits/adventure-${role}-${expression}-v1.png`, PNG.sync.write(portrait));
  }
}
