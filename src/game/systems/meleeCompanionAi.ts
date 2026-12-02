import { moveEnemyToward } from './enemyChase';

export type MeleeCompanionState = { x: number; y: number; cooldownMs: number };

export function advanceMeleeCompanion(state: MeleeCompanionState,
  target: { x: number; y: number } | null, delta: number,
  canOccupy: (x: number, y: number) => boolean): boolean {
  const elapsed = Number.isFinite(delta) ? Math.min(Math.max(delta, 0), 50) : 0;
  state.cooldownMs = Math.max(0, state.cooldownMs - elapsed);
  if (!target || !Number.isFinite(target.x) || !Number.isFinite(target.y)) return false;
  moveEnemyToward(state, target, elapsed, canOccupy, 80, 32);
  if (Math.hypot(state.x - target.x, state.y - target.y) > 36 || state.cooldownMs > 0) return false;
  state.cooldownMs = 900;
  return true;
}
