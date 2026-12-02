import { expect, it } from 'vitest';
import { advanceFieldCompanion } from './fieldCompanionFollow';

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
