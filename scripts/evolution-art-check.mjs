import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';

const sheet = PNG.sync.read(readFileSync('public/assets/effects/evolution-courage-frames.png'));
assert.equal(sheet.width, 512);
assert.equal(sheet.height, 128);
for (let frame = 0; frame < 4; frame++) {
  let opaque = 0;
  let clear = 0;
  const colors = new Set();
  for (let y = 0; y < 128; y++) for (let x = frame * 128; x < (frame + 1) * 128; x++) {
    const at = (y * sheet.width + x) * 4;
    if (sheet.data[at + 3] > 200) {
      opaque++;
      colors.add(`${sheet.data[at]},${sheet.data[at + 1]},${sheet.data[at + 2]}`);
    } else clear++;
  }
  assert(opaque > 100 && clear > 100, `frame ${frame} needs visible art and alpha`);
  assert(colors.size >= 3, `frame ${frame} needs color variation`);
}
const wave = readFileSync('public/assets/audio/evolution-courage.wav');
assert.equal(wave.toString('ascii', 0, 4), 'RIFF');
assert.equal(wave.toString('ascii', 8, 12), 'WAVE');
assert.equal(wave.readUInt32LE(24), 22050);
assert(wave.length > 40000);
console.log('evolution: four 128x128 transparent frames and valid 22.05 kHz WAV');
