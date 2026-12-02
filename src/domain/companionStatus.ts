import type { Health } from './combatStats';

export function isCompanionCombatReady(health: Health): boolean {
  return Number.isFinite(health.current) && Number.isFinite(health.max)
    && health.max > 0 && health.current > 0 && health.current <= health.max;
}
