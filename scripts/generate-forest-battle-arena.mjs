import { readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';

// Align the original painting and transparent foreground to the fixed
// 640x360 battle camera with nearest-neighbor pixels.
for (const version of [1, 2]) for (const name of ['arena', 'foreground']) {
  const suffix = version === 1 ? '' : '-v2';
  const source = PNG.sync.read(readFileSync(`public/assets/backgrounds/source/forest-battle-${name}-ai${suffix}.png`));
  const output = new PNG({ width: 640, height: 360, colorType: 6 });
  for (let y = 0; y < output.height; y++) for (let x = 0; x < output.width; x++) {
    const sx = Math.min(source.width - 1, Math.floor((x + 0.5) * source.width / output.width));
    const sy = Math.min(source.height - 1, Math.floor((y + 0.5) * source.height / output.height));
    const from = (sy * source.width + sx) * 4;
    const to = (y * output.width + x) * 4;
    output.data.set(source.data.subarray(from, from + 4), to);
  }
  writeFileSync(`public/assets/backgrounds/forest-battle-${name}-v${version}.png`, PNG.sync.write(output));
}
