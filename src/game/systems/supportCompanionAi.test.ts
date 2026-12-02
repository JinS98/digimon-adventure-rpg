import { expect, it } from 'vitest';
import { applyHealing } from '../../domain/combatStats';
import { advanceSupportCompanion } from './supportCompanionAi';

it('moves into support range and heals a living wounded player once per cooldown', () => {
  const state = { x: 0, y: 0, cooldownMs: 0 };
  const ally = { x: 180, y: 0, currentHp: 90, maxHp: 100 };
  expect(advanceSupportCompanion(state, ally, 50, () => true)).toBe(0);
  expect(state.x).toBeGreaterThan(0);
  state.x = 90;
  expect(advanceSupportCompanion(state, ally, 50, () => true)).toBe(8);
  expect(applyHealing({ current: 96, max: 100 }, 8).current).toBe(100);
  expect(advanceSupportCompanion(state, ally, 50, () => true)).toBe(0);
});

it('does not revive defeated allies or heal invalid and full health', () => {
  const state = { x: 90, y: 0, cooldownMs: 0 };
  expect(advanceSupportCompanion(state, { x: 100, y: 0, currentHp: 0, maxHp: 100 }, 16, () => true)).toBe(0);
  expect(advanceSupportCompanion(state, { x: 100, y: 0, currentHp: 100, maxHp: 100 }, 16, () => true)).toBe(0);
  expect(advanceSupportCompanion(state, null, 16, () => true)).toBe(0);
  expect(applyHealing({ current: 0, max: 100 }, 8).current).toBe(0);
});
