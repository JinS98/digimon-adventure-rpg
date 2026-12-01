import { expect, it } from 'vitest';
import { statsForLevel } from './levelStats';

it('increases combat stats at level up and rejects an out-of-range level', () => {
  expect(statsForLevel(1)).toEqual({ maxHp: 100, attack: 10, defense: 2 });
  expect(statsForLevel(2)).toEqual({ maxHp: 108, attack: 12, defense: 3 });
  expect(() => statsForLevel(61)).toThrow();
});
