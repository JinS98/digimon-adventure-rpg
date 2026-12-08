import { readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';

const source = PNG.sync.read(readFileSync('public/assets/sprites/greymon-adventure-views-v1.png'));
if (source.width !== 384 || source.height !== 96) throw new Error('Expected four 96x96 Greymon views');

const frameSize = 96;
const sheet = new PNG({ width: frameSize * 4, height: frameSize * 4, colorType: 6 });
for (let direction = 0; direction < 4; direction += 1) {
  for (let step = 0; step < 4; step += 1) {
    const stride = step === 1 ? -1 : step === 3 ? 1 : 0;
    const bob = step === 1 || step === 3 ? -1 : step === 2 ? -2 : 0;
    for (let y = 0; y < frameSize; y += 1) for (let x = 0; x < frameSize; x += 1) {
      const from = (y * source.width + direction * frameSize + x) * 4;
      if (source.data[from + 3] < 128) continue;
      let offsetX = stride;
      if (y >= 64) {
        offsetX += direction < 2
          ? (x < frameSize / 2 ? stride * 4 : -stride * 4)
          : stride * 4;
      } else if (y >= 32 && y < 59) {
        offsetX -= stride;
      }
      const destX = x + offsetX;
      const destY = y + bob;
      if (destX < 0 || destX >= frameSize || destY < 0 || destY >= frameSize) continue;
      const to = ((direction * frameSize + destY) * sheet.width + step * frameSize + destX) * 4;
      sheet.data.set(source.data.subarray(from, from + 3), to);
      sheet.data[to + 3] = 255;
    }
  }
}

writeFileSync('public/assets/sprites/greymon-field-walk-v1.png', PNG.sync.write(sheet));
console.log('Generated Greymon 4-direction walk sheet: 384x384, 16 distinct pixel frames');
