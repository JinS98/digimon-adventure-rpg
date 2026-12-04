import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { roleTeams } from '../../domain/characterResolver';
import { summerCampQuest } from '../../data/summerCamp';

const map = JSON.parse(readFileSync(new URL('../../../public/assets/maps/summer-camp.json', import.meta.url), 'utf8'));
const layers = new Map(map.layers.map((layer) => [layer.name, layer]));
const property = (object, name) => object.properties?.find((item) => item.name === name)?.value;

describe('summer camp map contract', () => {
  it('uses the environment tile atlas with complete visual and collision layers', () => {
    expect(map).toMatchObject({ width: 24, height: 16, tilewidth: 32, tileheight: 32 });
    expect(map.tilesets[0]).toMatchObject({ name: 'field-tiles', tilecount: 144,
      image: '../tiles/environment-ground-32.png' });
    for (const name of ['ground', 'water', 'collision']) {
      expect(layers.get(name)?.data, name).toHaveLength(map.width * map.height);
    }
    expect(layers.get('collision')?.data[11 * map.width + 12]).toBe(0); // player start
    expect(layers.get('collision')?.data[2 * map.width + 12]).toBe(0); // exit
    expect(layers.get('collision')?.data[4 * map.width + 5]).toBe(2); // tent
    expect(layers.get('collision')?.data[3 * map.width + 2]).toBe(2); // painted left tent edge
    expect(layers.get('collision')?.data[6 * map.width + 20]).toBe(2); // painted right tent edge
    expect(layers.get('collision')?.data[5 * map.width + 12]).toBe(0); // central exit trail
    expect(layers.get('monsters')?.objects).toEqual([]);
  });

  it('places only the seven camp roles and connects the guarded exit to the next story event', () => {
    const actors = layers.get('actors')?.objects ?? [];
    const expected = roleTeams.filter((team) => team.roleId !== 'light').map((team) => team.roleId);
    expect(actors.map((actor) => property(actor, 'roleId'))).toEqual(expected);
    for (const actor of actors) {
      const tx = Math.floor(actor.x / map.tilewidth);
      const ty = Math.floor(actor.y / map.tileheight);
      expect(layers.get('collision')?.data[ty * map.width + tx]).toBe(0);
    }
    const exits = layers.get('triggers')?.objects ?? [];
    expect(exits).toHaveLength(1);
    expect(property(exits[0], 'requiresFlag')).toBe(summerCampQuest.completionFlag);
    expect(property(exits[0], 'nextEventId')).toBe(summerCampQuest.nextEventId);
    expect(property(exits[0], 'toMap')).toBe('sample-field');
  });

  it('records a local temporary tent resource for each camp prop', () => {
    const tents = layers.get('foreground')?.objects ?? [];
    expect(tents).toHaveLength(2);
    for (const tent of tents) {
      const path = property(tent, 'spritePath');
      expect(path).toBe('assets/sprites/camp-tent-temp.svg');
      expect(readFileSync(new URL(`../../../public/${path}`, import.meta.url), 'utf8')).toContain('<svg');
    }
  });
});
