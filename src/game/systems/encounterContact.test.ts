import { expect, it } from 'vitest';
import { findEncounter } from './encounterContact';

it('emits contact once until the cooldown expires', () => {
  const cooldowns = new Map<string, number>();
  const monsters = [{ id: 'roamer-001', x: 100, y: 100 }];
  expect(findEncounter({ x: 60, y: 100 }, monsters, cooldowns, 16)).toBeNull();
  expect(findEncounter({ x: 90, y: 100 }, monsters, cooldowns, 16)).toBe('roamer-001');
  expect(findEncounter({ x: 90, y: 100 }, monsters, cooldowns, 1000)).toBeNull();
  expect(findEncounter({ x: 90, y: 100 }, monsters, cooldowns, -1)).toBeNull();
  expect(findEncounter({ x: 90, y: 100 }, monsters, cooldowns, 500)).toBe('roamer-001');
});
