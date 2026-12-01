import { expect, it } from 'vitest';
import { updateMonsterPatrol } from './monsterPatrol';

it('patrols between endpoints and limits long or negative frames', () => {
  const monster = { x: 599, minX: 500, maxX: 600, speed: 40, direction: 1 as const };
  updateMonsterPatrol(monster, 1000);
  expect(monster).toEqual({ x: 600, minX: 500, maxX: 600, speed: 40, direction: -1 });
  updateMonsterPatrol(monster, 50);
  expect(monster.x).toBe(598);
  updateMonsterPatrol(monster, -1);
  expect(monster.x).toBe(598);
});
