import { expect, it } from 'vitest';
import { applyDamage, calculateDamage } from './combatStats';

it('calculates nonnegative damage and clamps remaining health', () => {
  expect(calculateDamage(10, 2)).toBe(8);
  expect(calculateDamage(10, 2, 1.5)).toBe(12);
  expect(calculateDamage(1, 5)).toBe(0);
  expect(calculateDamage(Number.NaN, 2)).toBe(0);
  const health = { current: 10, max: 10 };
  expect(applyDamage(health, 20)).toEqual({ current: 0, max: 10 });
  expect(health.current).toBe(10);
  expect(applyDamage(health, -1)).toEqual(health);
});
