import { expect, it } from 'vitest';
import { followFieldTrail } from './fieldTrailFollow';

it('keeps a partner on the path around a turn instead of cutting across the corner', () => {
  const trail = [{ x: 0, y: -38 }, { x: 0, y: 0 }];
  expect(followFieldTrail(trail, { x: 20, y: 0 }, 36)).toEqual({ x: 0, y: -16 });
  expect(followFieldTrail(trail, { x: 80, y: 0 }, 36)).toEqual({ x: 44, y: 0 });
  expect(followFieldTrail(trail, { x: 80, y: 50 }, 36)).toEqual({ x: 80, y: 14 });
  expect(trail.length).toBeLessThan(5);
});

it('does not add points while idle or accept invalid coordinates', () => {
  const trail = [{ x: 0, y: -38 }, { x: 0, y: 0 }];
  followFieldTrail(trail, { x: 0, y: 0 }, 36);
  expect(trail).toHaveLength(2);
  expect(followFieldTrail(trail, { x: NaN, y: 0 }, 36)).toEqual({ x: 0, y: -38 });
  expect(trail).toHaveLength(2);
});
