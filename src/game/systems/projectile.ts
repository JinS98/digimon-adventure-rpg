import type { AimDirection } from './battleAim';

export type ProjectileState = { x: number; y: number; direction: AimDirection; age: number };

export function advanceProjectile(projectile: ProjectileState, delta: number,
  speed = 260, maxAgeMs = 900): boolean {
  const elapsed = Math.min(Math.max(delta, 0), 50);
  projectile.x += projectile.direction.x * speed * elapsed / 1000;
  projectile.y += projectile.direction.y * speed * elapsed / 1000;
  projectile.age += elapsed;
  return projectile.age >= maxAgeMs;
}

export function projectileHits(projectile: ProjectileState, target: { x: number; y: number }, radius = 16): boolean {
  return Math.hypot(projectile.x - target.x, projectile.y - target.y) <= radius;
}
