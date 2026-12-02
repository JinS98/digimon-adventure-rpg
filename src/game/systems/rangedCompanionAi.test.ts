import { expect, it } from 'vitest';
import { advanceRangedCompanion } from './rangedCompanionAi';

it('approaches until shooting range and fires on its own cooldown', () => {
  const state = { x: 0, y: 0, cooldownMs: 0 };
  expect(advanceRangedCompanion(state, { x: 250, y: 0 }, 50, () => true)).toBeNull();
  expect(state.x).toBeCloseTo(3.25);
  state.x = 100;
  expect(advanceRangedCompanion(state, { x: 250, y: 0 }, 50, () => true))
    .toEqual({ x: 1, y: 0 });
  expect(advanceRangedCompanion(state, { x: 250, y: 0 }, 50, () => true)).toBeNull();
});

it('does not fire without a valid target and respects blocked positions', () => {
  const state = { x: 0, y: 0, cooldownMs: 0 };
  expect(advanceRangedCompanion(state, { x: 250, y: 0 }, 50, () => false)).toBeNull();
  expect(state.x).toBe(0);
  expect(advanceRangedCompanion(state, null, 50, () => true)).toBeNull();
  expect(advanceRangedCompanion(state, { x: Infinity, y: 0 }, 50, () => true)).toBeNull();
});
