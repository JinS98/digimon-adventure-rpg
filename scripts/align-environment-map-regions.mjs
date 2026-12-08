import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';

async function updateMap(name, mapRegion) {
  const path = `public/assets/maps/${name}.json`;
  const source = await readFile(path, 'utf8');
  const newline = source.includes('\r\n') ? '\r\n' : '\n';
  const map = JSON.parse(source);
  const ground = map.layers.find((layer) => layer.type === 'tilelayer' && layer.name === 'ground');
  assert(ground, `${name} ground layer exists`);
  if (mapRegion === 'meadow') {
    const offset = 48;
    for (let index = 0; index < ground.data.length; index++) {
      const gid = ground.data[index];
      if (!gid) continue;
      const allowed = name === 'summer-camp' ? [1, 2, 49, 50] : [1, 49];
      assert(allowed.includes(gid), `${name} has expected meadow ground GID`);
      if (gid === 1 || gid === 2) ground.data[index] = gid + offset;
    }
    if (name === 'sample-field') {
      const water = map.layers.find((layer) => layer.type === 'tilelayer' && layer.name === 'water');
      assert(water, 'sample-field water layer exists');
      for (let index = 0; index < water.data.length; index++) {
        const gid = water.data[index];
        if (!gid) continue;
        assert(gid === 3 || gid === 51, 'sample-field has expected meadow water GID');
        water.data[index] = gid === 3 ? gid + offset : gid;
      }
    }
  }
  const formatted = JSON.stringify(map, null, 2).replace(/\n/g, newline) + newline;
  await writeFile(path, formatted);
}

await updateMap('sample-field', 'meadow');
await updateMap('summer-camp', 'meadow');
