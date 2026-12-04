import { readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';

const backgrounds = [
  { name: 'summer-camp', width: 768, height: 512 },
  { name: 'first-field', width: 960, height: 640 },
];

for (const { name, width, height } of backgrounds) {
  const source = PNG.sync.read(readFileSync(`public/assets/backgrounds/source/${name}-ai-v2.png`));
  if (source.width * height !== source.height * width) throw new Error(`${name} aspect ratio mismatch`);
  const output = new PNG({ width, height, colorType: 6 });
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const sx = Math.min(source.width - 1, Math.floor((x + 0.5) * source.width / width));
    const sy = Math.min(source.height - 1, Math.floor((y + 0.5) * source.height / height));
    const from = (sy * source.width + sx) * 4;
    const to = (y * width + x) * 4;
    output.data.set(source.data.subarray(from, from + 4), to);
  }
  writeFileSync(`public/assets/backgrounds/${name}-v2.png`, PNG.sync.write(output));
}
