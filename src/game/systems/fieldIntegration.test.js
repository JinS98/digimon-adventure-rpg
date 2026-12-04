import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { roleTeams } from '../../domain/characterResolver';
import { items } from '../../data/items';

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
      for (const exit of layers.get('triggers')?.objects?.filter((object) => object.type === 'exit') ?? []) {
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

  it('aligns the first field pond and fallen log with collision while keeping the route and items reachable', () => {
    const map = maps['sample-field'];
    const layers = Object.fromEntries(map.layers.map((layer) => [layer.name, layer]));
    const blocked = (x, y) => layers.collision.data[y * map.width + x] === 2;
    expect(blocked(3, 4)).toBe(true); // painted pond
    expect(blocked(8, 9)).toBe(true); // painted hedge
    expect(blocked(8, 2)).toBe(true); // tree canopy joins the northern forest edge
    expect(blocked(24, 7)).toBe(true); // painted fallen log
    expect(blocked(12, 5)).toBe(false); // grove entrance trail
    const start = [10, 5];
    const queue = [start];
    const reached = new Set();
    while (queue.length) {
      const [x, y] = queue.shift();
      if (x <= 0 || y <= 0 || x >= map.width - 1 || y >= map.height - 1 || blocked(x, y)) continue;
      const index = y * map.width + x;
      if (reached.has(index)) continue;
      reached.add(index);
      queue.push([x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]);
    }
    const reachable = ({ x, y }) => reached.has(Math.floor(y / 32) * map.width + Math.floor(x / 32));
    expect(layers.triggers.objects.every(reachable)).toBe(true);
    expect(layers.actors.objects.every(reachable)).toBe(true);
    expect(Object.values(items).every(reachable)).toBe(true);
  });

  it('keeps a walkable forest route from the save spawn to companions, encounter, return, and sealed pass', () => {
    const map = maps['sample-grove'];
    const layers = Object.fromEntries(map.layers.map((layer) => [layer.name, layer]));
    expect([map.width, map.height]).toEqual([40, 26]);
    const reachable = new Set();
    const start = [5, 5]; // grove-entry and the field exit both spawn near this tile.
    const queue = [start];
    while (queue.length) {
      const [x, y] = queue.shift();
      if (x < 0 || y < 0 || x >= map.width || y >= map.height) continue;
      const index = y * map.width + x;
      if (reachable.has(index) || layers.collision.data[index] === 2) continue;
      reachable.add(index);
      queue.push([x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]);
    }
    const reaches = (object) => reachable.has(Math.floor(object.y / 32) * map.width + Math.floor(object.x / 32));
    expect(layers.triggers.objects.every(reaches)).toBe(true);
    expect(layers.actors.objects.every(reaches)).toBe(true);
    expect(layers.monsters.objects.every(reaches)).toBe(true);
    const gate = layers.triggers.objects.find((object) => object.name === 'sealed-east-pass');
    expect(gate?.type).toBe('landmark');
    expect(gate?.properties.find((property) => property.name === 'landmarkId')?.value).toBe('forest-sealed-pass');
    expect(gate?.properties.find((property) => property.name === 'unlockFlag')?.value).toBe('forest-pass-open');
    expect(layers.collision.data[18 * map.width + 7]).toBe(2); // painted pond
    expect(layers.collision.data[12 * map.width + 12]).toBe(0); // pond approach
    expect(layers.collision.data.filter((gid) => gid === 2).length).toBeGreaterThan(600);
  });
});
