import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';

async function updateMap(name, mapRegion) {
  const path = `public/assets/maps/${name}.json`;
  const source = await readFile(path, 'utf8');
  const newline = source.includes('\r\n') ? '\r\n' : '\n';
  const map = JSON.parse(source);
  const ground = map.layers.find((layer) => layer.type === 'tilelayer' && layer.name === 'ground');
  assert(ground, `${name} ground layer exists`);
  if (mapRegion === 'forest') {
    const variantOffsets = JSON.parse(await readFile('public/assets/tiles/environment-atlas.json', 'utf8'))
      .ground.regionLayout.baseGroundVariants;
    const collision = map.layers.find((layer) => layer.type === 'tilelayer' && layer.name === 'collision');
    assert(collision, `${name} collision layer exists`);
    for (let index = 0; index < ground.data.length; index++) {
      const gid = ground.data[index];
      assert([0, 1, ...variantOffsets.map((variant) => 1 + variant)].includes(gid),
        `${name} has expected forest ground GID`);
      assert(collision.data[index] === 0 || collision.data[index] === 2,
        `${name} has expected collision GID`);
      if (collision.data[index] === 0) {
        ground.data[index] = 0;
        continue;
      }
      const x = index % map.width;
      const y = Math.floor(index / map.width);
      const patch = (Math.floor(x / 6) + 2 * Math.floor(y / 5)) % variantOffsets.length;
      ground.data[index] = 1 + variantOffsets[patch];
    }
  }
  if (mapRegion === 'meadow') {
    const offset = 48;
    const groundWaterTransitions = JSON.parse(await readFile('public/assets/tiles/environment-atlas.json', 'utf8'))
      .ground.regionLayout.groundWaterTransitions;
    const waterTransitionOffsets = Array.from({ length: groundWaterTransitions[1] - groundWaterTransitions[0] + 1 },
      (_, index) => groundWaterTransitions[0] + index);
    const variantOffsets = name === 'sample-field'
      ? JSON.parse(await readFile('public/assets/tiles/environment-atlas.json', 'utf8'))
        .ground.regionLayout.baseGroundVariants
      : [];
    for (let index = 0; index < ground.data.length; index++) {
      const gid = ground.data[index];
      if (!gid) continue;
      const allowed = name === 'summer-camp' ? [1, 2, 49, 50]
        : [1, 49, ...variantOffsets.map((variant) => 49 + variant),
          ...(name === 'sample-field' ? waterTransitionOffsets.map((variant) => 49 + variant) : [])];
      assert(allowed.includes(gid), `${name} has expected meadow ground GID`);
      if (name === 'sample-field') {
        const x = index % map.width;
        const y = Math.floor(index / map.width);
        const patch = (Math.floor(x / 5) + 2 * Math.floor(y / 4)) % variantOffsets.length;
        ground.data[index] = 49 + variantOffsets[patch];
      } else if (gid === 1 || gid === 2) ground.data[index] = gid + offset;
    }
    if (name === 'sample-field') {
      const water = map.layers.find((layer) => layer.type === 'tilelayer' && layer.name === 'water');
      assert(water, 'sample-field water layer exists');
      const firstGid = map.tilesets.find((tileset) => tileset.name === 'field-tiles')?.firstgid;
      assert.equal(firstGid, 1, 'sample-field environment atlas first GID');
      const transitionStart = groundWaterTransitions[0];
      const waterDirections = [
        [0, -1], [1, 0], [0, 1], [-1, 0], [1, -1], [1, 1], [-1, 1], [-1, -1],
      ];
      for (let index = 0; index < water.data.length; index++) {
        const gid = water.data[index];
        if (!gid) continue;
        assert(gid === 3 || gid === 51, 'sample-field has expected meadow water GID');
        water.data[index] = gid === 3 ? gid + offset : gid;
      }
      for (let index = 0; index < ground.data.length; index++) {
        if (water.data[index] > 0) continue;
        const x = index % map.width;
        const y = Math.floor(index / map.width);
        const waterDirection = waterDirections.findIndex(([dx, dy]) => {
          const waterX = x + dx;
          const waterY = y + dy;
          return waterX >= 0 && waterX < map.width && waterY >= 0 && waterY < map.height
            && water.data[waterY * map.width + waterX] > 0;
        });
        if (waterDirection >= 0) ground.data[index] = firstGid + 48 + transitionStart + waterDirection;
      }
    }
  }
  const formatted = JSON.stringify(map, null, 2).replace(/\n/g, newline) + newline;
  await writeFile(path, formatted);
}

await updateMap('sample-field', 'meadow');
await updateMap('summer-camp', 'meadow');
await updateMap('sample-grove', 'forest');
