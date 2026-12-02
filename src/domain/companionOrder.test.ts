import { expect, it } from 'vitest';
import { canCompanionEngage } from './companionOrder';

it('holds rally attacks and limits defense to the player perimeter', () => {
  const player = { x: 0, y: 0 };
  expect(canCompanionEngage('auto', { x: 150, y: 0, hp: 1 }, player)).toBe(true);
  expect(canCompanionEngage('focus', { x: 150, y: 0, hp: 1 }, player)).toBe(true);
  expect(canCompanionEngage('defend', { x: 100, y: 0, hp: 1 }, player)).toBe(true);
  expect(canCompanionEngage('defend', { x: 101, y: 0, hp: 1 }, player)).toBe(false);
  expect(canCompanionEngage('rally', { x: 1, y: 0, hp: 1 }, player)).toBe(false);
  expect(canCompanionEngage('defend', { x: 1, y: 0, hp: 0 }, player)).toBe(false);
});
