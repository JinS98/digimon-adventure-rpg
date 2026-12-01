import { expect, it } from 'vitest';
import { isMeleeHit } from './meleeAttack';

it('hits only a nearby target inside the aimed arc', () => {
  const attacker = { x: 100, y: 100 };
  const aim = { x: 1, y: 0 };
  expect(isMeleeHit(attacker, { x: 150, y: 100 }, aim)).toBe(true);
  expect(isMeleeHit(attacker, { x: 180, y: 100 }, aim)).toBe(false);
  expect(isMeleeHit(attacker, { x: 60, y: 100 }, aim)).toBe(false);
  expect(isMeleeHit(attacker, { x: 100, y: 100 }, aim)).toBe(false);
});
