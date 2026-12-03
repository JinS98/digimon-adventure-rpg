import { expect, it } from 'vitest';
import { advanceFieldCompanion, hasCompanionClearance } from './fieldCompanionFollow';

it('follows at a capped speed and stops short of the leader', () => {
  const follower = { x: 0, y: 0 };
  expect(advanceFieldCompanion(follower, { x: 100, y: 0 }, 1000, () => true)).toBe(true);
  expect(follower.x).toBeCloseTo(5.75);
  for (let i = 0; i < 30; i += 1) advanceFieldCompanion(follower, { x: 100, y: 0 }, 50, () => true);
  expect(follower.x).toBeCloseTo(72);
  expect(advanceFieldCompanion(follower, { x: 100, y: 0 }, 50, () => true)).toBe(false);
});

it('does not move through blocked positions or invalid elapsed time', () => {
  const follower = { x: 0, y: 0 };
  expect(advanceFieldCompanion(follower, { x: 100, y: 0 }, 16, () => false)).toBe(false);
  expect(advanceFieldCompanion(follower, { x: 100, y: 0 }, -1, () => true)).toBe(false);
  expect(advanceFieldCompanion(follower, { x: 100, y: 0 }, NaN, () => true)).toBe(false);
  expect(follower).toEqual({ x: 0, y: 0 });
});

it('slides along a blocked axis and avoids occupied companion space', () => {
  const follower = { x: 0, y: 0 };
  expect(advanceFieldCompanion(follower, { x: 100, y: 100 }, 50,
    (x, y) => x <= 2 && y < 10)).toBe(true);
  expect(follower.x).toBe(0);
  expect(follower.y).toBeGreaterThan(0);
  expect(hasCompanionClearance(10, 0, [{ x: 25, y: 0 }])).toBe(false);
  expect(hasCompanionClearance(10, 0, [{ x: 30, y: 0 }])).toBe(true);
  expect(hasCompanionClearance(NaN, 0, [])).toBe(false);
});

it('lets the lead partner keep pace with a moving human without changing the other companion speed', () => {
  const human = { x: 0, y: 0 };
  const partner = { x: 0, y: -38 };
  for (let frame = 0; frame < 60; frame++) {
    human.x += 130 * 0.05;
    advanceFieldCompanion(partner, human, 50, () => true, 155);
  }
  expect(Math.hypot(human.x - partner.x, human.y - partner.y)).toBeLessThan(45);
});
