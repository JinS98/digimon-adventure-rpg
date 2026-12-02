import { enemyAiPatterns, type EnemyAiPattern } from '../../domain/enemyAiPattern';

export type EnemyTelegraph = { warningMs: number; cooldownMs: number };

export function advanceEnemyTelegraph(state: EnemyTelegraph, distance: number, delta: number,
  pattern: EnemyAiPattern = enemyAiPatterns.normal): { started: boolean; fired: boolean } {
  const elapsed = Math.max(delta, 0);
  state.cooldownMs = Math.max(0, state.cooldownMs - elapsed);
  if (state.warningMs > 0) {
    if (distance > pattern.attackRange) {
      state.warningMs = 0;
      return { started: false, fired: false };
    }
    state.warningMs = Math.max(0, state.warningMs - elapsed);
    if (state.warningMs === 0) {
      state.cooldownMs = pattern.cooldownMs;
      return { started: false, fired: true };
    }
    return { started: false, fired: false };
  }
  if (state.cooldownMs === 0 && distance <= pattern.attackRange) {
    state.warningMs = pattern.warningMs;
    return { started: true, fired: false };
  }
  return { started: false, fired: false };
}
