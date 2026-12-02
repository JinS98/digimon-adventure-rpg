import { expect, it } from 'vitest';
import { advanceCompanionDodge } from './companionDodge';

it('dodges a nearby projectile and respects its cooldown', () => {
  const state = { x: 100, y: 100, cooldownMs: 0 };
  expect(advanceCompanionDodge(state, [{ x: 110, y: 100 }], 16, () => true)).toBe(true);
  expect(state).toEqual({ x: 76, y: 100, cooldownMs: 900 });
  expect(advanceCompanionDodge(state, [{ x: 76, y: 100 }], 16, () => true)).toBe(false);
});

it('tries a side step when blocked and stays put without valid clearance', () => {
  const state = { x: 100, y: 100, cooldownMs: 0 };
  expect(advanceCompanionDodge(state, [{ x: 110, y: 100 }], 16,
    (x, y) => x === 100 && y === 76)).toBe(true);
  expect(state).toMatchObject({ x: 100, y: 76 });
  const otherSide = { x: 100, y: 100, cooldownMs: 0 };
  expect(advanceCompanionDodge(otherSide, [{ x: 110, y: 100 }], 16,
    (x, y) => x === 100 && y === 124)).toBe(true);
  expect(otherSide).toMatchObject({ x: 100, y: 124 });
  const blocked = { x: 100, y: 100, cooldownMs: 0 };
  expect(advanceCompanionDodge(blocked, [{ x: 110, y: 100 }], 16, () => false)).toBe(false);
  expect(advanceCompanionDodge(blocked, [{ x: NaN, y: 100 }], 16, () => true)).toBe(false);
  expect(blocked).toMatchObject({ x: 100, y: 100, cooldownMs: 0 });
});
