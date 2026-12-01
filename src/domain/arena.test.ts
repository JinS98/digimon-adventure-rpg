import { expect, it } from 'vitest';
import { isArenaPositionWalkable, sampleArena } from './arena';

it('accepts open arena positions and rejects walls and obstacles', () => {
  expect(isArenaPositionWalkable(180, 180)).toBe(true);
  expect(isArenaPositionWalkable(460, 180)).toBe(true);
  expect(isArenaPositionWalkable(310, 100)).toBe(false);
  expect(isArenaPositionWalkable(5, 180)).toBe(false);
  expect(isArenaPositionWalkable(Number.NaN, 180)).toBe(false);
  expect(sampleArena.obstacles.map((obstacle) => obstacle.id)).toEqual(['north-pillar', 'south-pillar']);
});
