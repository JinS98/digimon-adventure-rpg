import { readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';

const palettes = {
  'warm-flash': ['#702b20', '#bf3f18', '#f2701d', '#ffba31', '#fff3ad'],
  'impact-flash': ['#533a36', '#9b5b3f', '#dc925c', '#f7c883', '#fff0c6'],
  'cool-flash': ['#174365', '#1878ac', '#1cbace', '#8ae7e5', '#f8fbf2'],
  'mega-flame': ['#701d20', '#b82c19', '#ed5b13', '#ffad1f', '#fff0a5'],
};
const color = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
const pixel = (image, x, y) => {
  const index = (y * image.width + x) * 4;
  return image.data.subarray(index, index + 4);
};
for (const [name, entries] of Object.entries(palettes)) {
  const source = PNG.sync.read(readFileSync(`public/assets/effects/source/${name}-ai.png`));
  const output = new PNG({ width: 256, height: 64, colorType: 6 });
  const colors = entries.map(color);
  for (let frame = 0; frame < 4; frame++) {
    const x0 = Math.round(frame * source.width / 4);
    const x1 = Math.round((frame + 1) * source.width / 4);
    let left = x1, right = x0, top = source.height, bottom = 0;
    for (let y = 0; y < source.height; y += 2) for (let x = x0; x < x1; x += 2) {
      const rgba = pixel(source, x, y);
      if (rgba[3] < 150) continue;
      left = Math.min(left, x); right = Math.max(right, x);
      top = Math.min(top, y); bottom = Math.max(bottom, y);
    }
    if (right < left || bottom < top) throw new Error(`Empty effect frame: ${name} ${frame}`);
    const width = right - left + 1;
    const height = bottom - top + 1;
    const scale = Math.min(56 / width, 56 / height);
    const drawWidth = Math.max(1, Math.round(width * scale));
    const drawHeight = Math.max(1, Math.round(height * scale));
    const offsetX = frame * 64 + Math.floor((64 - drawWidth) / 2);
    const offsetY = Math.floor((64 - drawHeight) / 2);
    for (let dy = 0; dy < drawHeight; dy++) for (let dx = 0; dx < drawWidth; dx++) {
      // The generated wide blast touches its source cell edge. Round its impact silhouette
      // so the atlas does not show a square crop during the boss hit.
      if (name === 'mega-flame' && frame === 2) {
        const nx = (dx - drawWidth * 0.48) / (drawWidth * 0.5);
        const ny = (dy - drawHeight * 0.5) / (drawHeight * 0.5);
        if (nx * nx + ny * ny > 0.92) continue;
      }
      const sx = Math.min(right, left + Math.floor(dx / scale));
      const sy = Math.min(bottom, top + Math.floor(dy / scale));
      const rgba = pixel(source, sx, sy);
      if (rgba[3] < 110) continue;
      const nearest = colors.reduce((best, candidate) => {
        const distance = candidate.reduce((sum, value, index) => sum + (value - rgba[index]) ** 2, 0);
        return distance < best.distance ? { color: candidate, distance } : best;
      }, { color: colors[0], distance: Infinity }).color;
      const at = (offsetY + dy) * output.width * 4 + (offsetX + dx) * 4;
      output.data.set([...nearest, 255], at);
    }
  }
  writeFileSync(`public/assets/effects/${name}-frames.png`, PNG.sync.write(output));
}
