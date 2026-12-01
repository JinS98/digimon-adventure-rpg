import { expect, it } from 'vitest';
import { decideBattleOutcome } from './battleOutcome';

it('decides victory, defeat, and a simultaneous zero-HP defeat', () => {
  expect(decideBattleOutcome({ current: 1, max: 100 }, { current: 0, max: 30 })).toBe('victory');
  expect(decideBattleOutcome({ current: 0, max: 100 }, { current: 1, max: 30 })).toBe('defeat');
  expect(decideBattleOutcome({ current: 0, max: 100 }, { current: 0, max: 30 })).toBe('defeat');
  expect(decideBattleOutcome({ current: 1, max: 100 }, { current: 1, max: 30 })).toBeNull();
});
