import { expect, it } from 'vitest';
import { acceptHit, advanceHitWindow } from './hitWindow';

it('accepts one hit in each invulnerability window', () => {
  const window = { invulnerableMs: 0 };
  expect(acceptHit(window)).toBe(true);
  expect(acceptHit(window)).toBe(false);
  advanceHitWindow(window, -100);
  expect(window.invulnerableMs).toBe(350);
  advanceHitWindow(window, 349);
  expect(acceptHit(window)).toBe(false);
  advanceHitWindow(window, 1);
  expect(acceptHit(window)).toBe(true);
});
