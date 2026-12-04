import { expect, it } from 'vitest';
import { advanceProjectile, projectileHits } from './projectile';

it('moves toward the aim, hits the target, and expires after its lifetime', () => {
  const projectile = { x: 100, y: 100, direction: { x: 1, y: 0 }, age: 0 };
  expect(advanceProjectile(projectile, 50)).toBe(false);
  expect(projectile.x).toBe(113);
  expect(projectileHits(projectile, { x: 120, y: 100 })).toBe(true);
  expect(projectileHits(projectile, { x: 200, y: 100 })).toBe(false);
  advanceProjectile(projectile, -1);
  expect(projectile.age).toBe(50);
  for (let i = 0; i < 17; i += 1) advanceProjectile(projectile, 50);
  expect(projectile.age).toBe(900);
  expect(advanceProjectile(projectile, 16)).toBe(true);
});

it('uses a skill projectile speed and range lifetime', () => {
  const projectile = { x: 20, y: 40, direction: { x: 1, y: 0 }, age: 0 };
  expect(advanceProjectile(projectile, 50, 360, 100)).toBe(false);
  expect(projectile.x).toBe(38);
  expect(advanceProjectile(projectile, 50, 360, 100)).toBe(true);
  expect(projectile.x).toBe(56);
});
