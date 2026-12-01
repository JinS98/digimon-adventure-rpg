import type { Health } from './combatStats';

export type BattleOutcome = 'victory' | 'defeat';

export function decideBattleOutcome(player: Health, enemy: Health): BattleOutcome | null {
  if (player.current <= 0) return 'defeat';
  if (enemy.current <= 0) return 'victory';
  return null;
}
