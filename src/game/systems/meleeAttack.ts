import type { AimDirection } from './battleAim';

export function isMeleeHit(
  attacker: { x: number; y: number }, target: { x: number; y: number }, aim: AimDirection,
  range = 64,
): boolean {
  const dx = target.x - attacker.x;
  const dy = target.y - attacker.y;
  const distance = Math.hypot(dx, dy);
  if (!Number.isFinite(distance) || !distance || distance > range || range <= 0) return false;
  return (dx * aim.x + dy * aim.y) / distance >= 0.5;
}
