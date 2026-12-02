import { moveEnemyToward } from './enemyChase';

export type SupportCompanionState = { x: number; y: number; cooldownMs: number };

export function advanceSupportCompanion(state: SupportCompanionState,
  ally: { x: number; y: number; currentHp: number; maxHp: number } | null,
  delta: number, canOccupy: (x: number, y: number) => boolean): number {
  const elapsed = Number.isFinite(delta) ? Math.min(Math.max(delta, 0), 50) : 0;
  state.cooldownMs = Math.max(0, state.cooldownMs - elapsed);
  if (!ally || ![ally.x, ally.y, ally.currentHp, ally.maxHp].every(Number.isFinite)
    || ally.maxHp <= 0 || ally.currentHp <= 0) return 0;
  moveEnemyToward(state, ally, elapsed, canOccupy, 65, 75);
  if (Math.hypot(state.x - ally.x, state.y - ally.y) > 110
    || ally.currentHp >= ally.maxHp || state.cooldownMs > 0) return 0;
  state.cooldownMs = 1500;
  return 8;
}
