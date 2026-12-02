export type CompanionOrder = 'auto' | 'focus' | 'defend' | 'rally';

export function canCompanionEngage(order: CompanionOrder,
  enemy: { x: number; y: number; hp: number } | null,
  player: { x: number; y: number }): boolean {
  if (order === 'rally' || !enemy || ![enemy.x, enemy.y, enemy.hp, player.x, player.y].every(Number.isFinite)
    || enemy.hp <= 0) return false;
  if (order === 'defend') return Math.hypot(enemy.x - player.x, enemy.y - player.y) <= 100;
  return true;
}
