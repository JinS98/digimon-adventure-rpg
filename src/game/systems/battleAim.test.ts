import { expect, it } from 'vitest';
import { calculateAimDirection } from './battleAim';

it('converts pointer world coordinates into a normalized aim direction', () => {
  expect(calculateAimDirection({ x: 180, y: 180 }, { x: 280, y: 180 })).toEqual({ x: 1, y: 0 });
  const diagonal = calculateAimDirection({ x: 180, y: 180 }, { x: 190, y: 190 });
  expect(Math.hypot(diagonal!.x, diagonal!.y)).toBeCloseTo(1);
  expect(calculateAimDirection({ x: 180, y: 180 }, { x: 180, y: 180 })).toBeNull();
  expect(calculateAimDirection({ x: 180, y: 180 }, { x: Number.NaN, y: 180 })).toBeNull();
});
