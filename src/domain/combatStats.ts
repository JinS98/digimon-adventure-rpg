export type Health = { current: number; max: number };

export function calculateDamage(attack: number, defense: number, multiplier = 1): number {
  if (![attack, defense, multiplier].every(Number.isFinite)
    || attack < 0 || defense < 0 || multiplier < 0) return 0;
  return Math.max(0, Math.floor(Math.max(0, attack - defense) * multiplier));
}

export function applyDamage(health: Health, damage: number): Health {
  if (!Number.isFinite(damage) || damage <= 0) return { ...health };
  return { max: health.max, current: Math.max(0, health.current - Math.floor(damage)) };
}

export function applyHealing(health: Health, amount: number): Health {
  if (!Number.isFinite(amount) || amount <= 0 || !Number.isFinite(health.max)
    || !Number.isFinite(health.current) || health.max <= 0 || health.current <= 0) return { ...health };
  return { max: health.max, current: Math.min(health.max, health.current + Math.floor(amount)) };
}
