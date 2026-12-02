import { calculateAimDirection, type AimDirection } from './battleAim';
import { moveEnemyToward } from './enemyChase';

export type RangedCompanionState = { x: number; y: number; cooldownMs: number };

export function advanceRangedCompanion(state: RangedCompanionState,
  target: { x: number; y: number } | null, delta: number,
  canOccupy: (x: number, y: number) => boolean): AimDirection | null {
  const elapsed = Number.isFinite(delta) ? Math.min(Math.max(delta, 0), 50) : 0;
  state.cooldownMs = Math.max(0, state.cooldownMs - elapsed);
  if (!target || !Number.isFinite(target.x) || !Number.isFinite(target.y)) return null;
  moveEnemyToward(state, target, elapsed, canOccupy, 65, 145);
  if (Math.hypot(target.x - state.x, target.y - state.y) > 170 || state.cooldownMs > 0) return null;
  const direction = calculateAimDirection(state, target);
  if (!direction) return null;
  state.cooldownMs = 1100;
  return direction;
}
