import { readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';

function resize(path, output, width, height) {
  const source = PNG.sync.read(readFileSync(path));
  const result = new PNG({ width, height, colorType: 6 });
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const x0 = Math.floor(x * source.width / width);
    const x1 = Math.ceil((x + 1) * source.width / width);
    const y0 = Math.floor(y * source.height / height);
    const y1 = Math.ceil((y + 1) * source.height / height);
    let count = 0, alpha = 0, red = 0, green = 0, blue = 0;
    for (let sy = y0; sy < y1; sy++) for (let sx = x0; sx < x1; sx++) {
      const at = (sy * source.width + sx) * 4;
      const a = source.data[at + 3];
      alpha += a;
      red += source.data[at] * a;
      green += source.data[at + 1] * a;
      blue += source.data[at + 2] * a;
      count++;
    }
    const to = (y * width + x) * 4;
    result.data[to] = alpha ? Math.round(red / alpha) : 0;
    result.data[to + 1] = alpha ? Math.round(green / alpha) : 0;
    result.data[to + 2] = alpha ? Math.round(blue / alpha) : 0;
    result.data[to + 3] = Math.round(alpha / count);
  }
  writeFileSync(output, PNG.sync.write(result));
}

resize('public/assets/backgrounds/source/summer-camp-aurora-ai.png',
  'public/assets/backgrounds/summer-camp-aurora-v1.png', 768, 512);
resize('public/assets/effects/source/camp-rift-ai.png',
  'public/assets/effects/camp-rift-v1.png', 256, 256);
