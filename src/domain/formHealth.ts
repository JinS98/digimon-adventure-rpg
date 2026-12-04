import type { Health } from './combatStats';
import { statsForLevel } from './levelStats';
import { formHealthBonus, type FormId } from '../data/forms';

export function maxHealthForForm(level: number, form: FormId): number {
  return statsForLevel(level).maxHp + formHealthBonus[form];
}

export function rescaleHealthForForm(health: Health, level: number, form: FormId): Health {
  const max = maxHealthForForm(level, form);
  if (!Number.isFinite(health.max) || health.max <= 0 || !Number.isFinite(health.current)) {
    return { current: max, max };
  }
  return { current: Math.max(0, Math.min(max, Math.round(health.current / health.max * max))), max };
}
