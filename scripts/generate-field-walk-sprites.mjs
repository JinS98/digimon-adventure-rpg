import { readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';

const ids = ['agumon', 'gabumon', 'piyomon', 'tentomon', 'palmon',
  'gomamon', 'patamon', 'gatomon', 'roamer'];

for (const id of ids) {
  const sourceName = id === 'agumon' ? 'agumon-adventure-views-v2.png'
    : id === 'gabumon' ? 'gabumon-views-v2.png'
      : id === 'roamer' ? 'gazimon-views-v2.png' : `${id}-fan-views.png`;
  const source = PNG.sync.read(readFileSync(`public/assets/sprites/${sourceName}`));
  if (source.width !== 256 || source.height !== 64) throw new Error(`Unexpected ${id} source size`);
  const sheet = new PNG({ width: 256, height: 256, colorType: 6 });
  for (let direction = 0; direction < 4; direction++) {
    for (let step = 0; step < 4; step++) {
      const stride = step === 1 ? -1 : step === 3 ? 1 : 0;
      const bob = step === 1 || step === 3 ? -1 : step === 2 ? -2 : 0;
      for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
        const from = (y * source.width + direction * 64 + x) * 4;
        if (source.data[from + 3] < 128) continue;
        let offsetX = stride;
        if (y >= 42) {
          // Alternating contact feet make a visible stride at the game's 2x display size.
          offsetX += direction < 2
            ? (x < 32 ? stride * 3 : -stride * 3) : stride * 3;
        } else if (y >= 22 && y < 39) {
          // The upper body counter-swings against the feet.
          offsetX -= stride;
        }
        const destX = x + offsetX;
        const destY = y + bob;
        if (destX < 0 || destX >= 64 || destY < 0 || destY >= 64) continue;
        const to = ((direction * 64 + destY) * sheet.width + step * 64 + destX) * 4;
        sheet.data.set(source.data.subarray(from, from + 3), to);
        sheet.data[to + 3] = 255;
      }
    }
  }
  const outputName = id === 'roamer' ? 'gazimon-field-walk-v2.png'
    : id === 'gabumon' ? 'gabumon-field-walk-v2.png' : `${id}-field-walk-v1.png`;
  writeFileSync(`public/assets/sprites/${outputName}`, PNG.sync.write(sheet));
}
