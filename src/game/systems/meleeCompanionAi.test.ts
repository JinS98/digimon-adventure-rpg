import { expect, it } from 'vitest';
import { advanceMeleeCompanion } from './meleeCompanionAi';

it('approaches a target and attacks only within range after cooldown', () => {
  const state = { x: 0, y: 0, cooldownMs: 0 };
  expect(advanceMeleeCompanion(state, { x: 100, y: 0 }, 50, () => true)).toBe(false);
  expect(state.x).toBe(4);
  state.x = 65;
  expect(advanceMeleeCompanion(state, { x: 100, y: 0 }, 50, () => true)).toBe(true);
  expect(advanceMeleeCompanion(state, { x: 100, y: 0 }, 50, () => true)).toBe(false);
  for (let i = 0; i < 16; i += 1) {
    expect(advanceMeleeCompanion(state, { x: 100, y: 0 }, 50, () => true)).toBe(false);
  }
  expect(advanceMeleeCompanion(state, { x: 100, y: 0 }, 50, () => true)).toBe(true);
});

it('does not attack unreachable, absent, or malformed targets', () => {
  const state = { x: 0, y: 0, cooldownMs: 0 };
  expect(advanceMeleeCompanion(state, { x: 100, y: 0 }, 50, () => false)).toBe(false);
  expect(advanceMeleeCompanion(state, null, 50, () => true)).toBe(false);
  expect(advanceMeleeCompanion(state, { x: NaN, y: 0 }, 50, () => true)).toBe(false);
  expect(state.x).toBe(0);
});
