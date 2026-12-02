import { expect, it } from 'vitest';
import { isCompanionCombatReady } from './companionStatus';

it('marks zero HP companions unable to act', () => {
  expect(isCompanionCombatReady({ current: 1, max: 60 })).toBe(true);
  expect(isCompanionCombatReady({ current: 0, max: 60 })).toBe(false);
  expect(isCompanionCombatReady({ current: -1, max: 60 })).toBe(false);
  expect(isCompanionCombatReady({ current: 61, max: 60 })).toBe(false);
});
