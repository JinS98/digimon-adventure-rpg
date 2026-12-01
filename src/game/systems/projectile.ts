import type { AimDirection } from './battleAim';

export type ProjectileState = { x: number; y: number; direction: AimDirection; age: number };

export function advanceProjectile(projectile: ProjectileState, delta: number): boolean {
  const elapsed = Math.min(Math.max(delta, 0), 50);
  projectile.x += projectile.direction.x * 260 * elapsed / 1000;
  projectile.y += projectile.direction.y * 260 * elapsed / 1000;
  projectile.age += elapsed;
  return projectile.age >= 900;
}

export function projectileHits(projectile: ProjectileState, target: { x: number; y: number }): boolean {
  return Math.hypot(projectile.x - target.x, projectile.y - target.y) <= 16;
}
