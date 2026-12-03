import { expect, it } from 'vitest';
import { advanceWaterAnimation } from './waterAnimation';

it('cycles four water frames with elapsed time and ignores negative delta', () => {
  const state = { elapsed: 0, frame: 2 as const };
  expect(advanceWaterAnimation(state, 299)).toBe(false);
  expect(advanceWaterAnimation(state, 1)).toBe(true);
  expect(state.frame).toBe(3);
  expect(advanceWaterAnimation(state, -1)).toBe(false);
  expect(advanceWaterAnimation(state, 600)).toBe(true);
  expect(state.frame).toBe(5);
  expect(advanceWaterAnimation(state, 300)).toBe(true);
  expect(state.frame).toBe(2);
});
