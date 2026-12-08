import { expect, it } from 'vitest';
import { isArenaPositionWalkable, sampleArena } from './arena';

it('accepts open arena positions and rejects walls and obstacles', () => {
  expect(isArenaPositionWalkable(180, 180)).toBe(true);
  expect(isArenaPositionWalkable(460, 180)).toBe(true);
  expect(isArenaPositionWalkable(310, 100)).toBe(false);
  expect(isArenaPositionWalkable(284, 130)).toBe(true);
  expect(isArenaPositionWalkable(287, 115)).toBe(false);
  expect(isArenaPositionWalkable(5, 180)).toBe(false);
  expect(isArenaPositionWalkable(Number.NaN, 180)).toBe(false);
  expect(sampleArena.obstacles.map((obstacle) => obstacle.id)).toEqual(['north-pillar', 'south-pillar']);
  expect(sampleArena.background.path).toBe('assets/backgrounds/forest-battle-arena-v2.png');
  expect(sampleArena.foreground.path).toBe('assets/backgrounds/forest-battle-foreground-v2.png');
  expect(isArenaPositionWalkable(sampleArena.playerSpawn.x, sampleArena.playerSpawn.y)).toBe(true);
  expect(isArenaPositionWalkable(sampleArena.enemySpawn.x, sampleArena.enemySpawn.y)).toBe(true);
  expect(sampleArena.companionSpawns.every(({ x, y }) => isArenaPositionWalkable(x, y))).toBe(true);
  expect(isArenaPositionWalkable(320, 145)).toBe(true);
  expect(isArenaPositionWalkable(320, 205)).toBe(true);
  expect(isArenaPositionWalkable(320, 250)).toBe(false);
  expect(isArenaPositionWalkable(284, 280)).toBe(true);
  expect(isArenaPositionWalkable(30, 180)).toBe(false);
  expect(isArenaPositionWalkable(610, 180)).toBe(false);
  expect(isArenaPositionWalkable(180, 70)).toBe(false);
  expect(isArenaPositionWalkable(180, 320)).toBe(false);
  expect(isArenaPositionWalkable(180, 180, Number.NaN)).toBe(false);
});
