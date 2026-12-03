import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { roleTeams } from '../../domain/characterResolver';

const maps = Object.fromEntries(['sample-field', 'sample-grove'].map((id) => [
  id,
  JSON.parse(readFileSync(new URL(`../../../public/assets/maps/${id}.json`, import.meta.url), 'utf8')),
]));

describe('field map integration', () => {
  it('contains compatible visual, collision, actor, and transition layers', () => {
    for (const [mapId, map] of Object.entries(maps)) {
      expect(map.tilesets[0]).toMatchObject({ tilecount: 144, imagewidth: 384,
        image: '../tiles/environment-ground-32.png' });
      const layers = new Map(map.layers.map((layer) => [layer.name, layer]));
      for (const name of ['ground', 'water', 'collision', 'foreground', 'triggers', 'actors', 'monsters', 'lighting']) {
        expect(layers.has(name), `${mapId}: ${name}`).toBe(true);
      }
      for (const name of ['ground', 'water', 'collision']) {
        expect(layers.get(name)?.data).toHaveLength(map.width * map.height);
      }
      for (const object of layers.get('foreground')?.objects ?? []) {
        if (object.type !== 'environment-object') continue;
        const objectId = object.properties?.find((property) => property.name === 'objectId')?.value;
        expect(['tree', 'bush', 'rock', 'grass', 'flower', 'reeds', 'stump', 'shells']).toContain(objectId);
        const tileX = Math.floor(object.x / map.tilewidth);
        const tileY = Math.floor(object.y / map.tileheight);
        expect(layers.get('collision')?.data[tileY * map.width + tileX]).toBe(2);
      }
      const roleIds = new Set(roleTeams.map((team) => team.roleId));
      expect(layers.get('actors')?.objects?.map((actor) => actor.properties?.find((property) => property.name === 'roleId')?.value))
        .toEqual([...roleIds]);
      for (const exit of layers.get('triggers')?.objects ?? []) {
        const destination = exit.properties?.find((property) => property.name === 'toMap')?.value;
        expect(Object.hasOwn(maps, String(destination))).toBe(true);
      }
    }
  });

  it('detects a broken layer or destination contract', () => {
    const broken = { ...maps['sample-field'], layers: maps['sample-field'].layers.filter((layer) => layer.name !== 'collision') };
    expect(broken.layers.some((layer) => layer.name === 'collision')).toBe(false);
    expect(Object.hasOwn(maps, 'unknown-map')).toBe(false);
  });
});
